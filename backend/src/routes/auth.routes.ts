import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate, loginSchema, registerSchema } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { csrfProtection } from '../middleware/csrf.js';
import { verifyToken } from '../utils/jwt.js';
import { generateToken } from '../utils/jwt.js';
import { unauthorized } from '../middleware/errorHandler.js';
import { addDays } from 'date-fns';

const router = Router();

// CSRF token endpoint - NO CSRF protection needed for this endpoint
// (you can't need a CSRF token to get a CSRF token)
router.get('/csrf', csrfProtection, (req: Request, res: Response) => {
  res.json({ csrfToken: req.csrfToken() });
});

// Login and register with CSRF protection
router.post('/login', authLimiter, csrfProtection, validate(loginSchema), authController.login);
router.post('/register', authLimiter, csrfProtection, validate(registerSchema), authController.register);
router.get('/me', authenticate, authController.me);

// Refresh token endpoint - uses refresh token, no CSRF needed (uses different auth)
router.post('/refresh', csrfProtection, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      res.status(401).json({ error: 'Refresh token not provided' });
      return;
    }

    // Find the refresh token in database
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!storedToken || new Date() > storedToken.expiresAt) {
      res.status(401).json({ error: 'Invalid or expired refresh token' });
      return;
    }

    // Generate new access token
    let payload: any;
    if (storedToken.userId) {
      const user = await prisma.user.findUnique({
        where: { id: storedToken.userId },
        include: { business: { select: { id: true, name: true, slug: true } } },
      });

      if (!user) {
        res.status(401).json({ error: 'User not found' });
        return;
      }

      payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        businessId: user.businessId,
        isOwner: false,
      };
    } else if (storedToken.ownerId) {
      const owner = await prisma.owner.findUnique({
        where: { id: storedToken.ownerId },
      });

      if (!owner) {
        res.status(401).json({ error: 'Owner not found' });
        return;
      }

      payload = {
        userId: owner.id,
        email: owner.email,
        role: 'OWNER',
        isOwner: true,
      };
    } else {
      res.status(401).json({ error: 'Invalid refresh token' });
      return;
    }

    const newAccessToken = generateToken(payload);

    // Generate new refresh token (rotate)
    const newRefreshToken = require('crypto').randomBytes(32).toString('hex');
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        expiresAt: addDays(new Date(), 7),
        userId: storedToken.userId,
        ownerId: storedToken.ownerId,
      },
    });

    // Set new cookies
    res.cookie('token', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// Logout endpoint - clears the authentication cookies
router.post('/logout', csrfProtection, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    // Delete refresh token from database if it exists
    if (refreshToken) {
      await prisma.refreshToken.delete({
        where: { token: refreshToken },
      }).catch(() => {
        // Token might not exist, that's ok
      });
    }

    // Log logout if user is authenticated
    if (req.cookies?.token) {
      try {
        const payload = verifyToken(req.cookies.token);
        const { logAuthEvent } = await import('../services/audit.service.js');
        const userId = payload.isOwner ? undefined : payload.userId;
        const ownerId = payload.isOwner ? payload.userId : undefined;
        await logAuthEvent(req, 'LOGOUT', userId, ownerId);
      } catch {
        // Token validation failed, continue with logout
      }
    }

    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export { router as authRoutes };
