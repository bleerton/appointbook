import { badRequest } from '../middleware/errorHandler.js';
import { prisma } from '../lib/prisma.js';
import type { WorkPeriod } from '@prisma/client';


export interface WorkPeriodInput {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive?: boolean;
}

export interface TimePeriod {
  startTime: string;
  endTime: string;
}

export interface WeekScheduleInput {
  [dayOfWeek: string]: TimePeriod[];
}

// Validate time format HH:mm
function isValidTime(time: string): boolean {
  return /^\d{2}:\d{2}$/.test(time);
}

// Validate that end time is after start time
function isValidRange(startTime: string, endTime: string): boolean {
  return startTime < endTime;
}

// Check if two time ranges overlap
function doPeriodsOverlap(a: TimePeriod, b: TimePeriod): boolean {
  return a.startTime < b.endTime && b.startTime < a.endTime;
}

// Validate periods don't overlap with each other
function validateNoOverlaps(periods: TimePeriod[]): void {
  for (let i = 0; i < periods.length; i++) {
    for (let j = i + 1; j < periods.length; j++) {
      if (doPeriodsOverlap(periods[i], periods[j])) {
        throw badRequest(
          `Time periods overlap: ${periods[i].startTime}-${periods[i].endTime} and ${periods[j].startTime}-${periods[j].endTime}`
        );
      }
    }
  }
}

export async function getWorkPeriods(businessId: string): Promise<WorkPeriod[]> {
  return prisma.workPeriod.findMany({
    where: { businessId },
    orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
  });
}

export async function getWorkPeriodsByDay(
  businessId: string,
  dayOfWeek: number
): Promise<WorkPeriod[]> {
  return prisma.workPeriod.findMany({
    where: { businessId, dayOfWeek, isActive: true },
    orderBy: { startTime: 'asc' },
  });
}

export async function createWorkPeriod(
  input: WorkPeriodInput,
  businessId: string
): Promise<WorkPeriod> {
  if (!isValidTime(input.startTime) || !isValidTime(input.endTime)) {
    throw badRequest('Invalid time format. Use HH:mm');
  }

  if (!isValidRange(input.startTime, input.endTime)) {
    throw badRequest('End time must be after start time');
  }

  if (input.dayOfWeek < 0 || input.dayOfWeek > 6) {
    throw badRequest('Day of week must be between 0 (Sunday) and 6 (Saturday)');
  }

  // Check for overlaps with existing periods on the same day
  const existingPeriods = await getWorkPeriodsByDay(businessId, input.dayOfWeek);
  const newPeriod: TimePeriod = { startTime: input.startTime, endTime: input.endTime };

  for (const existing of existingPeriods) {
    if (doPeriodsOverlap(newPeriod, existing)) {
      throw badRequest(
        `New period overlaps with existing period: ${existing.startTime}-${existing.endTime}`
      );
    }
  }

  return prisma.workPeriod.create({
    data: {
      dayOfWeek: input.dayOfWeek,
      startTime: input.startTime,
      endTime: input.endTime,
      isActive: input.isActive ?? true,
      businessId,
    },
  });
}

