import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { TimeSlot } from '@/types';
import { formatTime } from '@/lib/utils';

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedTime?: string;
  onSelect: (time: string) => void;
}

export function TimeSlotPicker({
  slots,
  selectedTime,
  onSelect,
}: TimeSlotPickerProps) {
  const availableSlots = slots.filter((slot) => slot.available);

  if (availableSlots.length === 0) {
    return (
      <div className="py-4 text-center text-muted-foreground">
        No available slots for this date
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-2">
      {slots.map((slot) => (
        <Button
          key={slot.time}
          variant={selectedTime === slot.time ? 'default' : 'outline'}
          size="sm"
          disabled={!slot.available}
          onClick={() => onSelect(slot.time)}
          className={cn(
            'text-sm',
            !slot.available && 'opacity-50 cursor-not-allowed'
          )}
        >
          {formatTime(slot.time)}
        </Button>
      ))}
    </div>
  );
}
