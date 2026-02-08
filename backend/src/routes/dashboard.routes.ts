import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/stats', authenticate, dashboardController.getStats);
router.get('/today', authenticate, dashboardController.getTodaySchedule);
router.get('/recent', authenticate, dashboardController.getRecentActivity);

export { router as dashboardRoutes };
