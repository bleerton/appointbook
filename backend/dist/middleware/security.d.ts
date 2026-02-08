import { Request, Response, NextFunction } from 'express';
/**
 * Enforce HTTPS in production
 * Redirects HTTP requests to HTTPS
 */
export declare function enforceHttps(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=security.d.ts.map