import { apiClient } from './client';

export interface Settings {
  id: string;
  businessName: string;
  workStart: string;
  workEnd: string;
  lunchStart: string;
  lunchEnd: string;
  slotDuration: number;
  bufferTime: number;
  businessId: string;
}

export interface UpdateSettingsInput {
  businessName?: string;
  workStart?: string;
  workEnd?: string;
  lunchStart?: string;
  lunchEnd?: string;
  slotDuration?: number;
  bufferTime?: number;
}

export const settingsApi = {
  get: () => apiClient.get<Settings>('/settings'),

  update: (input: UpdateSettingsInput) =>
    apiClient.put<Settings>('/settings', input),
};
