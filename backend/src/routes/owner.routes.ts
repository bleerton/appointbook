import { Router } from 'express';
import * as ownerController from '../controllers/owner.controller.js';
import { authenticate } from '../middleware/auth.js';
import { requireOwner } from '../middleware/owner.middleware.js';

const router = Router();

// Public routes (owner login)
router.post('/login', ownerController.login);

// Protected routes (require owner authentication)
router.get('/me', authenticate, requireOwner, ownerController.getCurrentOwner);
router.get('/dashboard', authenticate, requireOwner, ownerController.getDashboard);

// Business management routes
router.get('/businesses', authenticate, requireOwner, ownerController.getAllBusinesses);
router.get('/businesses/:id', authenticate, requireOwner, ownerController.getBusinessById);
router.post('/businesses', authenticate, requireOwner, ownerController.createBusiness);
router.put('/businesses/:id', authenticate, requireOwner, ownerController.updateBusiness);
router.patch('/businesses/:id/toggle', authenticate, requireOwner, ownerController.toggleBusinessActive);
router.delete('/businesses/:id', authenticate, requireOwner, ownerController.deleteBusiness);

export { router as ownerRoutes };
