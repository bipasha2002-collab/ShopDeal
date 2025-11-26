import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import watchlistRoutes from './routes/watchlistRoutes.js';
import comparisonRoutes from './routes/comparisonRoutes.js';
import cronRoutes from './routes/cronRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import testingRoutes from './routes/testingRoutes.js';

import { apiLimiter, authLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './utils/errorHandler.js';

dotenv.config();

const app = express();

// --- CORS ---
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  })
);

// --- Body Parsers ---
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// --- Security + Logger ---
app.use(cookieParser());
app.use(helmet());
app.use(morgan('dev'));

// --- Health ---
const buildHealthPayload = () => ({
  status: 'ok',
  timestamp: new Date().toISOString(),
  time: Date.now(),
});

app.get('/health', (_req, res) => res.json(buildHealthPayload()));
app.get('/api/health', (_req, res) => res.json(buildHealthPayload()));

// --- Routes ---
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/product', apiLimiter, productRoutes);
app.use('/api/products', apiLimiter, productRoutes);
app.use('/api/watchlist', apiLimiter, watchlistRoutes);
app.use('/api/alerts', apiLimiter, alertRoutes);
app.use('/api/compare', apiLimiter, comparisonRoutes);
app.use('/api/testing', apiLimiter, testingRoutes);
app.use('/api/cron', cronRoutes);

// --- Error Handlers ---
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
