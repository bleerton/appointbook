import { Request } from 'express';
import type { AuditLog } from '@prisma/client';
export interface CreateAuditLogInput {
    userId?: string;
    ownerId?: string;
    action: string;
    resource: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
}
/**
 * Create an audit log entry
 */
export declare function createAuditLog(input: CreateAuditLogInput): Promise<AuditLog>;
/**
 * Extract IP address and user agent from request
 */
export declare function extractRequestInfo(req: Request): {
    ipAddress: string;
    userAgent: string;
};
/**
 * Log authentication event
 */
export declare function logAuthEvent(req: Request, action: 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'REGISTER' | 'LOGOUT', userId?: string, ownerId?: string, metadata?: Record<string, any>): Promise<{
    id: string;
    createdAt: Date;
    userId: string | null;
    ownerId: string | null;
    action: string;
    resource: string;
    metadata: import("@prisma/client/runtime/library").JsonValue | null;
    ipAddress: string | null;
    userAgent: string | null;
}>;
/**
 * Log appointment event
 */
export declare function logAppointmentEvent(req: Request, action: 'CREATE_APPOINTMENT' | 'UPDATE_APPOINTMENT' | 'CANCEL_APPOINTMENT' | 'APPROVE_APPOINTMENT' | 'REJECT_APPOINTMENT', userId: string, appointmentId: string, metadata?: Record<string, any>): Promise<{
    id: string;
    createdAt: Date;
    userId: string | null;
    ownerId: string | null;
    action: string;
    resource: string;
    metadata: import("@prisma/client/runtime/library").JsonValue | null;
    ipAddress: string | null;
    userAgent: string | null;
}>;
/**
 * Get audit logs for user
 */
export declare function getAuditLogsByUser(userId: string): Promise<{
    id: string;
    createdAt: Date;
    userId: string | null;
    ownerId: string | null;
    action: string;
    resource: string;
    metadata: import("@prisma/client/runtime/library").JsonValue | null;
    ipAddress: string | null;
    userAgent: string | null;
}[]>;
/**
 * Get audit logs for owner
 */
export declare function getAuditLogsByOwner(ownerId: string): Promise<{
    id: string;
    createdAt: Date;
    userId: string | null;
    ownerId: string | null;
    action: string;
    resource: string;
    metadata: import("@prisma/client/runtime/library").JsonValue | null;
    ipAddress: string | null;
    userAgent: string | null;
}[]>;
/**
 * Get recent audit logs
 */
export declare function getRecentAuditLogs(limit?: number): Promise<{
    id: string;
    createdAt: Date;
    userId: string | null;
    ownerId: string | null;
    action: string;
    resource: string;
    metadata: import("@prisma/client/runtime/library").JsonValue | null;
    ipAddress: string | null;
    userAgent: string | null;
}[]>;
//# sourceMappingURL=audit.service.d.ts.map