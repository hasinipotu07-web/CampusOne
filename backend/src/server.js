import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import { env, hasSupabaseAdmin, hasRazorpay } from './config/env.js';
import authRoutes from './Routes/authRoutes.js';
import itemRoutes from './Routes/itemRoutes.js';
import reservationRoutes from './Routes/reservationRoutes.js';
import staffRoutes from './Routes/staffRoutes.js';
import notificationRoutes from './Routes/notificationRoutes.js';
import paymentRoutes from './Routes/paymentRoutes.js';
import qrRoutes from './Routes/qrRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errormiddleware.js';

const app = express();

// ── Security & Parsing Middleware ──
app.use(helmet());

const allowedOrigins = new Set([
  env.frontendUrl.trim(),
  'http://localhost:5173',
  'http://localhost:5174',
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

// ── Health Check ──
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'CampusOne backend is running',
    services: {
      supabaseAdmin: hasSupabaseAdmin ? 'configured' : 'missing_service_role_key',
      razorpay: hasRazorpay ? 'configured' : 'not_configured',
    },
  });
});

// ── API Routes ──
app.use('/api/auth', authRoutes);
app.use('/api/menu', itemRoutes);
app.use('/api/orders', reservationRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/qr', qrRoutes);

// ── Error Handling ──
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`CampusOne backend running on http://localhost:${env.port}`);
  if (!hasSupabaseAdmin) {
    console.warn(
      'Notice: SUPABASE_SERVICE_ROLE_KEY is not set in backend/.env. Health check works, while privileged endpoints return 503.'
    );
  }
});
