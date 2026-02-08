import { Router, Request, Response } from 'express';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant.middleware';
import { csrfProtection } from '../middleware/csrf';
import { validate, createUserSchema, updateUserSchema } from '../middleware/validate';
import { userService, CreateUserInput, UpdateUserInput } from '../services/user.service';
import { parsePaginationParams, buildPaginatedResponse } from '../utils/pagination';

const router = Router();

// Get all staff for a business
router.get('/', authenticate, requireTenant, async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;

    // Only admins and receptionists can view staff
    if (req.user!.role !== 'ADMIN' && req.user!.role !== 'RECEPTIONIST') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { role, isActive } = req.query;
    const paginationParams = parsePaginationParams(req.query as any);
    const { data, total } = await userService.getAllUsers(businessId, {
      role: role as string,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      page: paginationParams.page,
      limit: paginationParams.limit,
    });
    res.json(buildPaginatedResponse(data, total, paginationParams));
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

// Get staff by role
router.get('/role/:role', authenticate, requireTenant, async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;
    const { role } = req.params;

    const users = await userService.getUsersByRole(role as any, businessId);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({ error: 'Failed to fetch staff' });
  }
});

// Get user by ID
router.get('/:id', authenticate, requireTenant, async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;
    const { id } = req.params;

    const user = await userService.getUserById(id, businessId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create new staff member
router.post('/', authenticate, csrfProtection, requireTenant, validate(createUserSchema), async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;

    // Only admins can create staff
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const {
      email,
      password,
      name,
      role,
      phone,
    } = req.body;

    const input: CreateUserInput = {
      email,
      password,
      name,
      role,
      phone,
    };

    const user = await userService.createUser(input, businessId);

    res.status(201).json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      isActive: user.isActive,
      createdAt: user.createdAt,
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    if (error.message === 'Email already in use') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create staff member' });
  }
});

// Update staff member
router.put('/:id', authenticate, csrfProtection, requireTenant, validate(updateUserSchema), async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;
    const { id } = req.params;

    // Only admins can update staff
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const {
      email,
      name,
      role,
      phone,
      isActive,
    } = req.body;

    const input: UpdateUserInput = {
      email,
      name,
      role,
      phone,
      isActive,
    };

    const user = await userService.updateUser(id, input, businessId);

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      isActive: user.isActive,
      updatedAt: user.updatedAt,
    });
  } catch (error: any) {
    console.error('Error updating user:', error);
    if (error.message === 'User not found') {
      return res.status(404).json({ error: error.message });
    }
    if (error.message === 'Email already in use') {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update staff member' });
  }
});

// Delete staff member (soft delete)
router.delete('/:id', authenticate, csrfProtection, requireTenant, async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;
    const { id } = req.params;

    // Only admins can delete staff
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    await userService.deleteUser(id, businessId);

    res.status(204).send();
  } catch (error: any) {
    console.error('Error deleting user:', error);
    if (error.message === 'User not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to delete staff member' });
  }
});

// Activate staff member
router.post('/:id/activate', authenticate, csrfProtection, requireTenant, async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;
    const { id } = req.params;

    // Only admins can activate staff
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const user = await userService.activateUser(id, businessId);

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      isActive: user.isActive,
    });
  } catch (error: any) {
    console.error('Error activating user:', error);
    if (error.message === 'User not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to activate staff member' });
  }
});

// Deactivate staff member
router.post('/:id/deactivate', authenticate, csrfProtection, requireTenant, async (req: Request, res: Response) => {
  try {
    const businessId = req.user!.businessId!;
    const { id } = req.params;

    // Only admins can deactivate staff
    if (req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const user = await userService.deactivateUser(id, businessId);

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      isActive: user.isActive,
    });
  } catch (error: any) {
    console.error('Error deactivating user:', error);
    if (error.message === 'User not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to deactivate staff member' });
  }
});

export default router;
