import { Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, subDays } from 'date-fns';
import { AuthRequest } from '../types/index.js';
import { getBusinessId } from '../middleware/tenant.middleware.js';


export async function getStats(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

    // PROFESSIONAL users see only their own stats
    const professionalFilter = req.user?.role === 'PROFESSIONAL'
      ? { assignedDoctorId: req.user.userId }
      : {};

    const [todayAppointments, weekAppointments, totalClients, completedThisMonth] =
      await Promise.all([
        prisma.appointment.count({
          where: {
            businessId,
            ...professionalFilter,
            date: {
              gte: startOfDay(today),
              lte: endOfDay(today),
            },
            status: { in: ['PENDING', 'CONFIRMED'] },
          },
        }),
        prisma.appointment.count({
          where: {
            businessId,
            ...professionalFilter,
            date: {
              gte: weekStart,
              lte: weekEnd,
            },
            status: { in: ['PENDING', 'CONFIRMED', 'COMPLETED'] },
          },
        }),
        prisma.client.count({
          where: { businessId },
        }),
        prisma.appointment.findMany({
          where: {
            businessId,
            ...professionalFilter,
            status: 'COMPLETED',
            date: {
              gte: new Date(today.getFullYear(), today.getMonth(), 1),
              lte: today,
            },
          },
          include: {
            service: true,
          },
        }),
      ]);

    const revenue = completedThisMonth.reduce(
      (sum, apt) => sum + apt.service.price,
      0
    );

    res.json({
      todayAppointments,
      weekAppointments,
      totalClients,
      revenue,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTodaySchedule(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const today = new Date();

    // PROFESSIONAL users see only their own schedule
    const professionalFilter = req.user?.role === 'PROFESSIONAL'
      ? { assignedDoctorId: req.user.userId }
      : {};

    const appointments = await prisma.appointment.findMany({
      where: {
        businessId,
        ...professionalFilter,
        date: {
          gte: startOfDay(today),
          lte: endOfDay(today),
        },
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      include: {
        client: true,
        service: true,
      },
      orderBy: { startTime: 'asc' },
    });

    res.json(appointments);
  } catch (error) {
    next(error);
  }
}

export async function getRecentActivity(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const sevenDaysAgo = subDays(new Date(), 7);

    // PROFESSIONAL users see only their own activity
    const professionalFilter = req.user?.role === 'PROFESSIONAL'
      ? { assignedDoctorId: req.user.userId }
      : {};

    const appointments = await prisma.appointment.findMany({
      where: {
        businessId,
        ...professionalFilter,
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
      include: {
        client: true,
        service: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    res.json(appointments);
  } catch (error) {
    next(error);
  }
}
