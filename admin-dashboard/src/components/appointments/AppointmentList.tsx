import { AppointmentCard } from './AppointmentCard';
import type { Appointment } from '@/types';

interface AppointmentListProps {
  appointments: Appointment[];
  onAppointmentClick?: (appointment: Appointment) => void;
  emptyMessage?: string;
}

export function AppointmentList({
  appointments,
  onAppointmentClick,
  emptyMessage = 'No appointments found',
}: AppointmentListProps) {
  if (appointments.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {appointments.map((appointment) => (
        <AppointmentCard
          key={appointment.id}
          appointment={appointment}
          onClick={() => onAppointmentClick?.(appointment)}
        />
      ))}
    </div>
  );
}
