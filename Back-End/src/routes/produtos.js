import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { tipo, tamanho, cor, precoMax, q, destaque, ordem } = req.query;

    const conditions = ['ativo = 1'];
    const params = [];

    if (tipo) {
      conditions.push('tipo = ?');
      params.push(tipo);
    }
    if (tamanho) {
      conditions.push('FIND_IN_SET(?, tamanhos) > 0');
      params.push(tamanho);
    }
    if (cor) {
      conditions.push('cor = ?');
      params.push(cor);
    }
    if (precoMax) {
      conditions.push('preco <= ?');
      params.push(Number(precoMax));
    }
    if (destaque === '1' || destaque === 'true') {
      conditions.push('destaque = 1');
    }
    if (q) {
      conditions.push('(nome LIKE ? OR categoria LIKE ? OR tipo LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like);
    }

    let orderBy = 'id ASC';
    if (ordem === 'menor') orderBy = 'preco ASC';
    else if (ordem === 'maior') orderBy = 'preco DESC';
    else if (ordem === 'alfabetica') orderBy = 'nome ASC';

    const sql = `SELECT id, nome, categoria, tipo, preco, frete, tamanhos, cor, imagem_url, imagens_url,
                        descricao, composicao, gramatura, modelagem, cuidados, destaque
                 FROM produtos
                 WHERE ${conditions.join(' AND ')}
                 ORDER BY ${orderBy}`;

    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar produtos.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM produtos WHERE id = ? AND ativo = 1',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Produto não encontrado.' });
    }
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar produto.' });
  }
});

export default router;
