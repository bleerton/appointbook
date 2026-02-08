import { badRequest, notFound } from '../middleware/errorHandler.js';
import { prisma } from '../lib/prisma.js';
import { AppointmentStatus } from '@prisma/client';
import { isSlotAvailable, isSlotAvailableExcluding } from './slot.service.js';
import { getOrCreateClient } from './client.service.js';
import { addMinutesToTime, parseDate } from '../utils/date.js';
import { AppointmentInput, BookingInput } from '../types/index.js';


export async function getAllAppointments(
  businessId: string,
  filters?: {
    date?: string;
    status?: AppointmentStatus;
    clientId?: string;
    assignedDoctorId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }
) {
  const where: any = { businessId };

  if (filters?.date) {
    where.date = parseDate(filters.date);
  }

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.clientId) {
    where.clientId = filters.clientId;
  }

  if (filters?.assignedDoctorId) {
    where.assignedDoctorId = filters.assignedDoctorId;
  }

  if (filters?.search) {
    where.client = {
      name: { contains: filters.search, mode: 'insensitive' },
    };
  }

  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    prisma.appointment.findMany({
      where,
      include: {
        client: true,
        service: true,
        assignedDoctor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        createdByStaff: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      skip,
      take: limit,
    }),
    prisma.appointment.count({ where }),
  ]);

  return { data, total };
}

export async function getAppointmentById(id: string, businessId: string) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, businessId },
    include: {
      client: true,
      service: true,
      assignedDoctor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      createdByStaff: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!appointment) {
    throw notFound('Appointment not found');
  }

  return appointment;
}

export async function createAppointment(
  input: AppointmentInput,
  businessId: string,
  userId?: string
) {
  // Get service for duration
  const service = await prisma.service.findFirst({
    where: { id: input.serviceId, businessId },
  });

  if (!service) {
    throw badRequest('Service not found');
  }

  // Check slot availability
  console.log(`[CREATE-APPT] input: date=${input.date} startTime=${input.startTime} serviceId=${input.serviceId} duration=${service.duration}`);
  const available = await isSlotAvailable(
    input.date,
    input.startTime,
    service.duration,
    businessId
  );
  console.log(`[CREATE-APPT] isSlotAvailable=${available}`);

  if (!available) {
    throw badRequest('Selected time slot is not available');
  }

  const endTime = addMinutesToTime(input.startTime, service.duration);

  return prisma.appointment.create({
    data: {
      date: parseDate(input.date),
      startTime: input.startTime,
      endTime,
      notes: input.notes,
      clientId: input.clientId,
      serviceId: input.serviceId,
      createdByStaffId: userId,
      businessId,
      status: 'CONFIRMED',
    },
    include: {
      client: true,
      service: true,
    },
  });
}

export async function bookAppointment(input: BookingInput, businessId: string) {
  // Get or create client
  const client = await getOrCreateClient(
    {
      phone: input.phone,
      name: input.name,
      email: input.email,
    },
    businessId
  );

  // Get service
  const service = await prisma.service.findFirst({
    where: { id: input.serviceId, businessId },
  });

  if (!service) {
    throw badRequest('Service not found');
  }

  // Check availability
  const available = await isSlotAvailable(
    input.date,
    input.startTime,
    service.duration,
    businessId
  );

  if (!available) {
    throw badRequest('Selected time slot is not available');
  }

  const endTime = addMinutesToTime(input.startTime, service.duration);

  return prisma.appointment.create({
    data: {
      date: parseDate(input.date),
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

export async function updateAppointment(
  id: string,
  input: Partial<AppointmentInput> & { status?: AppointmentStatus },
  businessId: string
) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, businessId },
    include: { service: true },
  });

  if (!appointment) {
    throw notFound('Appointment not found');
  }

  const updateData: any = {};

  // If rescheduling
  if (input.date || input.startTime) {
    const newDate = input.date || appointment.date.toISOString().split('T')[0];
    const newStartTime = input.startTime || appointment.startTime;

    const service = input.serviceId
      ? await prisma.service.findFirst({ where: { id: input.serviceId, businessId } })
      : appointment.service;

    if (!service) {
      throw badRequest('Service not found');
    }

    // Check availability (excluding current appointment)
    const available = await isSlotAvailableExcluding(
      newDate,
      newStartTime,
      service.duration,
      id,
      businessId
    );

    if (!available) {
      throw badRequest('Selected time slot is not available');
    }

    updateData.date = parseDate(newDate);
    updateData.startTime = newStartTime;
    updateData.endTime = addMinutesToTime(newStartTime, service.duration);
  }

  if (input.serviceId) updateData.serviceId = input.serviceId;
  if (input.clientId) updateData.clientId = input.clientId;
  if (input.notes !== undefined) updateData.notes = input.notes;
  if (input.status) updateData.status = input.status;

  return prisma.appointment.update({
    where: { id },
    data: updateData,
    include: {
      client: true,
      service: true,
    },
  });
}

