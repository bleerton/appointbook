import { Clock, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Appointment } from '@/types';
import { formatTime, cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface TodayScheduleProps {
  appointments: Appointment[];
  isLoading: boolean;
}

const statusStyles: Record<string, string> = {
  CONFIRMED: 'status-confirmed',
  PENDING: 'status-pending',
  CANCELLED: 'status-cancelled',
  COMPLETED: 'status-completed',
  NO_SHOW: 'status-noshow',
};

export function TodaySchedule({ appointments, isLoading }: TodayScheduleProps) {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/50 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Calendar className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-lg font-medium text-foreground">Today's Schedule</h2>
            <p className="text-sm text-muted-foreground">
              {appointments.length} appointment{appointments.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-9 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 hover:text-primary"
          onClick={() => navigate('/calendar')}
        >
          View all
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="p-4">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 shimmer rounded-xl" />
            ))}
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="font-display text-lg font-medium text-foreground">No appointments today</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Enjoy your free day or schedule a new appointment
            </p>
            <Button
              className="mt-4 h-10 rounded-xl bg-primary px-4 text-sm font-medium shadow-soft"
              onClick={() => navigate('/appointments')}
            >
              Schedule appointment
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.slice(0, 5).map((apt, index) => (
              <div
                key={apt.id}
                className={cn(
                  'group relative flex items-center gap-4 rounded-xl border border-transparent bg-secondary/50 p-4 transition-all duration-200 hover:border-border/50 hover:bg-card hover:shadow-soft',
                  index < appointments.length - 1 && 'timeline-connector'
                )}
              >
                {/* Time indicator */}
                <div className="flex flex-col items-center">
                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
                    style={{ backgroundColor: apt.service.color + '20' }}
                  >
                    <Clock className="h-5 w-5" style={{ color: apt.service.color }} />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-foreground">{apt.client.name}</p>
                      <p className="text-sm text-muted-foreground">{apt.service.name}</p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium',
                        statusStyles[apt.status] || 'bg-muted text-muted-foreground'
                      )}
                    >
                      {apt.status.charAt(0) + apt.status.slice(1).toLowerCase().replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {formatTime(apt.startTime)} - {formatTime(apt.endTime)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
