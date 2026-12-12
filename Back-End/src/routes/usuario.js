import { Router } from 'express';
import pool from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/dados', async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, nome_completo, email, whatsapp, cpf, data_nascimento FROM usuarios WHERE id = ?',
      [req.userId]
    );
    if (users.length === 0) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }

    const [addresses] = await pool.query(
      'SELECT id, cep, bairro, logradouro, complemento, cidade_uf, principal FROM enderecos WHERE usuario_id = ? ORDER BY principal DESC, id ASC LIMIT 1',
      [req.userId]
    );

    return res.json({
      usuario: users[0],
      endereco: addresses[0] || null,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar dados do usuário.' });
  }
});

router.put('/dados', async (req, res) => {
  try {
    const { nome_completo, email, whatsapp, cpf, data_nascimento } = req.body;
    await pool.query(
      `UPDATE usuarios
       SET nome_completo = ?, email = ?, whatsapp = ?, cpf = ?, data_nascimento = ?
       WHERE id = ?`,
      [nome_completo, email, whatsapp, cpf, data_nascimento, req.userId]
    );
    return res.json({ mensagem: 'Informações pessoais atualizadas.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar dados.' });
  }
});

router.put('/endereco', async (req, res) => {
  try {
    const { cep, bairro, logradouro, complemento, cidade_uf } = req.body;
    const [existing] = await pool.query(
      'SELECT id FROM enderecos WHERE usuario_id = ? AND principal = 1 LIMIT 1',
      [req.userId]
    );

    if (existing.length > 0) {
      await pool.query(
        `UPDATE enderecos
         SET cep = ?, bairro = ?, logradouro = ?, complemento = ?, cidade_uf = ?
         WHERE id = ?`,
        [cep, bairro, logradouro, complemento, cidade_uf, existing[0].id]
      );
    } else {
      await pool.query(
        `INSERT INTO enderecos (usuario_id, cep, bairro, logradouro, complemento, cidade_uf, principal)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [req.userId, cep, bairro, logradouro, complemento, cidade_uf]
      );
    }

    return res.json({ mensagem: 'Endereço atualizado com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar endereço.' });
  }
});

export default router;
