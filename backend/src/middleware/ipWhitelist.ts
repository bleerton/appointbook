import { Request, Response, NextFunction } from 'express';
import { config } from '../config/index.js';

/**
 * Middleware to restrict owner endpoints by IP address
 * Only enforced if OWNER_ALLOWED_IPS env variable is set
 */
export function ipWhitelistOwner(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Skip if no IP whitelist is configured
  if (config.ownerAllowedIps.length === 0) {
    next();
    return;
  }

  // Extract client IP
  const clientIp =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() ||
    req.socket.remoteAddress ||
    req.ip ||
    'unknown';

  // Check if IP is in whitelist
  const isAllowed = config.ownerAllowedIps.some((whitelistedIp) => {
    // Support CIDR notation if needed in future
    return clientIp === whitelistedIp;
  });

  if (!isAllowed) {
    res.status(403).json({
      error: 'Forbidden: Your IP address is not whitelisted',
      ip: clientIp,
    });
    return;
  }

  next();
}
