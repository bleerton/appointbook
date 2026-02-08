"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWorkPeriods = getWorkPeriods;
exports.getWorkPeriodsByDay = getWorkPeriodsByDay;
exports.createWorkPeriod = createWorkPeriod;
exports.updateWorkPeriod = updateWorkPeriod;
exports.deleteWorkPeriod = deleteWorkPeriod;
exports.setDaySchedule = setDaySchedule;
exports.setWeekSchedule = setWeekSchedule;
exports.initializeDefaultSchedule = initializeDefaultSchedule;
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const prisma_js_1 = require("../lib/prisma.js");
// Validate time format HH:mm
function isValidTime(time) {
    return /^\d{2}:\d{2}$/.test(time);
}
// Validate that end time is after start time
function isValidRange(startTime, endTime) {
    return startTime < endTime;
}
// Check if two time ranges overlap
function doPeriodsOverlap(a, b) {
    return a.startTime < b.endTime && b.startTime < a.endTime;
}
// Validate periods don't overlap with each other
function validateNoOverlaps(periods) {
    for (let i = 0; i < periods.length; i++) {
        for (let j = i + 1; j < periods.length; j++) {
            if (doPeriodsOverlap(periods[i], periods[j])) {
                throw (0, errorHandler_js_1.badRequest)(`Time periods overlap: ${periods[i].startTime}-${periods[i].endTime} and ${periods[j].startTime}-${periods[j].endTime}`);
            }
        }
    }
}
async function getWorkPeriods(businessId) {
    return prisma_js_1.prisma.workPeriod.findMany({
        where: { businessId },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
}
async function getWorkPeriodsByDay(businessId, dayOfWeek) {
    return prisma_js_1.prisma.workPeriod.findMany({
        where: { businessId, dayOfWeek, isActive: true },
        orderBy: { startTime: 'asc' },
    });
}
async function createWorkPeriod(input, businessId) {
    if (!isValidTime(input.startTime) || !isValidTime(input.endTime)) {
        throw (0, errorHandler_js_1.badRequest)('Invalid time format. Use HH:mm');
    }
    if (!isValidRange(input.startTime, input.endTime)) {
        throw (0, errorHandler_js_1.badRequest)('End time must be after start time');
    }
    if (input.dayOfWeek < 0 || input.dayOfWeek > 6) {
        throw (0, errorHandler_js_1.badRequest)('Day of week must be between 0 (Sunday) and 6 (Saturday)');
    }
    // Check for overlaps with existing periods on the same day
    const existingPeriods = await getWorkPeriodsByDay(businessId, input.dayOfWeek);
    const newPeriod = { startTime: input.startTime, endTime: input.endTime };
    for (const existing of existingPeriods) {
        if (doPeriodsOverlap(newPeriod, existing)) {
            throw (0, errorHandler_js_1.badRequest)(`New period overlaps with existing period: ${existing.startTime}-${existing.endTime}`);
        }
    }
    return prisma_js_1.prisma.workPeriod.create({
        data: {
            dayOfWeek: input.dayOfWeek,
            startTime: input.startTime,
            endTime: input.endTime,
            isActive: input.isActive ?? true,
            businessId,
        },
    });
}
async function updateWorkPeriod(id, input, businessId) {
    const existing = await prisma_js_1.prisma.workPeriod.findFirst({
        where: { id, businessId },
    });
    if (!existing) {
        throw (0, errorHandler_js_1.badRequest)('Work period not found');
    }
    const startTime = input.startTime ?? existing.startTime;
    const endTime = input.endTime ?? existing.endTime;
    if (input.startTime && !isValidTime(input.startTime)) {
        throw (0, errorHandler_js_1.badRequest)('Invalid start time format. Use HH:mm');
    }
    if (input.endTime && !isValidTime(input.endTime)) {
        throw (0, errorHandler_js_1.badRequest)('Invalid end time format. Use HH:mm');
    }
    if (!isValidRange(startTime, endTime)) {
        throw (0, errorHandler_js_1.badRequest)('End time must be after start time');
    }
    // Check for overlaps if time is being changed
    if (input.startTime || input.endTime) {
        const dayOfWeek = input.dayOfWeek ?? existing.dayOfWeek;
        const otherPeriods = await prisma_js_1.prisma.workPeriod.findMany({
            where: {
                businessId,
                dayOfWeek,
                isActive: true,
                id: { not: id },
            },
        });
        const updatedPeriod = { startTime, endTime };
        for (const other of otherPeriods) {
            if (doPeriodsOverlap(updatedPeriod, other)) {
                throw (0, errorHandler_js_1.badRequest)(`Updated period would overlap with: ${other.startTime}-${other.endTime}`);
            }
        }
    }
    return prisma_js_1.prisma.workPeriod.update({
        where: { id },
        data: {
            ...(input.dayOfWeek !== undefined && { dayOfWeek: input.dayOfWeek }),
            ...(input.startTime && { startTime: input.startTime }),
            ...(input.endTime && { endTime: input.endTime }),
            ...(input.isActive !== undefined && { isActive: input.isActive }),
        },
    });
}
async function deleteWorkPeriod(id, businessId) {
    const existing = await prisma_js_1.prisma.workPeriod.findFirst({
        where: { id, businessId },
    });
    if (!existing) {
        throw (0, errorHandler_js_1.badRequest)('Work period not found');
    }
    await prisma_js_1.prisma.workPeriod.delete({ where: { id } });
}
// Set the entire schedule for a specific day (replaces existing periods)
async function setDaySchedule(dayOfWeek, periods, businessId) {
    if (dayOfWeek < 0 || dayOfWeek > 6) {
        throw (0, errorHandler_js_1.badRequest)('Day of week must be between 0 (Sunday) and 6 (Saturday)');
    }
    // Validate all periods
    for (const period of periods) {
        if (!isValidTime(period.startTime) || !isValidTime(period.endTime)) {
            throw (0, errorHandler_js_1.badRequest)('Invalid time format. Use HH:mm');
        }
        if (!isValidRange(period.startTime, period.endTime)) {
            throw (0, errorHandler_js_1.badRequest)(`End time must be after start time: ${period.startTime}-${period.endTime}`);
        }
    }
    // Check for overlaps between new periods
    validateNoOverlaps(periods);
    // Delete existing periods for this day and create new ones
    await prisma_js_1.prisma.workPeriod.deleteMany({
        where: { businessId, dayOfWeek },
    });
    if (periods.length === 0) {
        return [];
    }
    await prisma_js_1.prisma.workPeriod.createMany({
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
async function setWeekSchedule(schedule, businessId) {
    // Validate all days and periods
    for (const [dayStr, periods] of Object.entries(schedule)) {
        const dayOfWeek = parseInt(dayStr, 10);
        if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
            throw (0, errorHandler_js_1.badRequest)(`Invalid day of week: ${dayStr}`);
        }
        for (const period of periods) {
            if (!isValidTime(period.startTime) || !isValidTime(period.endTime)) {
                throw (0, errorHandler_js_1.badRequest)(`Invalid time format for day ${dayOfWeek}. Use HH:mm`);
            }
            if (!isValidRange(period.startTime, period.endTime)) {
                throw (0, errorHandler_js_1.badRequest)(`End time must be after start time for day ${dayOfWeek}: ${period.startTime}-${period.endTime}`);
            }
        }
        validateNoOverlaps(periods);
    }
    // Delete all existing periods and create new ones
    await prisma_js_1.prisma.workPeriod.deleteMany({
        where: { businessId },
    });
    const allPeriods = [];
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
        await prisma_js_1.prisma.workPeriod.createMany({ data: allPeriods });
    }
    return getWorkPeriods(businessId);
}
// Initialize default schedule for a new business (Mon-Fri 9-12, 14-18)
async function initializeDefaultSchedule(businessId) {
    const defaultSchedule = {
        '1': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Monday
        '2': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Tuesday
        '3': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Wednesday
        '4': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Thursday
        '5': [{ startTime: '09:00', endTime: '12:00' }, { startTime: '14:00', endTime: '18:00' }], // Friday
        // Saturday and Sunday are closed by default (no periods)
    };
    return setWeekSchedule(defaultSchedule, businessId);
}
//# sourceMappingURL=workPeriod.service.js.map