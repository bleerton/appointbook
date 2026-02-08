import { Router } from 'express';
import { authRoutes } from './auth.routes.js';
import { appointmentsRoutes } from './appointments.routes.js';
import { clientsRoutes } from './clients.routes.js';
import { servicesRoutes } from './services.routes.js';
import { slotsRoutes } from './slots.routes.js';
import { dashboardRoutes } from './dashboard.routes.js';
import { ownerRoutes } from './owner.routes.js';
import { businessRoutes } from './business.routes.js';
import { workPeriodsRoutes } from './workPeriods.routes.js';
import whatsappRoutes from './whatsapp.routes.js';
import featureFlagsRoutes from './feature-flags.routes.js';
import usersRoutes from './users.routes.js';
import settingsRoutes from './settings.routes.js';

const router = Router();

// Owner routes (platform administration)
router.use('/owner', ownerRoutes);

// Public business routes
router.use('/business', businessRoutes);

// Business routes (tenant-scoped)
router.use('/auth', authRoutes);
router.use('/appointments', appointmentsRoutes);
router.use('/clients', clientsRoutes);
router.use('/services', servicesRoutes);
router.use('/slots', slotsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/work-periods', workPeriodsRoutes);
router.use('/whatsapp', whatsappRoutes);
router.use('/feature-flags', featureFlagsRoutes);
router.use('/users', usersRoutes);
router.use('/settings', settingsRoutes);

export { router as routes };
