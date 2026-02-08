import { prisma } from '../lib/prisma';
import { Settings } from '@prisma/client';

export interface UpdateSettingsInput {
  businessName?: string;
  workStart?: string;
  workEnd?: string;
  lunchStart?: string;
  lunchEnd?: string;
  slotDuration?: number;
  bufferTime?: number;
}

export class SettingsService {
  async getSettings(businessId: string) {
    let settings = await prisma.settings.findUnique({
      where: { businessId },
    });

    // Create default settings if not exist
    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          businessId,
          businessName: 'My Business',
          workStart: '09:00',
          workEnd: '18:00',
          lunchStart: '13:00',
          lunchEnd: '14:00',
          slotDuration: 30,
          bufferTime: 5,
        },
      });
    }

    return settings;
  }

  async updateSettings(businessId: string, input: UpdateSettingsInput): Promise<Settings> {
    let settings = await prisma.settings.findUnique({
      where: { businessId },
    });

    if (!settings) {
      // Create if doesn't exist
      settings = await prisma.settings.create({
        data: {
          businessId,
          businessName: input.businessName || 'My Business',
          workStart: input.workStart || '09:00',
          workEnd: input.workEnd || '18:00',
          lunchStart: input.lunchStart || '13:00',
          lunchEnd: input.lunchEnd || '14:00',
          slotDuration: input.slotDuration || 30,
          bufferTime: input.bufferTime || 5,
        },
      });
    } else {
      settings = await prisma.settings.update({
        where: { businessId },
        data: {
          businessName: input.businessName ?? settings.businessName,
          workStart: input.workStart ?? settings.workStart,
          workEnd: input.workEnd ?? settings.workEnd,
          lunchStart: input.lunchStart ?? settings.lunchStart,
          lunchEnd: input.lunchEnd ?? settings.lunchEnd,
          slotDuration: input.slotDuration ?? settings.slotDuration,
          bufferTime: input.bufferTime ?? settings.bufferTime,
        },
      });
    }

    return settings;
  }

  async getOrCreateSettings(businessId: string): Promise<Settings> {
    return await this.getSettings(businessId);
  }
}

export const settingsService = new SettingsService();
