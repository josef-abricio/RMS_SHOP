import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const JWT_SECRET =
  process.env.JWT_SECRET || 'ramos_shop_secret_key_change_in_prod';

function signToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });
}

function handleDbError(res, err, fallbackMessage) {
  console.error(err);
  if (err?.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(500).json({
      erro: 'Acesso negado ao MySQL. Configure DB_USER e DB_PASSWORD no arquivo Back-End/.env.',
    });
  }
  if (err?.code === 'ER_BAD_DB_ERROR') {
    return res.status(500).json({
      erro: 'Banco de dados "ramos_shop" não encontrado no MySQL.',
    });
  }
  if (err?.code === 'ECONNREFUSED') {
    return res.status(500).json({
      erro: 'Não foi possível conectar ao MySQL. Verifique se o serviço está ativo.',
    });
  }
  return res.status(500).json({ erro: fallbackMessage });
}

router.post('/register', async (req, res) => {
  try {
    const { nome_completo, email, senha } = req.body;
    if (!nome_completo || !email || !senha) {
      return res
        .status(400)
        .json({ erro: 'Nome completo, e-mail e senha são obrigatórios.' });
    }

    if (senha.length < 6) {
      return res
        .status(400)
        .json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email.trim().toLowerCase()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }

    const senha_hash = await bcrypt.hash(senha, 10);
    const normalizedEmail = email.trim().toLowerCase();

    const [result] = await pool.query(
      'INSERT INTO usuarios (nome_completo, email, senha_hash) VALUES (?, ?, ?)',
      [nome_completo.trim(), normalizedEmail, senha_hash]
    );

    const token = signToken(result.insertId);

    return res.status(201).json({
      token,
      usuario: {
        id: result.insertId,
        nome_completo: nome_completo.trim(),
        email: normalizedEmail,
        avatar_url: null,
      },
    });
  } catch (err) {
    return handleDbError(res, err, 'Erro ao cadastrar usuário.');
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'E-mail e senha são obrigatórios.' });
    }

    const [rows] = await pool.query(
      'SELECT id, nome_completo, email, senha_hash, avatar_url FROM usuarios WHERE email = ?',
      [email.trim().toLowerCase()]
    );
    if (rows.length === 0) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const user = rows[0];
    if (!user.senha_hash) {
      return res.status(401).json({
        erro: 'Esta conta usa login com Google. Clique em "Entrar com Google".',
      });
    }

    const valid = await bcrypt.compare(senha, user.senha_hash);
    if (!valid) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const token = signToken(user.id);

    return res.json({
      token,
      usuario: {
        id: user.id,
        nome_completo: user.nome_completo,
        email: user.email,
        avatar_url: user.avatar_url,
      },
    });
  } catch (err) {
    return handleDbError(res, err, 'Erro ao realizar login.');
  }
});

