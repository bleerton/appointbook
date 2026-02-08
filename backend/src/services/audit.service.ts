import { Request } from 'express';
import { prisma } from '../lib/prisma.js';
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
export async function createAuditLog(
  input: CreateAuditLogInput
): Promise<AuditLog> {
  return prisma.auditLog.create({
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
export function extractRequestInfo(req: Request) {
  const ipAddress =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() ||
    req.socket.remoteAddress ||
    req.ip ||
    'unknown';

  const userAgent = (req.headers['user-agent'] as string) || 'unknown';

  return { ipAddress, userAgent };
}

/**
 * Log authentication event
 */
export async function logAuthEvent(
  req: Request,
  action: 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'REGISTER' | 'LOGOUT',
  userId?: string,
  ownerId?: string,
  metadata?: Record<string, any>
) {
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
export async function logAppointmentEvent(
  req: Request,
  action:
    | 'CREATE_APPOINTMENT'
    | 'UPDATE_APPOINTMENT'
    | 'CANCEL_APPOINTMENT'
    | 'APPROVE_APPOINTMENT'
    | 'REJECT_APPOINTMENT',
  userId: string,
  appointmentId: string,
  metadata?: Record<string, any>
) {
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
export async function getAuditLogsByUser(userId: string) {
  return prisma.auditLog.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

/**
 * Get audit logs for owner
 */
export async function getAuditLogsByOwner(ownerId: string) {
  return prisma.auditLog.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}

/**
 * Get recent audit logs
 */
export async function getRecentAuditLogs(limit: number = 100) {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}
