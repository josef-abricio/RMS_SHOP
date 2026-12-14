import { Router } from 'express';
import pool from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.id, p.nome, p.categoria, p.tipo, p.preco, p.tamanhos, p.cor, p.imagem_url, p.imagens_url
       FROM favoritos f
       INNER JOIN produtos p ON p.id = f.produto_id
       WHERE f.usuario_id = ?
       ORDER BY f.criado_em DESC`,
      [req.userId]
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar favoritos.' });
  }
});

router.post('/:produtoId', async (req, res) => {
  try {
    await pool.query(
      'INSERT IGNORE INTO favoritos (usuario_id, produto_id) VALUES (?, ?)',
      [req.userId, req.params.produtoId]
    );
    return res.status(201).json({ mensagem: 'Adicionado aos favoritos.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao favoritar produto.' });
  }
});

router.delete('/:produtoId', async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM favoritos WHERE usuario_id = ? AND produto_id = ?',
      [req.userId, req.params.produtoId]
    );
    return res.json({ mensagem: 'Removido dos favoritos.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao remover favorito.' });
  }
});

export default router;
