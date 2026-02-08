import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types/index.js';
/**
 * Middleware to ensure tenant context is available for all business operations.
 * Extracts businessId from JWT payload and attaches it to the request.
 * Blocks access if no businessId is present (except for owner users).
 */
export declare function requireTenant(req: AuthRequest, res: Response, next: NextFunction): void;
/**
 * Extracts business ID from request for data scoping.
 * Used by services to filter data by tenant.
 */
export declare function getBusinessId(req: AuthRequest): string;
//# sourceMappingURL=tenant.middleware.d.ts.map