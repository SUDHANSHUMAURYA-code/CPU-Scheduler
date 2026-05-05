/**
 * routes/simulate.js — Express router for simulation endpoints.
 */

import { Router } from 'express';
import { runSimulation, runAllSimulations } from '../controllers/schedulerController.js';

export const simulateRouter = Router();

/**
 * POST /api/simulate
 * Body: { algo, subMode, processes, quantum }
 */
simulateRouter.post('/simulate', runSimulation);

/**
 * POST /api/compare
 * Body: { processes, quantum }
 */
simulateRouter.post('/compare', runAllSimulations);
