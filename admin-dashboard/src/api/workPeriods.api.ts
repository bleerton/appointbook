import { apiClient } from './client';

export interface WorkPeriod {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

export interface TimePeriod {
  startTime: string;
  endTime: string;
}

export interface WeekSchedule {
  [dayOfWeek: string]: TimePeriod[];
}

export async function getWorkPeriods(): Promise<WorkPeriod[]> {
  const { data } = await apiClient.get<WorkPeriod[]>('/work-periods');
  return data;
}

export async function getWorkPeriodsByDay(day: number): Promise<WorkPeriod[]> {
  const { data } = await apiClient.get<WorkPeriod[]>(`/work-periods/day/${day}`);
  return data;
}

export async function setDaySchedule(day: number, periods: TimePeriod[]): Promise<WorkPeriod[]> {
  const { data } = await apiClient.put<WorkPeriod[]>(`/work-periods/day/${day}`, { periods });
  return data;
}

export async function setWeekSchedule(schedule: WeekSchedule): Promise<WorkPeriod[]> {
  const { data } = await apiClient.put<WorkPeriod[]>('/work-periods/week', { schedule });
  return data;
}

export async function initializeDefaultSchedule(): Promise<WorkPeriod[]> {
  const { data } = await apiClient.post<WorkPeriod[]>('/work-periods/initialize');
  return data;
}
