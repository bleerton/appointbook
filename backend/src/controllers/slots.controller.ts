import { Response, NextFunction } from 'express';
import * as slotService from '../services/slot.service.js';
import { AuthRequest } from '../types/index.js';
import { getBusinessId } from '../middleware/tenant.middleware.js';

export async function getAvailable(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { date, serviceId, days, businessId: queryBusinessId } = req.query;

    if (!date) {
      res.status(400).json({ error: 'Date parameter is required' });
      return;
    }

    // For authenticated users, use their businessId; for public access, require it in query
    let businessId: string;
    if (req.user?.businessId) {
      businessId = req.user.businessId;
    } else if (queryBusinessId) {
      businessId = queryBusinessId as string;
    } else {
      res.status(400).json({ error: 'Business ID is required' });
      return;
    }

    const slots = await slotService.getAvailableSlots(
      {
        date: date as string,
        serviceId: serviceId as string,
        days: days ? parseInt(days as string, 10) : 1,
      },
      businessId
    );

    res.json(slots);
  } catch (error) {
    next(error);
  }
}

export async function checkAvailability(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { date, startTime, duration, businessId: queryBusinessId } = req.query;

    if (!date || !startTime || !duration) {
      res.status(400).json({
        error: 'Date, startTime, and duration parameters are required',
      });
      return;
    }

    // For authenticated users, use their businessId; for public access, require it in query
    let businessId: string;
    if (req.user?.businessId) {
      businessId = req.user.businessId;
    } else if (queryBusinessId) {
      businessId = queryBusinessId as string;
    } else {
      res.status(400).json({ error: 'Business ID is required' });
      return;
    }

    const available = await slotService.isSlotAvailable(
      date as string,
      startTime as string,
      parseInt(duration as string, 10),
      businessId
    );

    res.json({ available });
  } catch (error) {
    next(error);
  }
}
