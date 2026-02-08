import { Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.js';
import { AuthRequest } from '../types/index.js';

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  // Try to get token from cookie first (httpOnly cookies)
  let token = req.cookies?.token;

  // Fall back to Authorization header (for API clients)
  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  if (!token) {
    res.status(401).json({ error: 'Unauthorized: No token provided' });
    return;
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (error: any) {
    // Check if token is expired
    if (error.name === 'TokenExpiredError') {
      res.status(401).json({
        error: 'Token expired',
        code: 'token_expired',
      });
    } else {
      res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
  }
}

// Optional auth - extracts user if token present, but doesn't require it
export function optionalAuth(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  // Try to get token from cookie first
  let token = req.cookies?.token;

  // Fall back to Authorization header
  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  if (token) {
    try {
      const payload = verifyToken(token);
      req.user = payload;
    } catch (error: any) {
      // If token is expired, that's ok for optional auth
      // Continue without user
    }
  }

  next();
}

export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user || req.user.role !== 'ADMIN') {
    res.status(403).json({ error: 'Forbidden: Admin access required' });
    return;
  }
  next();
}
