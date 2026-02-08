import { Request } from 'express';
export interface AuthPayload {
    userId: string;
    email: string;
    role: 'OWNER' | 'ADMIN' | 'STAFF';
    businessId?: string;
    isOwner: boolean;
}
export interface AuthRequest extends Request {
    user?: AuthPayload;
}
export interface TimeSlot {
    time: string;
    available: boolean;
}
export interface DaySlots {
    date: string;
    slots: TimeSlot[];
}
export interface AppointmentInput {
    clientId: string;
    serviceId: string;
    date: string;
    startTime: string;
    notes?: string;
}
export interface BookingInput {
    phone: string;
    name: string;
    email?: string;
    serviceId: string;
    date: string;
    startTime: string;
    notes?: string;
}
export interface DashboardStats {
    todayAppointments: number;
    weekAppointments: number;
    totalClients: number;
    revenue: number;
}
export interface ApiError extends Error {
    statusCode: number;
}
export interface BusinessInput {
    name: string;
    slug: string;
    email: string;
    phone?: string;
    address?: string;
    logo?: string;
}
export interface PlatformStats {
    totalBusinesses: number;
    activeBusinesses: number;
    totalUsers: number;
    totalAppointments: number;
}
//# sourceMappingURL=index.d.ts.map