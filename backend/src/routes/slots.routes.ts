import { Router } from 'express';
import * as slotsController from '../controllers/slots.controller.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

// Public/authenticated routes - for checking availability
// Uses optionalAuth to extract businessId from token if present
router.get('/', optionalAuth, slotsController.getAvailable);
router.get('/check', optionalAuth, slotsController.checkAvailability);

export { router as slotsRoutes };
