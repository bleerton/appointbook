export declare function parseTime(timeStr: string): Date;
export declare function formatTime(date: Date): string;
export declare function formatDate(date: Date): string;
export declare function addMinutesToTime(timeStr: string, minutes: number): string;
export declare function isTimeInRange(time: string, start: string, end: string): boolean;
export declare function doTimesOverlap(start1: string, end1: string, start2: string, end2: string): boolean;
export declare function getStartOfDay(date: Date): Date;
export declare function getEndOfDay(date: Date): Date;
export declare function getWeekRange(date: Date): {
    start: Date;
    end: Date;
};
export declare function parseDate(dateStr: string): Date;
//# sourceMappingURL=date.d.ts.map