export async function cancelAppointment(id: string, businessId: string) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, businessId },
  });

  if (!appointment) {
    throw notFound('Appointment not found');
  }

  if (appointment.status === 'CANCELLED') {
    throw badRequest('Appointment is already cancelled');
  }

  return prisma.appointment.update({
    where: { id },
    data: { status: 'CANCELLED' },
    include: {
      client: true,
      service: true,
    },
  });
}

export async function cancelClientAppointment(
  phone: string,
  appointmentId: string,
  businessId: string
) {
  const appointment = await prisma.appointment.findFirst({
    where: { id: appointmentId, businessId },
    include: { client: true },
  });

  if (!appointment) {
    throw notFound('Appointment not found');
  }

  if (appointment.client.phone !== phone) {
    throw badRequest('This appointment does not belong to you');
  }

  if (appointment.status === 'CANCELLED') {
    throw badRequest('Appointment is already cancelled');
  }

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: 'CANCELLED' },
    include: {
      client: true,
      service: true,
    },
  });
}

export async function rescheduleClientAppointment(
  phone: string,
  appointmentId: string,
  newDate: string,
  newStartTime: string,
  businessId: string
) {
  const appointment = await prisma.appointment.findFirst({
    where: { id: appointmentId, businessId },
    include: { client: true, service: true },
  });

  if (!appointment) {
    throw notFound('Appointment not found');
  }

  if (appointment.client.phone !== phone) {
    throw badRequest('This appointment does not belong to you');
  }

  if (appointment.status === 'CANCELLED') {
    throw badRequest('Cannot reschedule a cancelled appointment');
  }

  // Check availability
  const available = await isSlotAvailableExcluding(
    newDate,
    newStartTime,
    appointment.service.duration,
    appointmentId,
    businessId
  );

  if (!available) {
    throw badRequest('Selected time slot is not available');
  }

  const endTime = addMinutesToTime(newStartTime, appointment.service.duration);

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      date: parseDate(newDate),
      startTime: newStartTime,
      endTime,
    },
    include: {
      client: true,
      service: true,
    },
  });
}

export async function getClientAppointments(phone: string, businessId: string) {
  const client = await prisma.client.findFirst({
    where: { phone, businessId },
  });

  if (!client) {
    return [];
  }

  return prisma.appointment.findMany({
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
export async function getPendingAppointments(businessId: string) {
  return prisma.appointment.findMany({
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
export async function approveAppointment(
  id: string,
  businessId: string,
  customDuration?: number
) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, businessId },
    include: { service: true },
  });

  if (!appointment) {
    throw notFound('Appointment not found');
  }

  if (appointment.status !== 'PENDING') {
    throw badRequest('Only pending appointments can be approved');
  }

  // Use custom duration or service default
  const duration = customDuration || appointment.service.duration;
  const newEndTime = addMinutesToTime(appointment.startTime, duration);

  // If custom duration is specified, check for conflicts
  if (customDuration && customDuration !== appointment.service.duration) {
    const dateStr = appointment.date.toISOString().split('T')[0];
    const available = await isSlotAvailableExcluding(
      dateStr,
      appointment.startTime,
      customDuration,
      id,
      businessId
    );

    if (!available) {
      throw badRequest('Custom duration would cause a scheduling conflict');
    }
  }

  return prisma.appointment.update({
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
export async function rejectAppointment(
  id: string,
  businessId: string,
  reason?: string
) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, businessId },
  });

  if (!appointment) {
    throw notFound('Appointment not found');
  }

  if (appointment.status !== 'PENDING') {
    throw badRequest('Only pending appointments can be rejected');
  }

  return prisma.appointment.update({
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
