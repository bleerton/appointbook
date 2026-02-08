import { useState, useEffect, useCallback } from 'react';
import * as appointmentsApi from '@/api/appointments.api';
import type { Appointment, DaySlots, DashboardStats } from '@/types';

export function useAppointments(filters?: {
  date?: string;
  status?: string;
  clientId?: string;
  limit?: number;
}) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await appointmentsApi.getAppointments({ ...filters, limit: filters?.limit ?? 200 });
      setAppointments(response.data);
    } catch (err) {
      setError('Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  }, [filters?.date, filters?.status, filters?.clientId]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return { appointments, isLoading, error, refetch: fetchAppointments };
}

export function useAvailableSlots(
  date: string,
  serviceId?: string,
  days?: number
) {
  const [slots, setSlots] = useState<DaySlots[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSlots = useCallback(async () => {
    if (!date) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await appointmentsApi.getAvailableSlots(date, serviceId, days);
      setSlots(data);
    } catch (err) {
      setError('Failed to load available slots');
    } finally {
      setIsLoading(false);
    }
  }, [date, serviceId, days]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  return { slots, isLoading, error, refetch: fetchSlots };
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await appointmentsApi.getDashboardStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load dashboard stats');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, isLoading, error, refetch: fetchStats };
}

export function useTodaySchedule() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSchedule = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await appointmentsApi.getTodaySchedule();
      setAppointments(data);
    } catch (err) {
      setError('Failed to load schedule');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  return { appointments, isLoading, error, refetch: fetchSchedule };
}
