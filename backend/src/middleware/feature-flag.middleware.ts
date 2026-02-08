import { Request, Response, NextFunction } from 'express';
import { featureFlagService } from '../services/feature-flag.service';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: string;
        businessId?: string;
        isOwner: boolean;
      };
    }
  }
}

export function requireFeature(featureKey: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!user.businessId) {
      return res.status(403).json({ error: 'No business context' });
    }

    try {
      const enabled = await featureFlagService.isFeatureEnabled(
        user.role as any,
        featureKey,
        user.businessId
      );

      if (!enabled) {
        return res.status(403).json({
          error: 'Feature not enabled for your role',
          feature: featureKey,
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({ error: 'Feature flag check failed' });
    }
  };
}
