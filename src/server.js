import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import orderRoutes from './routes/orderRoutes.js';
import productRoutes from './routes/productRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import { auth, authRoutes, passwordHash } from './auth.js';
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origem não permitida pelo CORS.'));
  },
}));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'flash-lanches-api', timestamp: new Date().toISOString() }));
app.get('/openapi.json', (req, res) => res.sendFile(fileURLToPath(new URL('../docs/openapi.json', import.meta.url))));
app.use('/auth', authRoutes);
app.use('/orders', auth, orderRoutes);
app.use('/products', auth, productRoutes);
app.use('/customers', auth, customerRoutes);
app.use(notFound);
app.use(errorHandler);

if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const { default: prisma } = await import('./config/prisma.js');
  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (password.length < 12 || password.length > 128) throw new Error('ADMIN_PASSWORD deve ter 12 a 128 caracteres');
  await prisma.user.upsert({where:{email},update:{},create:{email,name:'Administrador',role:'ADMIN',passwordHash:passwordHash(password)}});
}
app.listen(PORT, () => console.log(`Flash-Lanches API rodando na porta ${PORT}`));
