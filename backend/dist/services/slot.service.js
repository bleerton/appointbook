"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAvailableSlots = getAvailableSlots;
exports.isSlotAvailable = isSlotAvailable;
exports.isSlotAvailableExcluding = isSlotAvailableExcluding;
const date_js_1 = require("../utils/date.js");
const prisma_js_1 = require("../lib/prisma.js");
const date_fns_1 = require("date-fns");
// Group work periods by day of week
function groupByDay(workPeriods) {
    const grouped = new Map();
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
function generateSlotsForPeriod(period, slotDuration, totalDuration, dateStr, appointments, blockedSlots) {
    const slots = [];
    let currentTime = period.startTime;
    while (currentTime < period.endTime) {
        const endTime = (0, date_js_1.addMinutesToTime)(currentTime, totalDuration);
        // Check if slot would exceed period end time
        if (endTime > period.endTime) {
            break;
        }
        // Check if slot conflicts with existing appointments
        const hasAppointmentConflict = appointments.some((apt) => (0, date_js_1.doTimesOverlap)(currentTime, endTime, apt.startTime, apt.endTime));
        // Check if slot is blocked
        const isBlocked = blockedSlots.some((blocked) => (0, date_js_1.doTimesOverlap)(currentTime, endTime, blocked.startTime, blocked.endTime));
        // Check if slot is in the past
        const now = new Date();
        const slotDateTime = (0, date_js_1.parseDate)(dateStr);
        const [hours, minutes] = currentTime.split(':').map(Number);
        slotDateTime.setHours(hours, minutes, 0, 0);
        const isPast = slotDateTime < now;
        const available = !hasAppointmentConflict && !isBlocked && !isPast;
        slots.push({
            time: currentTime,
            available,
        });
        // Move to next slot
        currentTime = (0, date_js_1.addMinutesToTime)(currentTime, slotDuration);
    }
    return slots;
}
async function getAvailableSlots(params, businessId) {
    const { date, serviceId, days = 1 } = params;
    // Get settings for this business (for slotDuration and bufferTime)
    const settings = await prisma_js_1.prisma.settings.findFirst({
        where: { businessId },
    });
    const slotDuration = settings?.slotDuration || 30;
    const bufferTime = settings?.bufferTime || 5;
    // Get work periods for this business
    const workPeriods = await prisma_js_1.prisma.workPeriod.findMany({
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
        const service = await prisma_js_1.prisma.service.findFirst({
            where: { id: serviceId, businessId },
        });
        if (service) {
            serviceDuration = service.duration;
        }
    }
    const totalDuration = serviceDuration + bufferTime;
    const result = [];
    for (let i = 0; i < days; i++) {
        // Parse date string and add days
        const baseDateObj = (0, date_js_1.parseDate)(date);
        baseDateObj.setDate(baseDateObj.getDate() + i);
        // Convert back to YYYY-MM-DD format for consistent handling
        const dateStr = baseDateObj.toISOString().split('T')[0];
        // For database queries, we need to parse the date properly
        const currentDate = (0, date_js_1.parseDate)(dateStr);
        const dayOfWeek = (0, date_fns_1.getDay)(currentDate);
        // Get work periods for this day
        let dayPeriods;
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
        }
        else {
            // New mode: use configured work periods
            dayPeriods = periodsByDay.get(dayOfWeek) || [];
            // If no periods for this day, it's closed - skip it
            if (dayPeriods.length === 0) {
                continue;
            }
        }
        // Get existing appointments for this date and business
        const appointments = await prisma_js_1.prisma.appointment.findMany({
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
        console.log(`[SLOTS] Date: ${dateStr}, Business: ${businessId}, Found appointments: ${appointments.length}`, appointments);
        // Get blocked slots for this date and business
        const blockedSlots = await prisma_js_1.prisma.blockedSlot.findMany({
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
        const allSlots = [];
        for (const period of dayPeriods) {
            const periodSlots = generateSlotsForPeriod(period, slotDuration, totalDuration, dateStr, appointments, blockedSlots);
            allSlots.push(...periodSlots);
        }
        // Sort slots by time and remove duplicates
        const uniqueSlots = Array.from(new Map(allSlots.map((slot) => [slot.time, slot])).values()).sort((a, b) => a.time.localeCompare(b.time));
        result.push({
            date: dateStr,
            slots: uniqueSlots,
        });
    }
    return result;
}
// Check if a slot is within any work period for the given day
async function isWithinWorkPeriod(date, startTime, endTime, businessId) {
    const dateObj = (0, date_js_1.parseDate)(date);
    const dayOfWeek = (0, date_fns_1.getDay)(dateObj);
    // Get work periods for this day
    const workPeriods = await prisma_js_1.prisma.workPeriod.findMany({
        where: { businessId, dayOfWeek, isActive: true },
    });
    // If no work periods, fall back to legacy check
    if (workPeriods.length === 0) {
        const settings = await prisma_js_1.prisma.settings.findFirst({
            where: { businessId },
        });
        const workStart = settings?.workStart || '09:00';
        const workEnd = settings?.workEnd || '18:00';
        const lunchStart = settings?.lunchStart || '13:00';
        const lunchEnd = settings?.lunchEnd || '14:00';
        // Check if within work hours and not during lunch
        const withinWorkHours = startTime >= workStart && endTime <= workEnd;
        const duringLunch = (0, date_js_1.doTimesOverlap)(startTime, endTime, lunchStart, lunchEnd);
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
async function isSlotAvailable(date, startTime, duration, businessId) {
    const endTime = (0, date_js_1.addMinutesToTime)(startTime, duration);
    const dateObj = (0, date_js_1.parseDate)(date);
    // Check if slot is within a work period
    const withinWorkPeriod = await isWithinWorkPeriod(date, startTime, endTime, businessId);
    if (!withinWorkPeriod) {
        return false;
    }
    // Check existing appointments for this business
    const appointments = await prisma_js_1.prisma.appointment.findMany({
        where: {
            date: dateObj,
            businessId,
            status: { in: ['PENDING', 'CONFIRMED'] },
        },
    });
    const hasConflict = appointments.some((apt) => (0, date_js_1.doTimesOverlap)(startTime, endTime, apt.startTime, apt.endTime));
    if (hasConflict) {
        return false;
    }
    // Check blocked slots for this business
    const blockedSlots = await prisma_js_1.prisma.blockedSlot.findMany({
        where: {
            date: dateObj,
            businessId,
        },
    });
    const isBlocked = blockedSlots.some((blocked) => (0, date_js_1.doTimesOverlap)(startTime, endTime, blocked.startTime, blocked.endTime));
    return !isBlocked;
}
// Check slot availability excluding a specific appointment (for rescheduling/approval)
async function isSlotAvailableExcluding(date, startTime, duration, excludeAppointmentId, businessId) {
    const endTime = (0, date_js_1.addMinutesToTime)(startTime, duration);
    const dateObj = (0, date_js_1.parseDate)(date);
    // Check if slot is within a work period
    const withinWorkPeriod = await isWithinWorkPeriod(date, startTime, endTime, businessId);
    if (!withinWorkPeriod) {
        return false;
    }
    // Check existing appointments for this business, excluding the specified one
    const appointments = await prisma_js_1.prisma.appointment.findMany({
        where: {
            date: dateObj,
            businessId,
            status: { in: ['PENDING', 'CONFIRMED'] },
            id: { not: excludeAppointmentId },
        },
    });
    const hasConflict = appointments.some((apt) => (0, date_js_1.doTimesOverlap)(startTime, endTime, apt.startTime, apt.endTime));
    if (hasConflict) {
        return false;
    }
    // Check blocked slots for this business
    const blockedSlots = await prisma_js_1.prisma.blockedSlot.findMany({
        where: {
            date: dateObj,
            businessId,
        },
    });
    const isBlocked = blockedSlots.some((blocked) => (0, date_js_1.doTimesOverlap)(startTime, endTime, blocked.startTime, blocked.endTime));
    return !isBlocked;
}
//# sourceMappingURL=slot.service.js.map