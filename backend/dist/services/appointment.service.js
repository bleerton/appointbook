"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllAppointments = getAllAppointments;
exports.getAppointmentById = getAppointmentById;
exports.createAppointment = createAppointment;
exports.bookAppointment = bookAppointment;
exports.updateAppointment = updateAppointment;
exports.cancelAppointment = cancelAppointment;
exports.cancelClientAppointment = cancelClientAppointment;
exports.rescheduleClientAppointment = rescheduleClientAppointment;
exports.getClientAppointments = getClientAppointments;
exports.getPendingAppointments = getPendingAppointments;
exports.approveAppointment = approveAppointment;
exports.rejectAppointment = rejectAppointment;
const errorHandler_js_1 = require("../middleware/errorHandler.js");
const prisma_js_1 = require("../lib/prisma.js");
const slot_service_js_1 = require("./slot.service.js");
const client_service_js_1 = require("./client.service.js");
const date_js_1 = require("../utils/date.js");
async function getAllAppointments(businessId, filters) {
    const where = { businessId };
    if (filters?.date) {
        where.date = (0, date_js_1.parseDate)(filters.date);
    }
    if (filters?.status) {
        where.status = filters.status;
    }
    if (filters?.clientId) {
        where.clientId = filters.clientId;
    }
    return prisma_js_1.prisma.appointment.findMany({
        where,
        include: {
            client: true,
            service: true,
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
}
async function getAppointmentById(id, businessId) {
    const appointment = await prisma_js_1.prisma.appointment.findFirst({
        where: { id, businessId },
        include: {
            client: true,
            service: true,
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
        },
    });
    if (!appointment) {
        throw (0, errorHandler_js_1.notFound)('Appointment not found');
    }
    return appointment;
}
async function createAppointment(input, businessId, userId) {
    // Get service for duration
    const service = await prisma_js_1.prisma.service.findFirst({
        where: { id: input.serviceId, businessId },
    });
    if (!service) {
        throw (0, errorHandler_js_1.badRequest)('Service not found');
    }
    // Check slot availability
    const available = await (0, slot_service_js_1.isSlotAvailable)(input.date, input.startTime, service.duration, businessId);
    if (!available) {
        throw (0, errorHandler_js_1.badRequest)('Selected time slot is not available');
    }
    const endTime = (0, date_js_1.addMinutesToTime)(input.startTime, service.duration);
    return prisma_js_1.prisma.appointment.create({
        data: {
            date: (0, date_js_1.parseDate)(input.date),
            startTime: input.startTime,
            endTime,
            notes: input.notes,
            clientId: input.clientId,
            serviceId: input.serviceId,
            userId,
            businessId,
            status: 'CONFIRMED',
        },
        include: {
            client: true,
            service: true,
        },
    });
}
async function bookAppointment(input, businessId) {
    // Get or create client
    const client = await (0, client_service_js_1.getOrCreateClient)({
        phone: input.phone,
        name: input.name,
        email: input.email,
    }, businessId);
    // Get service
    const service = await prisma_js_1.prisma.service.findFirst({
        where: { id: input.serviceId, businessId },
    });
    if (!service) {
        throw (0, errorHandler_js_1.badRequest)('Service not found');
    }
    // Check availability
    const available = await (0, slot_service_js_1.isSlotAvailable)(input.date, input.startTime, service.duration, businessId);
    if (!available) {
        throw (0, errorHandler_js_1.badRequest)('Selected time slot is not available');
    }
    const endTime = (0, date_js_1.addMinutesToTime)(input.startTime, service.duration);
    return prisma_js_1.prisma.appointment.create({
        data: {
            date: (0, date_js_1.parseDate)(input.date),
            startTime: input.startTime,
            endTime,
            notes: input.notes,
            clientId: client.id,
            serviceId: input.serviceId,
            businessId,
            status: 'PENDING',
        },
        include: {
            client: true,
            service: true,
        },
    });
}
async function updateAppointment(id, input, businessId) {
    const appointment = await prisma_js_1.prisma.appointment.findFirst({
        where: { id, businessId },
        include: { service: true },
    });
    if (!appointment) {
        throw (0, errorHandler_js_1.notFound)('Appointment not found');
    }
    const updateData = {};
    // If rescheduling
    if (input.date || input.startTime) {
        const newDate = input.date || appointment.date.toISOString().split('T')[0];
        const newStartTime = input.startTime || appointment.startTime;
        const service = input.serviceId
            ? await prisma_js_1.prisma.service.findFirst({ where: { id: input.serviceId, businessId } })
            : appointment.service;
        if (!service) {
            throw (0, errorHandler_js_1.badRequest)('Service not found');
        }
        // Check availability (excluding current appointment)
        const available = await (0, slot_service_js_1.isSlotAvailableExcluding)(newDate, newStartTime, service.duration, id, businessId);
        if (!available) {
            throw (0, errorHandler_js_1.badRequest)('Selected time slot is not available');
        }
        updateData.date = (0, date_js_1.parseDate)(newDate);
        updateData.startTime = newStartTime;
        updateData.endTime = (0, date_js_1.addMinutesToTime)(newStartTime, service.duration);
    }
    if (input.serviceId)
        updateData.serviceId = input.serviceId;
    if (input.clientId)
        updateData.clientId = input.clientId;
    if (input.notes !== undefined)
        updateData.notes = input.notes;
    if (input.status)
        updateData.status = input.status;
    return prisma_js_1.prisma.appointment.update({
        where: { id },
        data: updateData,
        include: {
            client: true,
            service: true,
        },
    });
}
async function cancelAppointment(id, businessId) {
    const appointment = await prisma_js_1.prisma.appointment.findFirst({
        where: { id, businessId },
    });
    if (!appointment) {
        throw (0, errorHandler_js_1.notFound)('Appointment not found');
    }
    if (appointment.status === 'CANCELLED') {
        throw (0, errorHandler_js_1.badRequest)('Appointment is already cancelled');
    }
    return prisma_js_1.prisma.appointment.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: {
            client: true,
            service: true,
        },
    });
}
async function cancelClientAppointment(phone, appointmentId, businessId) {
    const appointment = await prisma_js_1.prisma.appointment.findFirst({
        where: { id: appointmentId, businessId },
        include: { client: true },
    });
    if (!appointment) {
        throw (0, errorHandler_js_1.notFound)('Appointment not found');
    }
    if (appointment.client.phone !== phone) {
        throw (0, errorHandler_js_1.badRequest)('This appointment does not belong to you');
    }
    if (appointment.status === 'CANCELLED') {
        throw (0, errorHandler_js_1.badRequest)('Appointment is already cancelled');
    }
    return prisma_js_1.prisma.appointment.update({
        where: { id: appointmentId },
        data: { status: 'CANCELLED' },
        include: {
            client: true,
            service: true,
        },
    });
}
async function rescheduleClientAppointment(phone, appointmentId, newDate, newStartTime, businessId) {
    const appointment = await prisma_js_1.prisma.appointment.findFirst({
        where: { id: appointmentId, businessId },
        include: { client: true, service: true },
    });
    if (!appointment) {
        throw (0, errorHandler_js_1.notFound)('Appointment not found');
    }
    if (appointment.client.phone !== phone) {
        throw (0, errorHandler_js_1.badRequest)('This appointment does not belong to you');
    }
    if (appointment.status === 'CANCELLED') {
        throw (0, errorHandler_js_1.badRequest)('Cannot reschedule a cancelled appointment');
    }
    // Check availability
    const available = await (0, slot_service_js_1.isSlotAvailableExcluding)(newDate, newStartTime, appointment.service.duration, appointmentId, businessId);
    if (!available) {
        throw (0, errorHandler_js_1.badRequest)('Selected time slot is not available');
    }
    const endTime = (0, date_js_1.addMinutesToTime)(newStartTime, appointment.service.duration);
    return prisma_js_1.prisma.appointment.update({
        where: { id: appointmentId },
        data: {
            date: (0, date_js_1.parseDate)(newDate),
            startTime: newStartTime,
            endTime,
        },
        include: {
            client: true,
            service: true,
        },
    });
}
async function getClientAppointments(phone, businessId) {
    const client = await prisma_js_1.prisma.client.findFirst({
        where: { phone, businessId },
    });
    if (!client) {
        return [];
    }
    return prisma_js_1.prisma.appointment.findMany({
        where: {
            clientId: client.id,
            businessId,
        },
        include: {
            service: true,
        },
        orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
    });
}
// Get pending appointments for approval
async function getPendingAppointments(businessId) {
    return prisma_js_1.prisma.appointment.findMany({
        where: {
            businessId,
            status: 'PENDING',
        },
        include: {
            client: true,
            service: true,
        },
        orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
}
// Approve an appointment with optional custom duration
async function approveAppointment(id, businessId, customDuration) {
    const appointment = await prisma_js_1.prisma.appointment.findFirst({
        where: { id, businessId },
        include: { service: true },
    });
    if (!appointment) {
        throw (0, errorHandler_js_1.notFound)('Appointment not found');
    }
    if (appointment.status !== 'PENDING') {
        throw (0, errorHandler_js_1.badRequest)('Only pending appointments can be approved');
    }
    // Use custom duration or service default
    const duration = customDuration || appointment.service.duration;
    const newEndTime = (0, date_js_1.addMinutesToTime)(appointment.startTime, duration);
    // If custom duration is specified, check for conflicts
    if (customDuration && customDuration !== appointment.service.duration) {
        const dateStr = appointment.date.toISOString().split('T')[0];
        const available = await (0, slot_service_js_1.isSlotAvailableExcluding)(dateStr, appointment.startTime, customDuration, id, businessId);
        if (!available) {
            throw (0, errorHandler_js_1.badRequest)('Custom duration would cause a scheduling conflict');
        }
    }
    return prisma_js_1.prisma.appointment.update({
        where: { id },
        data: {
            status: 'CONFIRMED',
            actualDuration: customDuration || null,
            endTime: newEndTime,
        },
        include: {
            client: true,
            service: true,
        },
    });
}
// Reject an appointment
async function rejectAppointment(id, businessId, reason) {
    const appointment = await prisma_js_1.prisma.appointment.findFirst({
        where: { id, businessId },
    });
    if (!appointment) {
        throw (0, errorHandler_js_1.notFound)('Appointment not found');
    }
    if (appointment.status !== 'PENDING') {
        throw (0, errorHandler_js_1.badRequest)('Only pending appointments can be rejected');
    }
    return prisma_js_1.prisma.appointment.update({
        where: { id },
        data: {
            status: 'CANCELLED',
            rejectedAt: new Date(),
            rejectionReason: reason || null,
        },
        include: {
            client: true,
            service: true,
        },
    });
}
//# sourceMappingURL=appointment.service.js.map