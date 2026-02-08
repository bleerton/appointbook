import { apiClient } from './client';
import type { Appointment, DaySlots, DashboardStats, PaginatedResponse } from '@/types';

export async function getAppointments(filters?: {
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  clientId?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<Appointment>> {
  const params = new URLSearchParams();
  if (filters?.date) params.append('date', filters.date);
  if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters?.dateTo) params.append('dateTo', filters.dateTo);
  if (filters?.status) params.append('status', filters.status);
  if (filters?.clientId) params.append('clientId', filters.clientId);
  if (filters?.search) params.append('search', filters.search);
  if (filters?.page) params.append('page', filters.page.toString());
  if (filters?.limit) params.append('limit', filters.limit.toString());

  const { data } = await apiClient.get<PaginatedResponse<Appointment>>(
    `/appointments?${params.toString()}`
  );
  return data;
}

export async function getAppointmentById(id: string): Promise<Appointment> {
  const { data } = await apiClient.get<Appointment>(`/appointments/${id}`);
  return data;
}

export async function createAppointment(input: {
  clientId: string;
  serviceId: string;
  date: string;
  startTime: string;
  notes?: string;
}): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>('/appointments', input);
  return data;
}

export async function updateAppointment(
  id: string,
  input: Partial<{
    clientId: string;
    serviceId: string;
    date: string;
    startTime: string;
    status: string;
    notes: string;
  }>
): Promise<Appointment> {
  const { data } = await apiClient.put<Appointment>(`/appointments/${id}`, input);
  return data;
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  const { data } = await apiClient.delete<Appointment>(`/appointments/${id}`);
  return data;
}

export async function getAvailableSlots(
  date: string,
  serviceId?: string,
  days?: number
): Promise<DaySlots[]> {
  const params = new URLSearchParams({ date });
  if (serviceId) params.append('serviceId', serviceId);
  if (days) params.append('days', days.toString());

  const { data } = await apiClient.get<DaySlots[]>(`/slots?${params.toString()}`);
  return data;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await apiClient.get<DashboardStats>('/dashboard/stats');
  return data;
}

export async function getTodaySchedule(): Promise<Appointment[]> {
  const { data } = await apiClient.get<Appointment[]>('/dashboard/today');
  return data;
}

export async function getRecentActivity(): Promise<Appointment[]> {
  const { data } = await apiClient.get<Appointment[]>('/dashboard/recent');
  return data;
}

// Pending appointments for approval
export async function getPendingAppointments(): Promise<Appointment[]> {
  const { data } = await apiClient.get<Appointment[]>('/appointments/pending');
  return data;
}

// Approve an appointment with optional custom duration
export async function approveAppointment(
  id: string,
  customDuration?: number
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(
    `/appointments/${id}/approve`,
    { customDuration }
  );
  return data;
}

// Reject an appointment
export async function rejectAppointment(
  id: string,
  reason?: string
): Promise<Appointment> {
  const { data } = await apiClient.post<Appointment>(
    `/appointments/${id}/reject`,
    { reason }
  );
  return data;
}
