import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Plus, X, Copy, Check, Loader2 } from 'lucide-react';
import type { WorkPeriod, TimePeriod, WeekSchedule } from '@/api/workPeriods.api';

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday', short: 'Sun' },
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
];

interface Props {
  workPeriods: WorkPeriod[];
  onSave: (schedule: WeekSchedule) => Promise<void>;
  isSaving?: boolean;
}

export function WeeklyScheduleEditor({ workPeriods, onSave, isSaving }: Props) {
  // Convert workPeriods to a schedule map
  const [schedule, setSchedule] = useState<WeekSchedule>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [copyFromDay, setCopyFromDay] = useState<number | null>(null);

  useEffect(() => {
    // Initialize schedule from workPeriods
    const newSchedule: WeekSchedule = {};
    for (const period of workPeriods) {
      const dayKey = period.dayOfWeek.toString();
      if (!newSchedule[dayKey]) {
        newSchedule[dayKey] = [];
      }
      newSchedule[dayKey].push({
        startTime: period.startTime,
        endTime: period.endTime,
      });
    }
    // Sort periods by start time
    for (const dayKey of Object.keys(newSchedule)) {
      newSchedule[dayKey].sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    setSchedule(newSchedule);
    setHasChanges(false);
  }, [workPeriods]);

  const getDayPeriods = (day: number): TimePeriod[] => {
    return schedule[day.toString()] || [];
  };

  const setDayPeriods = (day: number, periods: TimePeriod[]) => {
    setSchedule((prev) => ({
      ...prev,
      [day.toString()]: periods,
    }));
    setHasChanges(true);
  };

  const addPeriod = (day: number) => {
    const periods = getDayPeriods(day);
    // Default new period: find a gap or add at the end
    let startTime = '09:00';
    let endTime = '17:00';

    if (periods.length > 0) {
      const lastPeriod = periods[periods.length - 1];
      // Start 1 hour after the last period ends
      const [h, m] = lastPeriod.endTime.split(':').map(Number);
      const newStart = h + 1;
      if (newStart < 23) {
        startTime = `${newStart.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        endTime = `${Math.min(newStart + 4, 23).toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
      }
    }

    setDayPeriods(day, [...periods, { startTime, endTime }]);
  };

  const removePeriod = (day: number, index: number) => {
    const periods = getDayPeriods(day);
    setDayPeriods(day, periods.filter((_, i) => i !== index));
  };

  const updatePeriod = (day: number, index: number, field: 'startTime' | 'endTime', value: string) => {
    const periods = getDayPeriods(day);
    const newPeriods = [...periods];
    newPeriods[index] = { ...newPeriods[index], [field]: value };
    setDayPeriods(day, newPeriods);
  };

  const copyToAllWeekdays = (sourceDay: number) => {
    const sourcePeriods = getDayPeriods(sourceDay);
    const newSchedule = { ...schedule };
    // Copy to Mon-Fri (1-5)
    for (let day = 1; day <= 5; day++) {
      if (day !== sourceDay) {
        newSchedule[day.toString()] = [...sourcePeriods];
      }
    }
    setSchedule(newSchedule);
    setHasChanges(true);
    setCopyFromDay(sourceDay);
    setTimeout(() => setCopyFromDay(null), 2000);
  };

  const handleSave = async () => {
    await onSave(schedule);
    setHasChanges(false);
  };

  const isValidPeriod = (period: TimePeriod): boolean => {
    return period.startTime < period.endTime;
  };

  const hasOverlap = (periods: TimePeriod[]): boolean => {
    for (let i = 0; i < periods.length; i++) {
      for (let j = i + 1; j < periods.length; j++) {
        if (periods[i].startTime < periods[j].endTime && periods[j].startTime < periods[i].endTime) {
          return true;
        }
      }
    }
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Days List */}
      <div className="space-y-4">
        {DAYS_OF_WEEK.map((day) => {
          const periods = getDayPeriods(day.value);
          const isClosed = periods.length === 0;
          const dayHasError = periods.some((p) => !isValidPeriod(p)) || hasOverlap(periods);

          return (
            <div
              key={day.value}
              className={cn(
                'p-4 rounded-xl border transition-all',
                isClosed
                  ? 'bg-[hsl(40,25%,97%)] dark:bg-[hsl(20,10%,12%)] border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,18%)]'
                  : 'bg-white dark:bg-[hsl(20,12%,13%)] border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,20%)]',
                dayHasError && 'border-[hsl(0,65%,55%)]'
              )}
            >
              <div className="flex items-start justify-between gap-4">
                {/* Day Label */}
                <div className="flex items-center gap-3 min-w-[100px]">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold',
                      isClosed
                        ? 'bg-[hsl(40,20%,92%)] dark:bg-[hsl(20,10%,18%)] text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,50%)]'
                        : 'bg-[hsl(158,64%,32%)] text-white'
                    )}
                  >
                    {day.short}
                  </div>
                  <div>
                    <p className="font-medium text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,90%)]">
                      {day.label}
                    </p>
                    <p className="text-xs text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)]">
                      {isClosed ? 'Closed' : `${periods.length} period${periods.length !== 1 ? 's' : ''}`}
                    </p>
                  </div>
                </div>

                {/* Time Periods */}
                <div className="flex-1 space-y-2">
                  {periods.map((period, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <input
                        type="time"
                        value={period.startTime}
                        onChange={(e) => updatePeriod(day.value, index, 'startTime', e.target.value)}
                        className={cn(
                          'px-3 py-2 rounded-lg border text-sm bg-white dark:bg-[hsl(20,10%,14%)] text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,90%)]',
                          !isValidPeriod(period)
                            ? 'border-[hsl(0,65%,55%)]'
                            : 'border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,22%)]'
                        )}
                      />
                      <span className="text-[hsl(20,10%,50%)]">to</span>
                      <input
                        type="time"
                        value={period.endTime}
                        onChange={(e) => updatePeriod(day.value, index, 'endTime', e.target.value)}
                        className={cn(
                          'px-3 py-2 rounded-lg border text-sm bg-white dark:bg-[hsl(20,10%,14%)] text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,90%)]',
                          !isValidPeriod(period)
                            ? 'border-[hsl(0,65%,55%)]'
                            : 'border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,22%)]'
                        )}
                      />
                      <button
                        onClick={() => removePeriod(day.value, index)}
                        className="p-2 rounded-lg text-[hsl(0,55%,50%)] hover:bg-[hsl(0,65%,55%,0.1)] transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  {/* Add Period Button */}
                  <button
                    onClick={() => addPeriod(day.value)}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-[hsl(158,64%,32%)] dark:text-[hsl(158,55%,50%)] hover:bg-[hsl(158,64%,32%,0.08)] rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add time period
                  </button>
                </div>

                {/* Copy Button */}
                {!isClosed && (
                  <button
                    onClick={() => copyToAllWeekdays(day.value)}
                    className={cn(
                      'p-2 rounded-lg transition-all',
                      copyFromDay === day.value
                        ? 'bg-[hsl(158,64%,32%)] text-white'
                        : 'text-[hsl(20,10%,50%)] hover:bg-[hsl(40,25%,95%)] dark:hover:bg-[hsl(20,10%,18%)]'
                    )}
                    title="Copy to all weekdays"
                  >
                    {copyFromDay === day.value ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>

              {/* Error Messages */}
              {dayHasError && (
                <p className="mt-2 text-xs text-[hsl(0,55%,50%)]">
                  {periods.some((p) => !isValidPeriod(p))
                    ? 'End time must be after start time'
                    : 'Time periods cannot overlap'}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3 pt-4 border-t border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,18%)]">
        <button
          onClick={handleSave}
          disabled={!hasChanges || isSaving}
          className={cn(
            'flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm transition-all',
            hasChanges
              ? 'bg-[hsl(158,64%,32%)] text-white hover:bg-[hsl(158,64%,28%)]'
              : 'bg-[hsl(40,20%,92%)] dark:bg-[hsl(20,10%,18%)] text-[hsl(20,10%,50%)] cursor-not-allowed'
          )}
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : (
            'Save Schedule'
          )}
        </button>
      </div>
    </div>
  );
}
