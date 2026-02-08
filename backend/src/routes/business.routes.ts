import { Router } from 'express';
import * as businessController from '../controllers/business.controller.js';

const router = Router();

// Public route - get business by slug
router.get('/public/:slug', businessController.getBySlug);

export { router as businessRoutes };
