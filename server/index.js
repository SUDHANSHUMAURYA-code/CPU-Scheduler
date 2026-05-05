/**
 * CPU Scheduler — Express API Server
 *
 * Endpoints:
 *   POST /api/simulate   — Run a single algorithm
 *   POST /api/compare    — Run all algorithms and return comparison
 *   GET  /api/health     — Health check
 */

import express from 'express';
import cors    from 'cors';
import { simulateRouter } from './routes/simulate.js';

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:3000', 'http://127.0.0.1:3000'] }));
app.use(express.json({ limit: '1mb' }));

// ── Routes ───────────────────────────────────────────────────
app.use('/api', simulateRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// ── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ CPU Scheduler API running on http://localhost:${PORT}`);
});