export async function updateWorkPeriod(
  id: string,
  input: Partial<WorkPeriodInput>,
  businessId: string
): Promise<WorkPeriod> {
  const existing = await prisma.workPeriod.findFirst({
    where: { id, businessId },
  });

  if (!existing) {
    throw badRequest('Work period not found');
  }

  const startTime = input.startTime ?? existing.startTime;
  const endTime = input.endTime ?? existing.endTime;

  if (input.startTime && !isValidTime(input.startTime)) {
    throw badRequest('Invalid start time format. Use HH:mm');
  }

  if (input.endTime && !isValidTime(input.endTime)) {
    throw badRequest('Invalid end time format. Use HH:mm');
  }

  if (!isValidRange(startTime, endTime)) {
    throw badRequest('End time must be after start time');
  }

  // Check for overlaps if time is being changed
  if (input.startTime || input.endTime) {
    const dayOfWeek = input.dayOfWeek ?? existing.dayOfWeek;
    const otherPeriods = await prisma.workPeriod.findMany({
      where: {
        businessId,
        dayOfWeek,
        isActive: true,
        id: { not: id },
      },
    });

    const updatedPeriod: TimePeriod = { startTime, endTime };
    for (const other of otherPeriods) {
      if (doPeriodsOverlap(updatedPeriod, other)) {
        throw badRequest(
          `Updated period would overlap with: ${other.startTime}-${other.endTime}`
        );
      }
    }
  }

  return prisma.workPeriod.update({
    where: { id },
    data: {
      ...(input.dayOfWeek !== undefined && { dayOfWeek: input.dayOfWeek }),
      ...(input.startTime && { startTime: input.startTime }),
      ...(input.endTime && { endTime: input.endTime }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
  });
}

export async function deleteWorkPeriod(id: string, businessId: string): Promise<void> {
  const existing = await prisma.workPeriod.findFirst({
    where: { id, businessId },
  });

  if (!existing) {
    throw badRequest('Work period not found');
  }

  await prisma.workPeriod.delete({ where: { id } });
}

// Set the entire schedule for a specific day (replaces existing periods)
export async function setDaySchedule(
  dayOfWeek: number,
  periods: TimePeriod[],
  businessId: string
): Promise<WorkPeriod[]> {
  if (dayOfWeek < 0 || dayOfWeek > 6) {
    throw badRequest('Day of week must be between 0 (Sunday) and 6 (Saturday)');
  }

  // Validate all periods
  for (const period of periods) {
    if (!isValidTime(period.startTime) || !isValidTime(period.endTime)) {
      throw badRequest('Invalid time format. Use HH:mm');
    }
    if (!isValidRange(period.startTime, period.endTime)) {
      throw badRequest(`End time must be after start time: ${period.startTime}-${period.endTime}`);
    }
  }

  // Check for overlaps between new periods
  validateNoOverlaps(periods);

  // Delete existing periods for this day and create new ones
  await prisma.workPeriod.deleteMany({
    where: { businessId, dayOfWeek },
  });

  if (periods.length === 0) {
    return [];
  }

  await prisma.workPeriod.createMany({
    data: periods.map((period) => ({
      dayOfWeek,
      startTime: period.startTime,
      endTime: period.endTime,
      isActive: true,
      businessId,
    })),
  });

  return getWorkPeriodsByDay(businessId, dayOfWeek);
}

// Set the entire week schedule (replaces all existing periods)
export async function setWeekSchedule(
  schedule: WeekScheduleInput,
  businessId: string
): Promise<WorkPeriod[]> {
  // Validate all days and periods
  for (const [dayStr, periods] of Object.entries(schedule)) {
    const dayOfWeek = parseInt(dayStr, 10);
    if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      throw badRequest(`Invalid day of week: ${dayStr}`);
    }

    for (const period of periods) {
      if (!isValidTime(period.startTime) || !isValidTime(period.endTime)) {
        throw badRequest(`Invalid time format for day ${dayOfWeek}. Use HH:mm`);
      }
      if (!isValidRange(period.startTime, period.endTime)) {
        throw badRequest(
          `End time must be after start time for day ${dayOfWeek}: ${period.startTime}-${period.endTime}`
        );
      }
    }

    validateNoOverlaps(periods);
  }

  // Delete all existing periods and create new ones
  await prisma.workPeriod.deleteMany({
    where: { businessId },
  });

  const allPeriods: { dayOfWeek: number; startTime: string; endTime: string; isActive: boolean; businessId: string }[] = [];

  for (const [dayStr, periods] of Object.entries(schedule)) {
    const dayOfWeek = parseInt(dayStr, 10);
    for (const period of periods) {
      allPeriods.push({
        dayOfWeek,
        startTime: period.startTime,
        endTime: period.endTime,
        isActive: true,
        businessId,
      });
    }
  }

  if (allPeriods.length > 0) {
    await prisma.workPeriod.createMany({ data: allPeriods });
  }

  return getWorkPeriods(businessId);
}

// Initialize default schedule for a new business (Mon-Fri 9-12, 14-18)
export async function initializeDefaultSchedule(businessId: string): Promise<WorkPeriod[]> {
  const defaultSchedule: WeekScheduleInput = {
    '1': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Monday
    '2': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Tuesday
    '3': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Wednesday
    '4': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Thursday
    '5': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Friday
    // Saturday and Sunday are closed by default (no periods)
  };

  return setWeekSchedule(defaultSchedule, businessId);
}
