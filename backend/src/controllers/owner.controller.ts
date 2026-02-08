import { Request, Response, NextFunction } from 'express';
import * as ownerService from '../services/owner.service.js';
import * as businessService from '../services/business.service.js';
import { AuthRequest } from '../types/index.js';

// Owner Authentication
export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;
    const result = await ownerService.ownerLogin({ email, password });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getCurrentOwner(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const owner = await ownerService.getOwnerById(req.user.userId);
    if (!owner) {
      res.status(404).json({ error: 'Owner not found' });
      return;
    }

    res.json({
      ...owner,
      role: 'OWNER',
      isOwner: true,
    });
  } catch (error) {
    next(error);
  }
}

// Platform Stats
export async function getDashboard(
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await ownerService.getPlatformStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

// Business Management
export async function getAllBusinesses(
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businesses = await businessService.getAllBusinesses();
    res.json(businesses);
  } catch (error) {
    next(error);
  }
}

export async function getBusinessById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const business = await businessService.getBusinessById(req.params.id);
    res.json(business);
  } catch (error) {
    next(error);
  }
}

export async function createBusiness(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // Check if admin details are provided
    if (req.body.adminEmail && req.body.adminPassword && req.body.adminName) {
      const business = await businessService.createBusinessWithAdmin(req.body);
      res.status(201).json(business);
    } else {
      const business = await businessService.createBusiness(req.body);
      res.status(201).json(business);
    }
  } catch (error) {
    next(error);
  }
}

export async function updateBusiness(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const business = await businessService.updateBusiness(req.params.id, req.body);
    res.json(business);
  } catch (error) {
    next(error);
  }
}

export async function toggleBusinessActive(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { isActive } = req.body;
    const business = await businessService.toggleBusinessActive(req.params.id, isActive);
    res.json(business);
  } catch (error) {
    next(error);
  }
}

export async function deleteBusiness(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await businessService.deleteBusiness(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
