import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate, workPeriodSchema, updateWorkPeriodSchema, dayScheduleSchema, weekScheduleSchema } from '../middleware/validate.js';
import * as workPeriodController from '../controllers/workPeriod.controller.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all work periods for the business
router.get('/', workPeriodController.getAll);

// Get work periods for a specific day
router.get('/day/:day', workPeriodController.getByDay);

// Create a single work period
router.post('/', csrfProtection, validate(workPeriodSchema), workPeriodController.create);

// Update a work period
router.put('/:id', csrfProtection, validate(updateWorkPeriodSchema), workPeriodController.update);

// Delete a work period
router.delete('/:id', csrfProtection, workPeriodController.remove);

// Set entire day schedule (replaces existing)
router.put('/day/:day', csrfProtection, validate(dayScheduleSchema), workPeriodController.setDaySchedule);

// Set entire week schedule (replaces all)
router.put('/week', csrfProtection, validate(weekScheduleSchema), workPeriodController.setWeekSchedule);

// Initialize default schedule
router.post('/initialize', csrfProtection, workPeriodController.initializeDefault);

export { router as workPeriodsRoutes };
