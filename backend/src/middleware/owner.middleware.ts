import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';

/**
 * Middleware to verify OWNER role for owner-only routes.
 * Used for platform administration endpoints.
 */
export function requireOwner(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized: Not authenticated' });
    return;
  }

  if (!req.user.isOwner) {
    res.status(403).json({ error: 'Forbidden: Owner access required' });
    return;
  }

  next();
}