router.post('/google', async (req, res) => {
  try {
    const { access_token, credential } = req.body;
    if (!access_token && !credential) {
      return res
        .status(400)
        .json({ erro: 'Token do Google não foi enviado.' });
    }

    let googleUser = null;

    if (credential) {
      const infoRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
      );
      if (!infoRes.ok) {
        return res.status(401).json({ erro: 'Token do Google inválido.' });
      }
      const data = await infoRes.json();
      if (
        process.env.GOOGLE_CLIENT_ID &&
        data.aud !== process.env.GOOGLE_CLIENT_ID
      ) {
        return res
          .status(401)
          .json({ erro: 'Client ID do Google não corresponde.' });
      }
      googleUser = {
        google_id: data.sub,
        email: data.email,
        nome_completo: data.name || data.email.split('@')[0],
        avatar_url: data.picture || null,
      };
    } else {
      const userInfoRes = await fetch(
        'https://www.googleapis.com/oauth2/v3/userinfo',
        {
          headers: { Authorization: `Bearer ${access_token}` },
        }
      );
      if (!userInfoRes.ok) {
        return res.status(401).json({ erro: 'Token do Google inválido.' });
      }
      const data = await userInfoRes.json();
      googleUser = {
        google_id: data.sub,
        email: data.email,
        nome_completo: data.name || data.email.split('@')[0],
        avatar_url: data.picture || null,
      };
    }

    const normalizedEmail = googleUser.email.trim().toLowerCase();

    const [existing] = await pool.query(
      'SELECT id, nome_completo, email, avatar_url, google_id FROM usuarios WHERE google_id = ? OR email = ? LIMIT 1',
      [googleUser.google_id, normalizedEmail]
    );

    let userId;
    let finalUser;

    if (existing.length > 0) {
      const found = existing[0];
      userId = found.id;
      if (!found.google_id || !found.avatar_url) {
        await pool.query(
          'UPDATE usuarios SET google_id = ?, avatar_url = COALESCE(avatar_url, ?) WHERE id = ?',
          [googleUser.google_id, googleUser.avatar_url, userId]
        );
      }
      finalUser = {
        id: userId,
        nome_completo: found.nome_completo,
        email: found.email,
        avatar_url: found.avatar_url || googleUser.avatar_url,
      };
    } else {
      const [inserted] = await pool.query(
        'INSERT INTO usuarios (nome_completo, email, google_id, avatar_url) VALUES (?, ?, ?, ?)',
        [
          googleUser.nome_completo,
          normalizedEmail,
          googleUser.google_id,
          googleUser.avatar_url,
        ]
      );
      userId = inserted.insertId;
      finalUser = {
        id: userId,
        nome_completo: googleUser.nome_completo,
        email: normalizedEmail,
        avatar_url: googleUser.avatar_url,
      };
    }

    const token = signToken(userId);
    return res.json({ token, usuario: finalUser });
  } catch (err) {
    return handleDbError(res, err, 'Erro ao autenticar com o Google.');
  }
});

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nome_completo, email, avatar_url, whatsapp, cpf, data_nascimento FROM usuarios WHERE id = ?',
      [req.userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }
    return res.json({ usuario: rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar usuário.' });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ erro: 'Informe o e-mail cadastrado.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [rows] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ erro: 'Nenhuma conta encontrada com este e-mail.' });
    }

    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    await pool.query(
      'UPDATE usuarios SET reset_codigo = ?, reset_expira = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE id = ?',
      [codigo, rows[0].id]
    );

    console.log(`[Ramos Shop] Código de recuperação para ${normalizedEmail}: ${codigo}`);

    return res.json({
      mensagem: 'Código de verificação enviado! Válido por 15 minutos.',
      ...(process.env.NODE_ENV !== 'production' ? { codigo_dev: codigo } : {}),
    });
  } catch (err) {
    return handleDbError(res, err, 'Erro ao gerar código de recuperação.');
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { email, codigo, nova_senha } = req.body;
    if (!email || !codigo || !nova_senha) {
      return res
        .status(400)
        .json({ erro: 'E-mail, código e nova senha são obrigatórios.' });
    }

    if (nova_senha.length < 6) {
      return res
        .status(400)
        .json({ erro: 'A nova senha deve ter pelo menos 6 caracteres.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const [rows] = await pool.query(
      `SELECT id, reset_codigo, reset_expira
       FROM usuarios
       WHERE email = ? AND reset_codigo = ? AND reset_expira > NOW()
       LIMIT 1`,
      [normalizedEmail, codigo.trim()]
    );

    if (rows.length === 0) {
      return res
        .status(400)
        .json({ erro: 'Código inválido ou expirado.' });
    }

    const senha_hash = await bcrypt.hash(nova_senha, 10);
    await pool.query(
      'UPDATE usuarios SET senha_hash = ?, reset_codigo = NULL, reset_expira = NULL WHERE id = ?',
      [senha_hash, rows[0].id]
    );

    return res.json({ mensagem: 'Senha redefinida com sucesso!' });
  } catch (err) {
    return handleDbError(res, err, 'Erro ao redefinir senha.');
  }
});

export default router;
