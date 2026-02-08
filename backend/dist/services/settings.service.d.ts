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
export declare class SettingsService {
    getSettings(businessId: string): Promise<{
        id: string;
        businessId: string;
        businessName: string;
        workStart: string;
        workEnd: string;
        lunchStart: string;
        lunchEnd: string;
        slotDuration: number;
        bufferTime: number;
    }>;
    updateSettings(businessId: string, input: UpdateSettingsInput): Promise<Settings>;
    getOrCreateSettings(businessId: string): Promise<Settings>;
}
export declare const settingsService: SettingsService;
//# sourceMappingURL=settings.service.d.ts.map