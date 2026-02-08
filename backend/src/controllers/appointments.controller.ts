import { Response, NextFunction } from 'express';
import * as appointmentService from '../services/appointment.service.js';
import { AuthRequest } from '../types/index.js';
import { getBusinessId } from '../middleware/tenant.middleware.js';
import { parsePaginationParams, buildPaginatedResponse } from '../utils/pagination.js';

export async function getAll(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const { date, status, clientId, search } = req.query;
    const paginationParams = parsePaginationParams(req.query as any);

    // PROFESSIONAL users can only see their own appointments
    const assignedDoctorId = req.user?.role === 'PROFESSIONAL' ? req.user.userId : undefined;

    const { data, total } = await appointmentService.getAllAppointments(
      businessId,
      {
        date: date as string,
        status: status as any,
        clientId: clientId as string,
        assignedDoctorId,
        search: search as string,
        page: paginationParams.page,
        limit: paginationParams.limit,
      }
    );
    res.json(buildPaginatedResponse(data, total, paginationParams));
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const appointment = await appointmentService.getAppointmentById(
      req.params.id,
      businessId
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}

export async function create(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const appointment = await appointmentService.createAppointment(
      req.body,
      businessId,
      req.user?.userId
    );
    res.status(201).json(appointment);
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const appointment = await appointmentService.updateAppointment(
      req.params.id,
      req.body,
      businessId
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}

export async function cancel(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const appointment = await appointmentService.cancelAppointment(
      req.params.id,
      businessId
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}

// Client-facing endpoints (for WhatsApp) - businessId comes from request body or query
export async function book(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = req.body.businessId || req.query.businessId;
    if (!businessId) {
      res.status(400).json({ error: 'Business ID is required' });
      return;
    }
    const appointment = await appointmentService.bookAppointment(req.body, businessId);
    res.status(201).json(appointment);
  } catch (error) {
    next(error);
  }
}

export async function getClientAppointments(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = req.query.businessId as string;
    if (!businessId) {
      res.status(400).json({ error: 'Business ID is required' });
      return;
    }
    const appointments = await appointmentService.getClientAppointments(
      req.params.phone,
      businessId
    );
    res.json(appointments);
  } catch (error) {
    next(error);
  }
}

export async function cancelByClient(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { phone, appointmentId, businessId } = req.body;
    if (!businessId) {
      res.status(400).json({ error: 'Business ID is required' });
      return;
    }
    const appointment = await appointmentService.cancelClientAppointment(
      phone,
      appointmentId,
      businessId
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}

export async function rescheduleByClient(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { phone, appointmentId, date, startTime, businessId } = req.body;
    if (!businessId) {
      res.status(400).json({ error: 'Business ID is required' });
      return;
    }
    const appointment = await appointmentService.rescheduleClientAppointment(
      phone,
      appointmentId,
      date,
      startTime,
      businessId
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}

// Get pending appointments for approval
export async function getPending(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const appointments = await appointmentService.getPendingAppointments(businessId);
    res.json(appointments);
  } catch (error) {
    next(error);
  }
}

// Approve an appointment
export async function approve(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const { customDuration } = req.body;
    const appointment = await appointmentService.approveAppointment(
      req.params.id,
      businessId,
      customDuration
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}

// Reject an appointment
export async function reject(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const businessId = getBusinessId(req);
    const { reason } = req.body;
    const appointment = await appointmentService.rejectAppointment(
      req.params.id,
      businessId,
      reason
    );
    res.json(appointment);
  } catch (error) {
    next(error);
  }
}
