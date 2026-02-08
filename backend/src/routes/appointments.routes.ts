import { Router } from 'express';
import * as appointmentsController from '../controllers/appointments.controller.js';
import { authenticate } from '../middleware/auth.js';
import {
  validate,
  appointmentSchema,
  bookingSchema,
} from '../middleware/validate.js';
import { bookingLimiter } from '../middleware/rateLimiter.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = Router();

// Client-facing routes (no auth required - for WhatsApp)
router.post('/book', bookingLimiter, validate(bookingSchema), appointmentsController.book);
router.get('/client/:phone', appointmentsController.getClientAppointments);
router.post('/cancel-client', appointmentsController.cancelByClient);
router.post('/reschedule-client', appointmentsController.rescheduleByClient);

// Admin routes (auth required)
router.get('/', authenticate, appointmentsController.getAll);
router.get('/pending', authenticate, appointmentsController.getPending);
router.get('/:id', authenticate, appointmentsController.getById);
router.post(
  '/',
  authenticate,
  csrfProtection,
  validate(appointmentSchema),
  appointmentsController.create
);
router.put('/:id', authenticate, csrfProtection, appointmentsController.update);
router.delete('/:id', authenticate, csrfProtection, appointmentsController.cancel);

// Approval routes
router.post('/:id/approve', authenticate, csrfProtection, appointmentsController.approve);
router.post('/:id/reject', authenticate, csrfProtection, appointmentsController.reject);

export { router as appointmentsRoutes };
