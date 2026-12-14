import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import produtosRoutes from './routes/produtos.js';
import favoritosRoutes from './routes/favoritos.js';
import pedidosRoutes from './routes/pedidos.js';
import usuarioRoutes from './routes/usuario.js';
import adminRoutes from './routes/admin.js';
import coresRoutes from './routes/cores.js';
import { ensureSchema } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ramos-shop-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/favoritos', favoritosRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/usuario', usuarioRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cores', coresRoutes);

ensureSchema().then(() => {
  app.listen(PORT, () => {
    console.log(`Ramos Shop Back-End rodando em http://localhost:${PORT}`);
  });
});
