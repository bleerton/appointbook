import { formatDate, formatTime } from '@/lib/utils';
import { Clock, Calendar, AlertCircle, ChevronRight } from 'lucide-react';
import type { Appointment } from '@/types';

interface Props {
  appointments: Appointment[];
  onSelect: (appointment: Appointment) => void;
  isLoading?: boolean;
}

export function PendingAppointmentsPanel({ appointments, onSelect, isLoading }: Props) {
  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl border border-border p-6 shadow-soft">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-warning/15 flex items-center justify-center">
            <AlertCircle className="w-4 h-4 text-warning" />
          </div>
          <h3 className="font-display text-lg font-semibold text-foreground">
            Pending Approvals
          </h3>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-4 rounded-xl bg-muted/50 animate-pulse">
              <div className="h-4 bg-muted rounded w-3/4 mb-2" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-soft">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-warning/15 flex items-center justify-center">
            <AlertCircle className="w-4 h-4 text-warning" />
          </div>
          <h3 className="font-display text-lg font-semibold text-foreground">
            Pending Approvals
          </h3>
        </div>
        {appointments.length > 0 && (
          <span className="px-2.5 py-1 rounded-full bg-warning/15 text-warning text-xs font-semibold">
            {appointments.length}
          </span>
        )}
      </div>

      {/* Content */}
      {appointments.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-foreground font-medium">
            No pending appointments
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            New bookings will appear here
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border max-h-[400px] overflow-y-auto">
          {appointments.map((appointment) => (
            <button
              key={appointment.id}
              onClick={() => onSelect(appointment)}
              className="w-full p-4 text-left hover:bg-muted/50 transition-colors group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  {/* Client Name */}
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: appointment.service.color }}
                    />
                    <p className="font-medium text-foreground truncate">
                      {appointment.client.name}
                    </p>
                  </div>

                  {/* Service */}
                  <p className="text-sm text-muted-foreground mt-1 truncate">
                    {appointment.service.name}
                  </p>

                  {/* Date & Time */}
                  <div className="flex items-center gap-3 mt-2">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {formatDate(appointment.date)}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatTime(appointment.startTime)}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
