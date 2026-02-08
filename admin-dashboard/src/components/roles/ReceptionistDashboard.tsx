import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Clock,
  Users,
  CheckCircle,
  AlertCircle,
  CalendarPlus,
  UserPlus,
  CalendarDays,
} from 'lucide-react';
import type { Appointment } from '@/types';
import * as appointmentsApi from '@/api/appointments.api';

export function ReceptionistDashboard() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [inProgressCount, setInProgressCount] = useState(0);
  const [todayCount, setTodayCount] = useState(0);

  useEffect(() => {
    loadAppointments();
  }, []);

  async function loadAppointments() {
    setIsLoading(true);
    try {
      const response = await appointmentsApi.getAppointments({ limit: 200 });
      setAppointments(response.data);

      // Calculate stats
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayAppts = response.data.filter((apt: Appointment) => {
        const aptDate = new Date(apt.date);
        aptDate.setHours(0, 0, 0, 0);
        return aptDate.getTime() === today.getTime();
      });

      setTodayCount(todayAppts.length);
      setInProgressCount(todayAppts.filter((apt: Appointment) => apt.status === 'IN_PROGRESS').length);
    } catch {
      // Load failed - appointments will remain empty
    } finally {
      setIsLoading(false);
    }
  }

  const handleStartService = async (appointmentId: string) => {
    try {
      await appointmentsApi.updateAppointment(appointmentId, { status: 'IN_PROGRESS' });
      await loadAppointments();
    } catch {
      // Status update failed silently
    }
  };

  const pendingAppts = appointments.filter((apt) => apt.status === 'PENDING');
  const confirmedAppts = appointments.filter((apt) => apt.status === 'CONFIRMED');

  // Filter today's appointments only
  const todayAppointments = appointments.filter((apt) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const aptDate = new Date(apt.date);
    aptDate.setHours(0, 0, 0, 0);
    return aptDate.getTime() === today.getTime();
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
            Front Desk
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-muted-foreground">Today's overview</p>
            {pendingAppts.length > 0 && (
              <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
                {pendingAppts.length} pending
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-blue-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Today's Appointments</p>
              <p className="text-3xl font-bold mt-2">{todayCount}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-green-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">In Progress</p>
              <p className="text-3xl font-bold mt-2">{inProgressCount}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-amber-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Approval</p>
              <p className="text-3xl font-bold mt-2">{pendingAppts.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-purple-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Confirmed</p>
              <p className="text-3xl font-bold mt-2">{confirmedAppts.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
              <Users className="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Next Up Panel */}
      {(() => {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const nextUp = todayAppointments
          .filter((apt) => apt.startTime >= currentTime && apt.status !== 'COMPLETED' && apt.status !== 'CANCELLED' && apt.status !== 'NO_SHOW' && apt.status !== 'IN_PROGRESS')
          .slice(0, 3);

        return nextUp.length > 0 ? (
          <div className="rounded-2xl border border-border/50 border-l-4 border-l-primary bg-card shadow-soft overflow-hidden">
            <div className="border-b border-border/50 px-6 py-4">
              <h2 className="font-display text-lg font-medium text-foreground">
                Next Up
              </h2>
            </div>
            <div className="divide-y divide-border/50">
              {nextUp.map((apt) => (
                <div key={apt.id} className="flex items-center gap-4 px-6 py-4">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{ backgroundColor: apt.service?.color || '#6b7280' }}
                  >
                    {apt.client.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{apt.client.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {apt.service.name}
                      {apt.assignedDoctor && ` \u00b7 ${apt.assignedDoctor.name}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold tabular-nums text-foreground">{apt.startTime}</p>
                    <p className="text-xs text-muted-foreground">{apt.service.duration}min</p>
                  </div>
                  <Button
                    onClick={() => handleStartService(apt.id)}
                    size="sm"
                    className="shrink-0 bg-green-600 hover:bg-green-700 rounded-lg"
                  >
                    Start
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : null;
      })()}

      {/* Today's Appointments - Timeline Style */}
      <div className="rounded-2xl border border-border/50 bg-card shadow-soft overflow-hidden">
        <div className="border-b border-border/50 px-6 py-4">
          <h2 className="font-display text-lg font-medium text-foreground">
            Today's Appointments
          </h2>
        </div>
        <div className="p-6">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 shimmer rounded-xl" />
              ))}
            </div>
          ) : todayAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50 mb-4">
                <CalendarDays className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <p className="text-muted-foreground font-medium">No appointments scheduled for today</p>
              <p className="text-sm text-muted-foreground/70 mt-1">Schedule a new appointment to get started</p>
            </div>
          ) : (
            <div className="relative">
              {todayAppointments.map((apt, index) => (
                <div key={apt.id} className="relative flex gap-5 pb-5 last:pb-0">
                  {/* Timeline left: time + connector */}
                  <div className="flex flex-col items-center shrink-0 w-16">
                    <span className="inline-flex items-center justify-center rounded-lg bg-muted/70 px-2 py-1 text-xs font-semibold text-foreground tabular-nums">
                      {apt.startTime}
                    </span>
                    {/* Vertical connector line */}
                    {index < todayAppointments.length - 1 && (
                      <div className="mt-2 w-px flex-1 bg-border/70" />
                    )}
                  </div>

                  {/* Content card */}
                  <div className="flex flex-1 items-center gap-4 rounded-xl border border-border/50 p-4 transition hover:bg-secondary/30">
                    {/* Client avatar */}
                    <div className="relative shrink-0">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
                        style={{ backgroundColor: apt.service?.color || '#6b7280' }}
                      >
                        {apt.client.name.charAt(0).toUpperCase()}
                      </div>
                      {apt.status === 'IN_PROGRESS' && (
                        <div className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white">
                          <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground truncate">{apt.client.name}</p>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                            apt.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-700'
                              : apt.status === 'CONFIRMED'
                                ? 'bg-blue-100 text-blue-700'
                                : apt.status === 'IN_PROGRESS'
                                  ? 'bg-purple-100 text-purple-700'
                                  : apt.status === 'COMPLETED'
                                    ? 'bg-teal-100 text-teal-700'
                                    : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {apt.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5 truncate">
                        {apt.service.name}
                        {apt.assignedDoctor && ` \u00b7 ${apt.assignedDoctor.name}`}
                      </p>
                    </div>

                    {/* Start service action */}
                    {apt.status !== 'IN_PROGRESS' && apt.status !== 'COMPLETED' && apt.status !== 'CANCELLED' && apt.status !== 'NO_SHOW' && (
                      <Button
                        onClick={() => handleStartService(apt.id)}
                        size="sm"
                        className="shrink-0 bg-green-600 hover:bg-green-700 rounded-lg"
                      >
                        Start
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-border/50 bg-card shadow-soft overflow-hidden">
        <div className="border-b border-border/50 px-6 py-4">
          <h2 className="font-display text-lg font-medium text-foreground">
            Quick Actions
          </h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => navigate('/appointments')}
              className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-card p-5 transition-all hover:shadow-soft hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50">
                <CalendarPlus className="h-5 w-5 text-blue-600" />
              </div>
              <span className="text-sm font-medium text-foreground">Schedule Appointment</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/clients')}
              className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-card p-5 transition-all hover:shadow-soft hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50">
                <UserPlus className="h-5 w-5 text-emerald-600" />
              </div>
              <span className="text-sm font-medium text-foreground">Add Client</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/clients')}
              className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-card p-5 transition-all hover:shadow-soft hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-50">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <span className="text-sm font-medium text-foreground">View All Clients</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/calendar')}
              className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-card p-5 transition-all hover:shadow-soft hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <span className="text-sm font-medium text-foreground">Today's Schedule</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
