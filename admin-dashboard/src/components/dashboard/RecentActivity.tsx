import { CalendarOff, ChevronRight } from 'lucide-react';
import type { Appointment } from '@/types';
import { formatTime, cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface RecentActivityProps {
  appointments: Appointment[];
  isLoading: boolean;
}

const statusStyles: Record<string, string> = {
  CONFIRMED: 'text-success bg-success/10 border-success/20',
  PENDING: 'text-warning bg-warning/10 border-warning/20',
  CANCELLED: 'text-destructive bg-destructive/10 border-destructive/20',
  COMPLETED: 'text-muted-foreground bg-muted border-muted-foreground/20',
  NO_SHOW: 'text-destructive bg-destructive/10 border-destructive/20',
};

export function RecentActivity({ appointments, isLoading }: RecentActivityProps) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 py-2">
            <div className="h-10 w-10 bg-muted animate-pulse rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 bg-muted animate-pulse rounded" />
              <div className="h-3 w-48 bg-muted animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
          <CalendarOff className="h-7 w-7 text-muted-foreground" />
        </div>
        <p className="text-base font-medium text-foreground">Your schedule is clear</p>
        <p className="mt-1 text-sm text-muted-foreground">No upcoming appointments for today.</p>
      </div>
    );
  }

  return (
    <div className="relative space-y-1">
      {appointments.slice(0, 5).map((apt, index) => {
        const serviceColor = apt.service.color || '#3b82f6';
        const isLast = index === Math.min(appointments.length, 5) - 1;

        return (
          <div
            key={apt.id}
            className="group relative flex items-center gap-4 rounded-xl p-3 transition-colors hover:bg-muted/40 border border-transparent hover:border-border/50 cursor-pointer"
            onClick={() => navigate(`/appointments`)}
          >
            {/* Timeline connector */}
            <div className="relative flex flex-col items-center">
              {/* Time badge */}
              <div className="flex h-16 w-16 flex-col items-center justify-center rounded-xl bg-muted/60 text-center">
                <span className="text-xs font-semibold text-foreground leading-tight">
                  {formatTime(apt.startTime)}
                </span>
              </div>
              {/* Vertical connector line */}
              {!isLast && (
                <div className="absolute -bottom-2 left-1/2 h-3 w-px -translate-x-1/2 bg-border" />
              )}
            </div>

            {/* Service color dot + Client avatar */}
            <div className="relative">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: serviceColor }}
              >
                {apt.client.name.charAt(0).toUpperCase()}
              </div>
            </div>

            {/* Details */}
            <div className="flex flex-1 flex-col min-w-0">
              <span className="font-semibold text-foreground text-sm truncate">{apt.client.name}</span>
              <span className="text-xs font-medium" style={{ color: serviceColor }}>
                {apt.service.name}
              </span>
            </div>

            {/* Status + Chevron */}
            <div className="flex items-center gap-3 shrink-0">
              <span
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs font-medium border',
                  statusStyles[apt.status] || 'bg-muted text-muted-foreground'
                )}
              >
                {apt.status === 'CONFIRMED' ? 'Active' : apt.status.charAt(0) + apt.status.slice(1).toLowerCase().replace('_', ' ')}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
