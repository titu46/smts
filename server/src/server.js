import http from 'http';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { config } from './config/env.js';
import { setupSocketIO } from './socket/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { apiRateLimiter } from './middlewares/rateLimiter.js';

import authRoutes from './routes/authRoutes.js';
import shopRoutes from './routes/shopRoutes.js';
import policeRoutes from './routes/policeRoutes.js';

const app = express();
const httpServer = http.createServer(app);

// Setup Socket.io
const io = setupSocketIO(httpServer);
app.set('io', io);

// Security Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// Restricted CORS
app.use(
  cors({
    origin: [config.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// Request parsing & limits
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

// Rate Limiter for general API endpoints
app.use('/api', apiRateLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'SMTS Backend API',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString()
  });
});

// Main API Routes
app.use('/api/auth', authRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/police', policeRoutes);

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found.' });
});

// Centralized error handling
app.use(errorHandler);

// Start server if not in test
if (process.env.NODE_ENV !== 'test') {
  httpServer.listen(config.port, '0.0.0.0', () => {
    console.log(`\n======================================================`);
    console.log(`🛡️  SMTS (Stolen Mobile Tracking System) Backend API`);
    console.log(`📡 Listening on: http://localhost:${config.port}`);
    console.log(`🌐 Allowed Client URL: ${config.clientUrl}`);
    console.log(`🔒 Security: AES-256-GCM + SHA-256 Pepper Hashing`);
    console.log(`⚡ Real-time Socket.IO: Activated`);
    console.log(`======================================================\n`);
  });
}

export { app, httpServer };
export default app;
