import { Router, Request, Response } from 'express';
import { featureFlagService } from '../services/feature-flag.service';
import { authenticate } from '../middleware/auth';
import { requireTenant } from '../middleware/tenant.middleware';

const router = Router();

// Get all features
router.get('/', authenticate, async (req: Request, res: Response) => {
  try {
    const features = await featureFlagService.getAllFeatures();
    res.json(features);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch features' });
  }
});

// Get features for current user's role
router.get(
  '/my-features',
  authenticate,
  requireTenant,
  async (req: Request, res: Response) => {
    try {
      const user = req.user!;
      const features = await featureFlagService.getUserFeatures(
        user.role as any,
        user.businessId!
      );

      res.json({ features });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user features' });
    }
  }
);

// Get features for specific role
router.get(
  '/role/:role',
  authenticate,
  requireTenant,
  async (req: Request, res: Response) => {
    try {
      const user = req.user!;

      // Only admins can view other roles' features
      if (user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { role } = req.params;
      const roleFeatures = await featureFlagService.getRoleFeatures(
        role as any,
        user.businessId!
      );

      res.json(roleFeatures);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch role features' });
    }
  }
);

// Update features for specific role (bulk)
router.put(
  '/role/:role',
  authenticate,
  requireTenant,
  async (req: Request, res: Response) => {
    try {
      const user = req.user!;

      // Only admins can update features
      if (user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { role } = req.params;
      const { features } = req.body;

      if (!Array.isArray(features)) {
        return res.status(400).json({
          error: 'Features must be an array of { featureId, enabled }',
        });
      }

      await featureFlagService.updateRoleFeatures(
        role as any,
        user.businessId!,
        features
      );

      const updated = await featureFlagService.getRoleFeatures(
        role as any,
        user.businessId!
      );

      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update role features' });
    }
  }
);

export default router;
