import { Router } from 'express';
import * as servicesController from '../controllers/services.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { validate, serviceSchema } from '../middleware/validate.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = Router();

// Public/authenticated route - list services
// Uses optionalAuth to extract businessId from token if present
router.get('/', optionalAuth, servicesController.getAll);
router.get('/:id', authenticate, servicesController.getById);

// Admin routes
router.post('/', authenticate, csrfProtection, validate(serviceSchema), servicesController.create);
router.put('/:id', authenticate, csrfProtection, servicesController.update);
router.delete('/:id', authenticate, csrfProtection, servicesController.remove);

export { router as servicesRoutes };
