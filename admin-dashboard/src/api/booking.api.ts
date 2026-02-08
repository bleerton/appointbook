import { publicClient } from './publicClient';
import type {
  PublicBusiness,
  Service,
  DaySlots,
  Appointment,
  BookingInput,
} from '@/types';

export async function getBusinessBySlug(slug: string): Promise<PublicBusiness> {
  const { data } = await publicClient.get<PublicBusiness>(
    `/business/public/${slug}`
  );
  return data;
}

export async function getPublicServices(businessId: string): Promise<Service[]> {
  const { data } = await publicClient.get<Service[]>(
    `/services?businessId=${businessId}`
  );
  return data;
}

export async function getPublicSlots(
  businessId: string,
  date: string,
  serviceId?: string,
  days?: number
): Promise<DaySlots[]> {
  const params = new URLSearchParams({ businessId, date });
  if (serviceId) params.append('serviceId', serviceId);
  if (days) params.append('days', days.toString());

  const { data } = await publicClient.get<DaySlots[]>(
    `/slots?${params.toString()}`
  );
  return data;
}

export async function createBooking(input: BookingInput): Promise<Appointment> {
  const { data } = await publicClient.post<Appointment>(
    '/appointments/book',
    input
  );
  return data;
}

export async function getClientAppointments(
  phone: string,
  businessId: string
): Promise<Appointment[]> {
  const { data } = await publicClient.get<Appointment[]>(
    `/appointments/client/${encodeURIComponent(phone)}?businessId=${businessId}`
  );
  return data;
}

export async function cancelClientAppointment(
  phone: string,
  appointmentId: string,
  businessId: string
): Promise<Appointment> {
  const { data } = await publicClient.post<Appointment>(
    '/appointments/cancel-client',
    { phone, appointmentId, businessId }
  );
  return data;
}
