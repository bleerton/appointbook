import * as chrono from 'chrono-node';
import { format, addDays } from 'date-fns';

export function parseNaturalLanguageDate(input: string): string | null {
  try {
    const lowerInput = input.toLowerCase().trim();

    // Albanian date keywords
    const albanianKeywords: { [key: string]: number } = {
      'nesër': 1, // tomorrow
      'neser': 1, // alternative spelling
      'sot': 0, // today
      'sotë': 0, // today (alternative)
      'të mërkurën': 0, // wednesday (if today is wed)
      'të enjen': 0, // thursday
      'të martën': 0, // tuesday
      'të hënën': 0, // monday
      'të premten': 0, // friday
      'të shtunën': 0, // saturday
      'të dielën': 0, // sunday
      't\'hënën': 0, // monday
      't\'martën': 0, // tuesday
      't\'mërkurën': 0, // wednesday
      't\'enjen': 0, // thursday
      't\'premten': 0, // friday
      't\'shtunën': 0, // saturday
      't\'dielën': 0, // sunday
    };

    // Check for Albanian keywords
    for (const [keyword, daysToAdd] of Object.entries(albanianKeywords)) {
      if (lowerInput.includes(keyword)) {
        const targetDate = addDays(new Date(), daysToAdd);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (targetDate < today) {
          return null; // Can't book in the past
        }

        return format(targetDate, 'yyyy-MM-dd');
      }
    }

    // Fall back to chrono for English dates
    const results = chrono.parse(input, new Date());

    if (results.length === 0) {
      return null;
    }

    const parsedDate = results[0].start.date();

    // Check if the date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (parsedDate < today) {
      return null; // Can't book in the past
    }

    // Return YYYY-MM-DD format
    return format(parsedDate, 'yyyy-MM-dd');
  } catch (error) {
    console.error('Error parsing date:', error);
    return null;
  }
}

export function parseNaturalLanguageTime(input: string): string | null {
  try {
    const results = chrono.parse(input);

    if (results.length === 0) {
      return null;
    }

    const parsed = results[0];
    const startDate = parsed.start.date();

    // Extract hours and minutes from the parsed date
    const hours = String(startDate.getHours()).padStart(2, '0');
    const minutes = String(startDate.getMinutes()).padStart(2, '0');

    // If time is 00:00, user probably didn't specify a time
    if (hours === '00' && minutes === '00') {
      return null;
    }

    return `${hours}:${minutes}`;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error parsing time:', error);
    }
    return null;
  }
}

export function parseNaturalLanguageDateAndTime(input: string): {
  date?: string;
  time?: string;
} {
  const dateStr = parseNaturalLanguageDate(input);
  const timeStr = parseNaturalLanguageTime(input);

  return {
    ...(dateStr && { date: dateStr }),
    ...(timeStr && { time: timeStr })
  };
}

export function isValidDateFormat(dateString: string): boolean {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return false;
  }

  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return date >= today && !isNaN(date.getTime());
}

export function isValidTimeFormat(timeString: string): boolean {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(timeString);
}
