import { Request, Response, NextFunction } from 'express';
/**
 * Middleware to restrict owner endpoints by IP address
 * Only enforced if OWNER_ALLOWED_IPS env variable is set
 */
export declare function ipWhitelistOwner(req: Request, res: Response, next: NextFunction): void;
//# sourceMappingURL=ipWhitelist.d.ts.map