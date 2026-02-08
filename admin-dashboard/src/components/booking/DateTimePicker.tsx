import type { DaySlots } from '@/types';
import { format, parseISO } from 'date-fns';
import { CalendarDays, Clock } from 'lucide-react';

interface DateTimePickerProps {
  slots: DaySlots[];
  selectedDate?: string;
  selectedTime?: string;
  onDateSelect: (date: string) => void;
  onTimeSelect: (time: string) => void;
  isLoading?: boolean;
}

function formatTime(time: string): string {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}

function formatDisplayDate(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, 'EEE, MMM d');
}

export function DateTimePicker({
  slots,
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  isLoading,
}: DateTimePickerProps) {
  const availableDates = slots
    .filter((day) => day.slots.some((slot) => slot.available))
    .map((day) => day.date)
    .sort();

  const selectedDaySlots = selectedDate
    ? slots.find((day) => day.date === selectedDate)?.slots || []
    : [];

  if (isLoading) {
    return (
      <div style={{ marginBottom: '24px' }}>
        <div className="booking-skeleton" style={{ height: '120px', marginBottom: '16px' }} />
        <div className="booking-skeleton" style={{ height: '200px' }} />
      </div>
    );
  }

  return (
    <div className="booking-animate booking-animate-delay-2" style={{ marginBottom: '24px' }}>
      {/* Date Selection */}
      <div style={{ marginBottom: '24px' }}>
        <h3 className="booking-label" style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CalendarDays size={16} style={{ color: 'var(--booking-primary)' }} />
          Select a Date
        </h3>

        <div style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '8px',
          paddingLeft: '0'
        }}>
          {availableDates.length === 0 ? (
            <p style={{ color: 'var(--booking-text-tertiary)', fontSize: '14px', padding: '16px' }}>
              No available dates
            </p>
          ) : (
            availableDates.map((dateStr) => {
              const isSelected = selectedDate === dateStr;
              return (
                <button
                  key={dateStr}
                  onClick={() => onDateSelect(dateStr)}
                  className={`booking-slot ${isSelected ? 'active' : ''}`}
                  style={{
                    minWidth: '100px',
                    whiteSpace: 'nowrap',
                    padding: '12px 16px',
                    fontSize: '13px'
                  }}
                >
                  {formatDisplayDate(dateStr)}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Time Selection */}
      {selectedDate && (
        <div>
          <h3 className="booking-label" style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} style={{ color: 'var(--booking-primary)' }} />
            Select a Time
          </h3>

          {selectedDaySlots.length === 0 ? (
            <p style={{ color: 'var(--booking-text-tertiary)', fontSize: '14px', padding: '16px', textAlign: 'center', background: 'var(--booking-bg-secondary)', borderRadius: '12px' }}>
              No available times for this date
            </p>
          ) : (
            <div className="booking-slots-grid">
              {selectedDaySlots.map((slot) => {
                const isBooked = !slot.available;
                const isSelected = !isBooked && selectedTime === slot.time;
                return (
                  <button
                    key={slot.time}
                    onClick={(e) => {
                      if (isBooked) {
                        e.preventDefault();
                        return;
                      }
                      onTimeSelect(slot.time);
                    }}
                    className={`booking-slot ${isSelected ? 'active' : ''} ${isBooked ? 'booked' : ''}`}
                    disabled={isBooked}
                  >
                    {formatTime(slot.time)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
