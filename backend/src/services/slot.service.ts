import {
  addMinutesToTime,
  doTimesOverlap,
  parseDate,
} from '../utils/date.js';
import { prisma } from '../lib/prisma.js';
import { getDay } from 'date-fns';
import { TimeSlot, DaySlots } from '../types/index.js';


interface SlotQueryParams {
  date: string;
  serviceId?: string;
  days?: number;
}

interface WorkPeriod {
  startTime: string;
  endTime: string;
}

// Group work periods by day of week
function groupByDay(workPeriods: { dayOfWeek: number; startTime: string; endTime: string }[]): Map<number, WorkPeriod[]> {
  const grouped = new Map<number, WorkPeriod[]>();
  for (const period of workPeriods) {
    const existing = grouped.get(period.dayOfWeek) || [];
    existing.push({ startTime: period.startTime, endTime: period.endTime });
    grouped.set(period.dayOfWeek, existing);
  }
  // Sort periods by start time within each day
  for (const [day, periods] of grouped) {
    periods.sort((a, b) => a.startTime.localeCompare(b.startTime));
    grouped.set(day, periods);
  }
  return grouped;
}

// Generate slots within a single work period
function generateSlotsForPeriod(
  period: WorkPeriod,
  slotDuration: number,
  totalDuration: number,
  dateStr: string,
  appointments: { startTime: string; endTime: string }[],
  blockedSlots: { startTime: string; endTime: string }[]
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  let currentTime = period.startTime;

  while (currentTime < period.endTime) {
    const endTime = addMinutesToTime(currentTime, totalDuration);

    // Check if slot would exceed period end time
    if (endTime > period.endTime) {
      break;
    }

    // Check if slot conflicts with existing appointments
    const hasAppointmentConflict = appointments.some((apt) =>
      doTimesOverlap(currentTime, endTime, apt.startTime, apt.endTime)
    );

    // Check if slot is blocked
    const isBlocked = blockedSlots.some((blocked) =>
      doTimesOverlap(currentTime, endTime, blocked.startTime, blocked.endTime)
    );

    // Check if slot is in the past
    const now = new Date();
    const slotDateTime = parseDate(dateStr);
    const [hours, minutes] = currentTime.split(':').map(Number);
    slotDateTime.setHours(hours, minutes, 0, 0);
    const isPast = slotDateTime < now;

    const available = !hasAppointmentConflict && !isBlocked && !isPast;

    slots.push({
      time: currentTime,
      available,
    });

    // Move to next slot
    currentTime = addMinutesToTime(currentTime, slotDuration);
  }

  return slots;
}

export async function getAvailableSlots(
  params: SlotQueryParams,
  businessId: string
): Promise<DaySlots[]> {
  const { date, serviceId, days = 1 } = params;

  // Get settings for this business (for slotDuration and bufferTime)
  const settings = await prisma.settings.findFirst({
    where: { businessId },
  });

  const slotDuration = settings?.slotDuration || 30;
  const bufferTime = settings?.bufferTime || 5;

  // Get work periods for this business
  const workPeriods = await prisma.workPeriod.findMany({
    where: { businessId, isActive: true },
    orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
  });

  // Group work periods by day of week
  const periodsByDay = groupByDay(workPeriods);

  // Check if using legacy mode (no work periods defined)
  const useLegacyMode = workPeriods.length === 0;

  // Legacy settings for backward compatibility
  const legacyWorkStart = settings?.workStart || '09:00';
  const legacyWorkEnd = settings?.workEnd || '18:00';
  const legacyLunchStart = settings?.lunchStart || '13:00';
  const legacyLunchEnd = settings?.lunchEnd || '14:00';

  // Get service duration if provided
  let serviceDuration = slotDuration;
  if (serviceId) {
    const service = await prisma.service.findFirst({
      where: { id: serviceId, businessId },
    });
    if (service) {
      serviceDuration = service.duration;
    }
  }

  const totalDuration = serviceDuration + bufferTime;
  const result: DaySlots[] = [];

  for (let i = 0; i < days; i++) {
    // Parse date string and add days
    const baseDateObj = parseDate(date);
    baseDateObj.setDate(baseDateObj.getDate() + i);

    // Convert back to YYYY-MM-DD format for consistent handling
    const dateStr = baseDateObj.toISOString().split('T')[0];

    // For database queries, we need to parse the date properly
    const currentDate = parseDate(dateStr);

    const dayOfWeek = getDay(currentDate);

    // Get work periods for this day
    let dayPeriods: WorkPeriod[];

    if (useLegacyMode) {
      // Legacy mode: skip weekends, use fixed work hours with lunch break
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        continue; // Skip weekends in legacy mode
      }
      // Split work day around lunch break
      dayPeriods = [
        { startTime: legacyWorkStart, endTime: legacyLunchStart },
        { startTime: legacyLunchEnd, endTime: legacyWorkEnd },
      ];
    } else {
      // New mode: use configured work periods
      dayPeriods = periodsByDay.get(dayOfWeek) || [];

      // If no periods for this day, it's closed - skip it
      if (dayPeriods.length === 0) {
        continue;
      }
    }

    // Get existing appointments for this date and business
    const appointments = await prisma.appointment.findMany({
      where: {
        date: currentDate,
        businessId,
        status: { in: ['PENDING', 'CONFIRMED'] },
      },
      select: {
        startTime: true,
        endTime: true,
      },
    });

    // Get blocked slots for this date and business
    const blockedSlots = await prisma.blockedSlot.findMany({
      where: {
        date: currentDate,
        businessId,
      },
      select: {
        startTime: true,
        endTime: true,
      },
    });

    // Generate slots for each work period
    const allSlots: TimeSlot[] = [];
    for (const period of dayPeriods) {
      const periodSlots = generateSlotsForPeriod(
        period,
        slotDuration,
        totalDuration,
        dateStr,
        appointments,
        blockedSlots
      );
      allSlots.push(...periodSlots);
    }

    // Sort slots by time and remove duplicates
    const uniqueSlots = Array.from(
      new Map(allSlots.map((slot) => [slot.time, slot])).values()
    ).sort((a, b) => a.time.localeCompare(b.time));

    result.push({
      date: dateStr,
      slots: uniqueSlots,
    });
  }

  return result;
}

