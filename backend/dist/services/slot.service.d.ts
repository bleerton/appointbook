import { DaySlots } from '../types/index.js';
interface SlotQueryParams {
    date: string;
    serviceId?: string;
    days?: number;
}
export declare function getAvailableSlots(params: SlotQueryParams, businessId: string): Promise<DaySlots[]>;
export declare function isSlotAvailable(date: string, startTime: string, duration: number, businessId: string): Promise<boolean>;
export declare function isSlotAvailableExcluding(date: string, startTime: string, duration: number, excludeAppointmentId: string, businessId: string): Promise<boolean>;
export {};
//# sourceMappingURL=slot.service.d.ts.map