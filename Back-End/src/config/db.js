import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const useSsl = process.env.DB_SSL === 'true';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ramos_shop',
  ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const DEFAULT_COLORS = [
  ['rose', 'Rosé', '#D48A95'],
  ['burgundy', 'Bordô', '#8A3B4B'],
  ['blush', 'Blush', '#F6D3DA'],
  ['green', 'Verde', '#1E633D'],
  ['cream', 'Marfim', '#FDF3F5'],
];

export async function ensureSchema() {
  try {
    const dbName = process.env.DB_NAME || 'ramos_shop';

    await pool.query(
      `CREATE TABLE IF NOT EXISTS cores (
         id INT AUTO_INCREMENT PRIMARY KEY,
         color_id VARCHAR(40) NOT NULL UNIQUE,
         label VARCHAR(80) NOT NULL,
         hex VARCHAR(9) NOT NULL,
         criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
       )`
    );

    const [[colorCount]] = await pool.query(
      'SELECT COUNT(*) AS total FROM cores'
    );
    if (Number(colorCount.total) === 0) {
      await pool.query(
        'INSERT INTO cores (color_id, label, hex) VALUES ?',
        [DEFAULT_COLORS]
      );
    }

    const [cols] = await pool.query(
      `SELECT COLUMN_NAME, IS_NULLABLE
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'usuarios'`,
      [dbName]
    );

    if (cols.length === 0) return;

    const names = new Set(cols.map((c) => c.COLUMN_NAME));

    if (!names.has('google_id')) {
      await pool.query(
        'ALTER TABLE usuarios ADD COLUMN google_id VARCHAR(100) NULL UNIQUE AFTER senha_hash'
      );
    }
    if (!names.has('avatar_url')) {
      await pool.query(
        'ALTER TABLE usuarios ADD COLUMN avatar_url VARCHAR(255) NULL AFTER google_id'
      );
    }
    if (!names.has('reset_codigo')) {
      await pool.query(
        'ALTER TABLE usuarios ADD COLUMN reset_codigo VARCHAR(10) NULL AFTER avatar_url'
      );
    }
    if (!names.has('reset_expira')) {
      await pool.query(
        'ALTER TABLE usuarios ADD COLUMN reset_expira DATETIME NULL AFTER reset_codigo'
      );
    }
    if (!names.has('aceite_privacidade_em')) {
      await pool.query(
        'ALTER TABLE usuarios ADD COLUMN aceite_privacidade_em DATETIME NULL AFTER reset_expira'
      );
    }

    const senhaCol = cols.find((c) => c.COLUMN_NAME === 'senha_hash');
    if (senhaCol && senhaCol.IS_NULLABLE === 'NO') {
      await pool.query(
        'ALTER TABLE usuarios MODIFY COLUMN senha_hash VARCHAR(255) NULL'
      );
    }

    const [prodCols] = await pool.query(
      `SELECT COLUMN_NAME, DATA_TYPE
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'produtos'`,
      [dbName]
    );

    if (prodCols.length > 0) {
      const pNames = new Set(prodCols.map((c) => c.COLUMN_NAME));
      const imgCol = prodCols.find((c) => c.COLUMN_NAME === 'imagem_url');
      if (imgCol && imgCol.DATA_TYPE !== 'mediumtext') {
        await pool.query(
          'ALTER TABLE produtos MODIFY COLUMN imagem_url MEDIUMTEXT NULL'
        );
      }
      if (!pNames.has('imagens_url')) {
        await pool.query(
          'ALTER TABLE produtos ADD COLUMN imagens_url LONGTEXT NULL AFTER imagem_url'
        );
      }
      if (pNames.has('cor')) {
        await pool.query(
          "ALTER TABLE produtos MODIFY COLUMN cor VARCHAR(255) NOT NULL DEFAULT 'rose'"
        );
      }
      if (!pNames.has('descricao')) {
        await pool.query(
          'ALTER TABLE produtos ADD COLUMN descricao TEXT NULL AFTER imagem_url'
        );
      }
      if (!pNames.has('composicao')) {
        await pool.query(
          'ALTER TABLE produtos ADD COLUMN composicao VARCHAR(120) NULL AFTER descricao'
        );
      }
      if (!pNames.has('gramatura')) {
        await pool.query(
          'ALTER TABLE produtos ADD COLUMN gramatura VARCHAR(60) NULL AFTER composicao'
        );
      }
      if (!pNames.has('modelagem')) {
        await pool.query(
          'ALTER TABLE produtos ADD COLUMN modelagem VARCHAR(120) NULL AFTER gramatura'
        );
      }
      if (!pNames.has('cuidados')) {
        await pool.query(
          'ALTER TABLE produtos ADD COLUMN cuidados VARCHAR(120) NULL AFTER modelagem'
        );
      }
      if (!pNames.has('frete')) {
        await pool.query(
          'ALTER TABLE produtos ADD COLUMN frete DECIMAL(10, 2) NOT NULL DEFAULT 0.00 AFTER preco'
        );
      }
    }

    const [pedCols] = await pool.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'pedidos'`,
      [dbName]
    );

    if (pedCols.length > 0) {
      const pedNames = new Set(pedCols.map((c) => c.COLUMN_NAME));
      if (!pedNames.has('forma_pagamento')) {
        await pool.query(
          "ALTER TABLE pedidos ADD COLUMN forma_pagamento VARCHAR(40) NOT NULL DEFAULT 'Pix' AFTER total"
        );
      }
      if (!pedNames.has('status_pagamento')) {
        await pool.query(
          "ALTER TABLE pedidos ADD COLUMN status_pagamento VARCHAR(60) NOT NULL DEFAULT 'Aguardando pagamento' AFTER forma_pagamento"
        );
      }
    }
  } catch (err) {
    console.error('Aviso ao verificar schema de usuarios:', err.message);
  }
}

export default pool;
