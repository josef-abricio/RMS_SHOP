import { Router } from 'express';
import pool from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT id, codigo, data_pedido, total, forma_pagamento, status_pagamento, status, etapa
       FROM pedidos
       WHERE usuario_id = ?
       ORDER BY data_pedido DESC, id DESC`,
      [req.userId]
    );

    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT pi.quantidade, pi.tamanho, pi.preco_unitario, p.nome, p.imagem_url
         FROM pedido_itens pi
         INNER JOIN produtos p ON p.id = pi.produto_id
         WHERE pi.pedido_id = ?`,
        [order.id]
      );
      order.itens = items;
    }

    return res.json(orders);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar pedidos.' });
  }
});

router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { itens, forma_pagamento, frete } = req.body;
    if (!Array.isArray(itens) || itens.length === 0) {
      return res.status(400).json({ erro: 'Itens do pedido são obrigatórios.' });
    }

    const forma =
      forma_pagamento === 'Presencial' ? 'Presencial' : 'Pix';
    const statusPagamento =
      forma === 'Presencial'
        ? 'Pagar presencialmente'
        : 'Aguardando pagamento';

    await conn.beginTransaction();

    const itemsTotal = itens.reduce(
      (acc, item) => acc + Number(item.preco_unitario) * Number(item.quantidade || 1),
      0
    );
    const freteRaw = Number(frete || 0);
    const freteNum = Number.isFinite(freteRaw) ? Math.max(0, freteRaw) : 0;
    const total = itemsTotal + freteNum;
    const codigo = `#RMS${Math.floor(1000 + Math.random() * 9000)}`;

    const [orderRes] = await conn.query(
      `INSERT INTO pedidos (codigo, usuario_id, data_pedido, total, forma_pagamento, status_pagamento, status, etapa)
       VALUES (?, ?, CURDATE(), ?, ?, ?, 'Confirmado', 1)`,
      [codigo, req.userId, total, forma, statusPagamento]
    );

    for (const item of itens) {
      await conn.query(
        `INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, tamanho, preco_unitario)
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderRes.insertId,
          item.produto_id,
          item.quantidade || 1,
          item.tamanho || 'M',
          item.preco_unitario,
        ]
      );
    }

    await conn.commit();
    return res.status(201).json({ id: orderRes.insertId, codigo, total });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao criar pedido.' });
  } finally {
    conn.release();
  }
});

export default router;
