import { Router } from 'express';
import pool from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const ADMIN_EMAILS = new Set([
  'rmslarissa09@gmail.com',
  'fabriciojosettp@gmail.com',
]);

async function adminMiddleware(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT email FROM usuarios WHERE id = ? LIMIT 1',
      [req.userId]
    );
    if (
      rows.length === 0 ||
      !ADMIN_EMAILS.has(rows[0].email.trim().toLowerCase())
    ) {
      return res
        .status(403)
        .json({ erro: 'Acesso restrito ao administrador.' });
    }
    next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao verificar permissão.' });
  }
}

router.use(authMiddleware, adminMiddleware);

router.post('/produtos', async (req, res) => {
  try {
    const {
      nome,
      categoria,
      tipo,
      preco,
      frete,
      tamanhos,
      cor,
      imagem_url,
      imagens_url,
      descricao,
      destaque,
    } = req.body;

    if (!nome || !categoria || !tipo || preco === undefined || preco === '') {
      return res.status(400).json({
        erro: 'Nome, categoria, tipo e preço são obrigatórios.',
      });
    }

    const precoNum = Number(preco);
    if (!Number.isFinite(precoNum) || precoNum <= 0 || precoNum > 99999999.99) {
      return res.status(400).json({
        erro: 'Preço inválido. Use um valor entre R$ 0,01 e R$ 99.999.999,99.',
      });
    }

    const freteNum =
      frete === undefined || frete === null || frete === ''
        ? 0
        : Number(frete);
    if (!Number.isFinite(freteNum) || freteNum < 0 || freteNum > 99999999.99) {
      return res.status(400).json({
        erro: 'Frete inválido. Deixe vazio para frete gratuito ou informe um valor válido.',
      });
    }

    const tamanhosStr = Array.isArray(tamanhos)
      ? tamanhos.join(',')
      : tamanhos || 'P,M,G';
    const corStr = Array.isArray(cor)
      ? cor.filter(Boolean).join(',')
      : cor || 'rose';

    const imagensArr = Array.isArray(imagens_url)
      ? imagens_url.filter((img) => typeof img === 'string' && img.trim())
      : [];
    const imagemPrincipal =
      imagensArr[0] ||
      (typeof imagem_url === 'string' ? imagem_url.trim() : '') ||
      null;
    const imagensStr = imagensArr.length ? JSON.stringify(imagensArr) : null;

    const [result] = await pool.query(
      `INSERT INTO produtos
       (nome, categoria, tipo, preco, frete, tamanhos, cor, imagem_url, imagens_url, descricao, composicao, gramatura, modelagem, cuidados, destaque, ativo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        nome.trim(),
        categoria.trim(),
        tipo.trim(),
        precoNum,
        freteNum,
        tamanhosStr,
        corStr,
        imagemPrincipal,
        imagensStr,
        descricao?.trim() || 'Ausência',
        'Ausência',
        'Ausência',
        'Ausência',
        'Ausência',
        destaque ? 1 : 0,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM produtos WHERE id = ?', [
      result.insertId,
    ]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao cadastrar roupa.' });
  }
});

router.put('/produtos/:id', async (req, res) => {
  try {
    const {
      nome,
      categoria,
      tipo,
      preco,
      frete,
      tamanhos,
      cor,
      imagem_url,
      imagens_url,
      descricao,
      destaque,
    } = req.body;

    if (!nome || !categoria || !tipo || preco === undefined || preco === '') {
      return res.status(400).json({
        erro: 'Nome, categoria, tipo e preço são obrigatórios.',
      });
    }

    const precoNum = Number(preco);
    if (!Number.isFinite(precoNum) || precoNum <= 0 || precoNum > 99999999.99) {
      return res.status(400).json({
        erro: 'Preço inválido. Use um valor entre R$ 0,01 e R$ 99.999.999,99.',
      });
    }

    const freteNum =
      frete === undefined || frete === null || frete === ''
        ? 0
        : Number(frete);
    if (!Number.isFinite(freteNum) || freteNum < 0 || freteNum > 99999999.99) {
      return res.status(400).json({
        erro: 'Frete inválido. Deixe vazio para frete gratuito ou informe um valor válido.',
      });
    }

    const tamanhosStr = Array.isArray(tamanhos)
      ? tamanhos.join(',')
      : tamanhos || 'P,M,G';
    const corStr = Array.isArray(cor)
      ? cor.filter(Boolean).join(',')
      : cor || 'rose';

    const imagensArr = Array.isArray(imagens_url)
      ? imagens_url.filter((img) => typeof img === 'string' && img.trim())
      : [];
    const imagemPrincipal =
      imagensArr[0] ||
      (typeof imagem_url === 'string' ? imagem_url.trim() : '') ||
      null;
    const imagensStr = imagensArr.length ? JSON.stringify(imagensArr) : null;

    await pool.query(
      `UPDATE produtos
       SET nome = ?, categoria = ?, tipo = ?, preco = ?, frete = ?, tamanhos = ?, cor = ?, imagem_url = ?,
           imagens_url = ?, descricao = ?, destaque = ?
       WHERE id = ? AND ativo = 1`,
      [
        nome.trim(),
        categoria.trim(),
        tipo.trim(),
        precoNum,
        freteNum,
        tamanhosStr,
        corStr,
        imagemPrincipal,
        imagensStr,
        descricao?.trim() || 'Ausência',
        destaque ? 1 : 0,
        req.params.id,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM produtos WHERE id = ?', [
      req.params.id,
    ]);
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar roupa.' });
  }
});

router.delete('/produtos/:id', async (req, res) => {
  try {
    await pool.query('UPDATE produtos SET ativo = 0 WHERE id = ?', [
      req.params.id,
    ]);
    return res.json({ mensagem: 'Peça removida com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao remover peça.' });
  }
});

router.get('/pedidos', async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT p.id, p.codigo, p.data_pedido, p.total, p.forma_pagamento, p.status_pagamento, p.status, p.etapa,
              u.nome_completo AS cliente_nome, u.email AS cliente_email
       FROM pedidos p
       INNER JOIN usuarios u ON u.id = p.usuario_id
       ORDER BY p.data_pedido DESC, p.id DESC`
    );

    for (const order of orders) {
      const [items] = await pool.query(
        `SELECT pi.quantidade, pi.tamanho, pi.preco_unitario, pr.nome, pr.tipo
         FROM pedido_itens pi
         INNER JOIN produtos pr ON pr.id = pi.produto_id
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

const STATUS_ETAPA = {
  Confirmado: 1,
  'Em preparo': 2,
  'Em entrega': 3,
  Entregue: 4,
};

router.patch('/pedidos/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const etapa = STATUS_ETAPA[status];
    if (!etapa) {
      return res.status(400).json({ erro: 'Status inválido.' });
    }

    await pool.query(
      'UPDATE pedidos SET status = ?, etapa = ? WHERE id = ?',
      [status, etapa, req.params.id]
    );
    return res.json({ mensagem: 'Status atualizado.', status, etapa });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar status.' });
  }
});

const PAYMENT_STATUSES = [
  'Aguardando pagamento',
  'Pago',
  'Pagar presencialmente',
];

router.patch('/pedidos/:id/pagamento', async (req, res) => {
  try {
    const { status_pagamento } = req.body;
    if (!PAYMENT_STATUSES.includes(status_pagamento)) {
      return res.status(400).json({ erro: 'Status de pagamento inválido.' });
    }
    await pool.query(
      'UPDATE pedidos SET status_pagamento = ? WHERE id = ?',
      [status_pagamento, req.params.id]
    );
    return res.json({ mensagem: 'Status de pagamento atualizado.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar pagamento.' });
  }
});

router.get('/estatisticas', async (req, res) => {
  try {
    const [[summary]] = await pool.query(
      `SELECT
         COALESCE(SUM(total), 0) AS total_faturamento,
         COUNT(*) AS total_pedidos
       FROM pedidos`
    );

    const [[prodCount]] = await pool.query(
      'SELECT COUNT(*) AS total_produtos FROM produtos WHERE ativo = 1'
    );

    const [mensal] = await pool.query(
      `SELECT
         DATE_FORMAT(data_pedido, '%Y-%m') AS mes_chave,
         DATE_FORMAT(data_pedido, '%m/%Y') AS mes_label,
         COALESCE(SUM(total), 0) AS faturamento,
         COUNT(*) AS pedidos
       FROM pedidos
       GROUP BY mes_chave, mes_label
       ORDER BY mes_chave ASC
       LIMIT 12`
    );

    const [tipos] = await pool.query(
      `SELECT
         pr.tipo AS tipo,
         COALESCE(SUM(pi.quantidade), 0) AS quantidade,
         COALESCE(SUM(pi.quantidade * pi.preco_unitario), 0) AS receita
       FROM pedido_itens pi
       INNER JOIN produtos pr ON pr.id = pi.produto_id
       GROUP BY pr.tipo
       ORDER BY quantidade DESC`
    );

    const totalPedidos = Number(summary.total_pedidos || 0);
    const totalFaturamento = Number(summary.total_faturamento || 0);

    return res.json({
      resumo: {
        totalFaturamento,
        totalPedidos,
        totalProdutos: Number(prodCount.total_produtos || 0),
        ticketMedio: totalPedidos > 0 ? totalFaturamento / totalPedidos : 0,
      },
      faturamentoMensal: mensal.map((m) => ({
        mes: m.mes_label,
        faturamento: Number(m.faturamento),
        pedidos: Number(m.pedidos),
      })),
      tiposMaisRequisitados: tipos.map((t) => ({
        tipo: t.tipo,
        quantidade: Number(t.quantidade),
        receita: Number(t.receita),
      })),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao carregar estatísticas.' });
  }
});

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

router.post('/cores', async (req, res) => {
  try {
    const { hex, label } = req.body;
    if (!hex || !HEX_COLOR_REGEX.test(String(hex).trim())) {
      return res.status(400).json({ erro: 'Cor hexadecimal inválida.' });
    }

    const colorId = String(hex).trim().toUpperCase();
    const colorLabel =
      label && String(label).trim() ? String(label).trim() : colorId;

    await pool.query(
      `INSERT INTO cores (color_id, label, hex)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE label = VALUES(label)`,
      [colorId, colorLabel, colorId]
    );

    const [rows] = await pool.query(
      'SELECT color_id, label, hex FROM cores WHERE color_id = ? LIMIT 1',
      [colorId]
    );

    return res.status(201).json({
      id: rows[0].color_id,
      label: rows[0].label,
      hex: rows[0].hex,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao adicionar cor.' });
  }
});

router.delete('/cores/:colorId', async (req, res) => {
  try {
    const colorId = req.params.colorId;

    const [[row]] = await pool.query('SELECT COUNT(*) AS total FROM cores');
    if (Number(row.total) <= 1) {
      return res
        .status(400)
        .json({ erro: 'Mantenha ao menos uma cor no catálogo.' });
    }

    await pool.query('DELETE FROM cores WHERE color_id = ?', [colorId]);
    return res.json({ mensagem: 'Cor removida com sucesso.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao remover cor.' });
  }
});

export default router;
