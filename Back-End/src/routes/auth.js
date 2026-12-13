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
    const { nome_completo, email, senha, aceite_privacidade } = req.body;
    if (!nome_completo || !email || !senha) {
      return res
        .status(400)
        .json({ erro: 'Nome completo, e-mail e senha são obrigatórios.' });
    }

    if (!aceite_privacidade) {
      return res.status(400).json({
        erro: 'É necessário aceitar a Política de Privacidade para criar uma conta.',
      });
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
      'INSERT INTO usuarios (nome_completo, email, senha_hash, aceite_privacidade_em) VALUES (?, ?, ?, NOW())',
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
      mensagem: 'Se o e-mail estiver cadastrado, enviaremos um código válido por 15 minutos.',
      ...(process.env.ALLOW_DEV_RESET_CODE === 'true'
        ? { codigo_dev: codigo }
        : {}),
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
