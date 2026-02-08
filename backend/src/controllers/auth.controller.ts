import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import * as authService from '../services/auth.service.js';
import { AuthRequest } from '../types/index.js';
import { logAuthEvent } from '../services/audit.service.js';


export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.login(req.body);

    // Set httpOnly cookies for tokens
    res.cookie('token', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Log successful login
    const userId = result.user.isOwner ? undefined : result.user.id;
    const ownerId = result.user.isOwner ? result.user.id : undefined;
    await logAuthEvent(req, 'LOGIN_SUCCESS', userId, ownerId, {
      email: result.user.email,
    });

    // Return user data without token in body
    res.json({
      user: result.user,
    });
  } catch (error) {
    // Log failed login
    try {
      const email = req.body?.email;
      if (email) {
        await logAuthEvent(req, 'LOGIN_FAILED', undefined, undefined, {
          email,
        });
      }
    } catch {
      // Silently ignore audit logging failures
    }
    next(error);
  }
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.register(req.body);

    // Set httpOnly cookies for tokens
    res.cookie('token', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Log registration
    await logAuthEvent(req, 'REGISTER', result.user.id, undefined, {
      email: result.user.email,
    });

    // Return user data without token in body
    res.status(201).json({
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
}

export async function me(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await authService.getUserById(req.user.userId);
    res.json(user);
  } catch (error) {
    next(error);
  }
}
