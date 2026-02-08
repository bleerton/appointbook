import { Clock, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Appointment } from '@/types';
import { formatTime, getStatusBadgeVariant } from '@/lib/utils';

interface AppointmentCardProps {
  appointment: Appointment;
  onClick?: () => void;
}

export function AppointmentCard({ appointment, onClick }: AppointmentCardProps) {
  return (
    <Card
      className="cursor-pointer transition-shadow hover:shadow-md"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: appointment.service.color }}
              />
              <span className="font-medium">{appointment.service.name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>{appointment.client.name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                {formatTime(appointment.startTime)} -{' '}
                {formatTime(appointment.endTime)}
              </span>
            </div>
          </div>
          <Badge variant={getStatusBadgeVariant(appointment.status)}>
            {appointment.status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
