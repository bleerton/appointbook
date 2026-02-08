"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuditLog = createAuditLog;
exports.extractRequestInfo = extractRequestInfo;
exports.logAuthEvent = logAuthEvent;
exports.logAppointmentEvent = logAppointmentEvent;
exports.getAuditLogsByUser = getAuditLogsByUser;
exports.getAuditLogsByOwner = getAuditLogsByOwner;
exports.getRecentAuditLogs = getRecentAuditLogs;
const prisma_js_1 = require("../lib/prisma.js");
/**
 * Create an audit log entry
 */
async function createAuditLog(input) {
    return prisma_js_1.prisma.auditLog.create({
        data: {
            userId: input.userId,
            ownerId: input.ownerId,
            action: input.action,
            resource: input.resource,
            metadata: input.metadata,
            ipAddress: input.ipAddress,
            userAgent: input.userAgent,
        },
    });
}
/**
 * Extract IP address and user agent from request
 */
function extractRequestInfo(req) {
    const ipAddress = req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.socket.remoteAddress ||
        req.ip ||
        'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';
    return { ipAddress, userAgent };
}
/**
 * Log authentication event
 */
async function logAuthEvent(req, action, userId, ownerId, metadata) {
    const { ipAddress, userAgent } = extractRequestInfo(req);
    return createAuditLog({
        userId,
        ownerId,
        action,
        resource: 'User',
        metadata,
        ipAddress,
        userAgent,
    });
}
/**
 * Log appointment event
 */
async function logAppointmentEvent(req, action, userId, appointmentId, metadata) {
    const { ipAddress, userAgent } = extractRequestInfo(req);
    return createAuditLog({
        userId,
        action,
        resource: 'Appointment',
        metadata: {
            appointmentId,
            ...metadata,
        },
        ipAddress,
        userAgent,
    });
}
/**
 * Get audit logs for user
 */
async function getAuditLogsByUser(userId) {
    return prisma_js_1.prisma.auditLog.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 100,
    });
}
/**
 * Get audit logs for owner
 */
async function getAuditLogsByOwner(ownerId) {
    return prisma_js_1.prisma.auditLog.findMany({
        where: { ownerId },
        orderBy: { createdAt: 'desc' },
        take: 100,
    });
}
/**
 * Get recent audit logs
 */
async function getRecentAuditLogs(limit = 100) {
    return prisma_js_1.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
    });
}
//# sourceMappingURL=audit.service.js.map