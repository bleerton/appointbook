"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = getStats;
exports.getTodaySchedule = getTodaySchedule;
exports.getRecentActivity = getRecentActivity;
const prisma_js_1 = require("../lib/prisma.js");
const date_fns_1 = require("date-fns");
const tenant_middleware_js_1 = require("../middleware/tenant.middleware.js");
async function getStats(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const today = new Date();
        const weekStart = (0, date_fns_1.startOfWeek)(today, { weekStartsOn: 1 });
        const weekEnd = (0, date_fns_1.endOfWeek)(today, { weekStartsOn: 1 });
        const [todayAppointments, weekAppointments, totalClients, completedThisMonth] = await Promise.all([
            prisma_js_1.prisma.appointment.count({
                where: {
                    businessId,
                    date: {
                        gte: (0, date_fns_1.startOfDay)(today),
                        lte: (0, date_fns_1.endOfDay)(today),
                    },
                    status: { in: ['PENDING', 'CONFIRMED'] },
                },
            }),
            prisma_js_1.prisma.appointment.count({
                where: {
                    businessId,
                    date: {
                        gte: weekStart,
                        lte: weekEnd,
                    },
                    status: { in: ['PENDING', 'CONFIRMED', 'COMPLETED'] },
                },
            }),
            prisma_js_1.prisma.client.count({
                where: { businessId },
            }),
            prisma_js_1.prisma.appointment.findMany({
                where: {
                    businessId,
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
        const revenue = completedThisMonth.reduce((sum, apt) => sum + apt.service.price, 0);
        res.json({
            todayAppointments,
            weekAppointments,
            totalClients,
            revenue,
        });
    }
    catch (error) {
        next(error);
    }
}
async function getTodaySchedule(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const today = new Date();
        const appointments = await prisma_js_1.prisma.appointment.findMany({
            where: {
                businessId,
                date: {
                    gte: (0, date_fns_1.startOfDay)(today),
                    lte: (0, date_fns_1.endOfDay)(today),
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
    }
    catch (error) {
        next(error);
    }
}
async function getRecentActivity(req, res, next) {
    try {
        const businessId = (0, tenant_middleware_js_1.getBusinessId)(req);
        const sevenDaysAgo = (0, date_fns_1.subDays)(new Date(), 7);
        const appointments = await prisma_js_1.prisma.appointment.findMany({
            where: {
                businessId,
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
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=dashboard.controller.js.map