// Check if a slot is within any work period for the given day
async function isWithinWorkPeriod(
  date: string,
  startTime: string,
  endTime: string,
  businessId: string
): Promise<boolean> {
  const dateObj = parseDate(date);
  const dayOfWeek = getDay(dateObj);

  console.log(`[WORK-PERIOD] date=${date} parsed=${dateObj.toISOString()} dayOfWeek=${dayOfWeek} time=${startTime}-${endTime}`);

  // Get work periods for this day
  const workPeriods = await prisma.workPeriod.findMany({
    where: { businessId, dayOfWeek, isActive: true },
  });

  console.log(`[WORK-PERIOD] Found ${workPeriods.length} work periods for day ${dayOfWeek}`);

  // If no work periods, fall back to legacy check
  if (workPeriods.length === 0) {
    const settings = await prisma.settings.findFirst({
      where: { businessId },
    });
    const workStart = settings?.workStart || '09:00';
    const workEnd = settings?.workEnd || '18:00';
    const lunchStart = settings?.lunchStart || '13:00';
    const lunchEnd = settings?.lunchEnd || '14:00';

    // Check if within work hours and not during lunch
    const withinWorkHours = startTime >= workStart && endTime <= workEnd;
    const duringLunch = doTimesOverlap(startTime, endTime, lunchStart, lunchEnd);
    console.log(`[WORK-PERIOD] Legacy check: withinWorkHours=${withinWorkHours} duringLunch=${duringLunch} → result=${withinWorkHours && !duringLunch}`);
    return withinWorkHours && !duringLunch;
  }

  // Check if the slot fits entirely within any work period
  for (const period of workPeriods) {
    if (startTime >= period.startTime && endTime <= period.endTime) {
      return true;
    }
  }

  return false;
}

export async function isSlotAvailable(
  date: string,
  startTime: string,
  duration: number,
  businessId: string
): Promise<boolean> {
  const endTime = addMinutesToTime(startTime, duration);
  const dateObj = parseDate(date);

  // Check if slot is within a work period
  const withinWorkPeriod = await isWithinWorkPeriod(date, startTime, endTime, businessId);
  if (!withinWorkPeriod) {
    return false;
  }

  // Check existing appointments for this business
  const appointments = await prisma.appointment.findMany({
    where: {
      date: dateObj,
      businessId,
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
  });

  const hasConflict = appointments.some((apt) =>
    doTimesOverlap(startTime, endTime, apt.startTime, apt.endTime)
  );

  if (hasConflict) {
    return false;
  }

  // Check blocked slots for this business
  const blockedSlots = await prisma.blockedSlot.findMany({
    where: {
      date: dateObj,
      businessId,
    },
  });

  const isBlocked = blockedSlots.some((blocked) =>
    doTimesOverlap(startTime, endTime, blocked.startTime, blocked.endTime)
  );

  return !isBlocked;
}

// Check slot availability excluding a specific appointment (for rescheduling/approval)
export async function isSlotAvailableExcluding(
  date: string,
  startTime: string,
  duration: number,
  excludeAppointmentId: string,
  businessId: string
): Promise<boolean> {
  const endTime = addMinutesToTime(startTime, duration);
  const dateObj = parseDate(date);

  // Check if slot is within a work period
  const withinWorkPeriod = await isWithinWorkPeriod(date, startTime, endTime, businessId);
  if (!withinWorkPeriod) {
    return false;
  }

  // Check existing appointments for this business, excluding the specified one
  const appointments = await prisma.appointment.findMany({
    where: {
      date: dateObj,
      businessId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      id: { not: excludeAppointmentId },
    },
  });

  const hasConflict = appointments.some((apt) =>
    doTimesOverlap(startTime, endTime, apt.startTime, apt.endTime)
  );

  if (hasConflict) {
    return false;
  }

  // Check blocked slots for this business
  const blockedSlots = await prisma.blockedSlot.findMany({
    where: {
      date: dateObj,
      businessId,
    },
  });

  const isBlocked = blockedSlots.some((blocked) =>
    doTimesOverlap(startTime, endTime, blocked.startTime, blocked.endTime)
  );

  return !isBlocked;
}
