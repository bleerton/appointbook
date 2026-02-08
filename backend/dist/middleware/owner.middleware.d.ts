import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
/**
 * Middleware to verify OWNER role for owner-only routes.
 * Used for platform administration endpoints.
 */
export declare function requireOwner(req: AuthRequest, res: Response, next: NextFunction): void;
//# sourceMappingURL=owner.middleware.d.ts.map