import {
  format,
  parse,
  addMinutes,
  isBefore,
  isAfter,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  parseISO,
} from 'date-fns';

export function parseTime(timeStr: string): Date {
  return parse(timeStr, 'HH:mm', new Date());
}

export function formatTime(date: Date): string {
  return format(date, 'HH:mm');
}

export function formatDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function addMinutesToTime(timeStr: string, minutes: number): string {
  const time = parseTime(timeStr);
  return formatTime(addMinutes(time, minutes));
}

export function isTimeInRange(
  time: string,
  start: string,
  end: string
): boolean {
  const timeDate = parseTime(time);
  const startDate = parseTime(start);
  const endDate = parseTime(end);

  return (
    (isAfter(timeDate, startDate) || time === start) &&
    isBefore(timeDate, endDate)
  );
}

export function doTimesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = parseTime(start1);
  const e1 = parseTime(end1);
  const s2 = parseTime(start2);
  const e2 = parseTime(end2);

  return isBefore(s1, e2) && isAfter(e1, s2);
}

export function getStartOfDay(date: Date): Date {
  return startOfDay(date);
}

export function getEndOfDay(date: Date): Date {
  return endOfDay(date);
}

export function getWeekRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, { weekStartsOn: 1 }),
    end: endOfWeek(date, { weekStartsOn: 1 }),
  };
}

export function parseDate(dateStr: string): Date {
  // For date-only strings (YYYY-MM-DD), parse as UTC to avoid timezone offset
  // shifting the date by one day when stored in a @db.Date column
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return new Date(dateStr + 'T00:00:00.000Z');
  }
  return parseISO(dateStr);
}
