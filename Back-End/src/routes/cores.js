import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT color_id, label, hex FROM cores ORDER BY id ASC'
    );
    return res.json(
      rows.map((row) => ({
        id: row.color_id,
        label: row.label,
        hex: row.hex,
      }))
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar cores.' });
  }
});

export default router;
