import { Router } from 'express';
import * as clientsController from '../controllers/clients.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate, clientSchema } from '../middleware/validate.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = Router();

router.get('/', authenticate, clientsController.getAll);
router.get('/:id', authenticate, clientsController.getById);
router.get('/phone/:phone', authenticate, clientsController.getByPhone);
router.post('/', authenticate, csrfProtection, validate(clientSchema), clientsController.create);
router.put('/:id', authenticate, csrfProtection, clientsController.update);
router.delete('/:id', authenticate, csrfProtection, clientsController.remove);

export { router as clientsRoutes };
