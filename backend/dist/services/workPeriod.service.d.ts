import type { WorkPeriod } from '@prisma/client';
export interface WorkPeriodInput {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    isActive?: boolean;
}
export interface TimePeriod {
    startTime: string;
    endTime: string;
}
export interface WeekScheduleInput {
    [dayOfWeek: string]: TimePeriod[];
}
export declare function getWorkPeriods(businessId: string): Promise<WorkPeriod[]>;
export declare function getWorkPeriodsByDay(businessId: string, dayOfWeek: number): Promise<WorkPeriod[]>;
export declare function createWorkPeriod(input: WorkPeriodInput, businessId: string): Promise<WorkPeriod>;
export declare function updateWorkPeriod(id: string, input: Partial<WorkPeriodInput>, businessId: string): Promise<WorkPeriod>;
export declare function deleteWorkPeriod(id: string, businessId: string): Promise<void>;
export declare function setDaySchedule(dayOfWeek: number, periods: TimePeriod[], businessId: string): Promise<WorkPeriod[]>;
export declare function setWeekSchedule(schedule: WeekScheduleInput, businessId: string): Promise<WorkPeriod[]>;
export declare function initializeDefaultSchedule(businessId: string): Promise<WorkPeriod[]>;
//# sourceMappingURL=workPeriod.service.d.ts.map