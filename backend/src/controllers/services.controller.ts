import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { notFound } from '../middleware/errorHandler.js';
import { AuthRequest } from '../types/index.js';
import { getBusinessId } from '../middleware/tenant.middleware.js';


export async function getAll(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // For public access, use query param; for authenticated users, use their businessId
    let businessId: string;
    if (req.user?.businessId) {
      businessId = req.user.businessId;
    } else if (req.query.businessId) {
      businessId = req.query.businessId as string;
    } else {
      res.status(400).json({ error: 'Business ID is required' });
      return;
    }

    const services = await prisma.service.findMany({
      where: { active: true, businessId },
      orderBy: { name: 'asc' },
    });
    res.json(services);
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const service = await prisma.service.findFirst({
      where: { id: req.params.id, businessId },
    });

    if (!service) {
      throw notFound('Service not found');
    }

    res.json(service);
  } catch (error) {
    next(error);
  }
}

export async function create(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (req.user?.role === 'PROFESSIONAL') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const businessId = getBusinessId(req);
    const service = await prisma.service.create({
      data: {
        ...req.body,
        businessId,
      },
    });
    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (req.user?.role === 'PROFESSIONAL') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const businessId = getBusinessId(req);
    const existing = await prisma.service.findFirst({
      where: { id: req.params.id, businessId },
    });

    if (!existing) {
      throw notFound('Service not found');
    }

    const service = await prisma.service.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(service);
  } catch (error) {
    next(error);
  }
}

export async function remove(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (req.user?.role === 'PROFESSIONAL') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const businessId = getBusinessId(req);
    const existing = await prisma.service.findFirst({
      where: { id: req.params.id, businessId },
    });

    if (!existing) {
      throw notFound('Service not found');
    }

    // Soft delete by setting active to false
    await prisma.service.update({
      where: { id: req.params.id },
      data: { active: false },
    });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
