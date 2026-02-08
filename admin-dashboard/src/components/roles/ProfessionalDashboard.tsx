import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Clock,
  CheckCircle,
  CalendarDays,
  Calendar,
  PlayCircle,
} from 'lucide-react';
import type { Appointment, DashboardStats } from '@/types';
import * as appointmentsApi from '@/api/appointments.api';

export function ProfessionalDashboard() {
  const navigate = useNavigate();
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [statsData, scheduleData] = await Promise.all([
        appointmentsApi.getDashboardStats(),
        appointmentsApi.getTodaySchedule(),
      ]);
      setStats(statsData);
      setTodayAppointments(scheduleData);
    } catch {
      // Load failed
    } finally {
      setIsLoading(false);
    }
  }

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const completedToday = todayAppointments.filter((a) => a.status === 'COMPLETED').length;
  const remainingToday = todayAppointments.filter(
    (a) => a.status !== 'COMPLETED' && a.status !== 'CANCELLED' && a.status !== 'NO_SHOW'
  ).length;

  const nextAppointment = todayAppointments.find(
    (a) => a.startTime >= currentTime && a.status !== 'COMPLETED' && a.status !== 'CANCELLED' && a.status !== 'NO_SHOW'
  );

  // Calculate time until next appointment
  function getTimeUntil(timeStr: string): string {
    const [h, m] = timeStr.split(':').map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);
    const diffMs = target.getTime() - now.getTime();
    if (diffMs <= 0) return 'Now';
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 60) return `${diffMin}min`;
    const hours = Math.floor(diffMin / 60);
    const mins = diffMin % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }

  const handleStartService = async (appointmentId: string) => {
    try {
      await appointmentsApi.updateAppointment(appointmentId, { status: 'IN_PROGRESS' });
      await loadData();
    } catch {
      // Status update failed
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
          My Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Your schedule at a glance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-blue-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Today</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : stats?.todayAppointments ?? 0}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-green-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : completedToday}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-purple-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Remaining</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : remainingToday}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
              <CalendarDays className="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-amber-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Next In</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : nextAppointment ? getTimeUntil(nextAppointment.startTime) : '--'}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
              <PlayCircle className="h-5 w-5 text-amber-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Next Appointment Highlight */}
      {nextAppointment && (
        <div className="rounded-2xl border border-border/50 border-l-4 border-l-primary bg-card shadow-soft p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-medium text-foreground">Next Appointment</h2>
            <span className="text-sm font-semibold tabular-nums text-primary">{nextAppointment.startTime} - {nextAppointment.endTime}</span>
          </div>
          <div className="flex items-center gap-4">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: nextAppointment.service?.color || '#6b7280' }}
            >
              {nextAppointment.client.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-lg text-foreground">{nextAppointment.client.name}</p>
              <p className="text-muted-foreground">
                {nextAppointment.service.name} ({nextAppointment.service.duration}min)
              </p>
              {nextAppointment.notes && (
                <p className="text-sm text-muted-foreground mt-1 truncate">
                  Note: {nextAppointment.notes}
                </p>
              )}
            </div>
            {nextAppointment.status !== 'IN_PROGRESS' && (
              <Button
                onClick={() => handleStartService(nextAppointment.id)}
                className="shrink-0 bg-green-600 hover:bg-green-700 rounded-xl h-11 px-5"
              >
                <PlayCircle className="mr-2 h-4 w-4" />
                Start
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Today's Schedule */}
      <div className="rounded-2xl border border-border/50 bg-card shadow-soft overflow-hidden">
        <div className="border-b border-border/50 px-6 py-4">
          <h2 className="font-display text-lg font-medium text-foreground">
            My Today's Schedule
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
              <p className="text-sm text-muted-foreground/70 mt-1">Enjoy your free day!</p>
            </div>
          ) : (
            <div className="relative">
              {todayAppointments.map((apt, index) => (
                <div key={apt.id} className="relative flex gap-5 pb-5 last:pb-0">
                  <div className="flex flex-col items-center shrink-0 w-16">
                    <span className="inline-flex items-center justify-center rounded-lg bg-muted/70 px-2 py-1 text-xs font-semibold text-foreground tabular-nums">
                      {apt.startTime}
                    </span>
                    {index < todayAppointments.length - 1 && (
                      <div className="mt-2 w-px flex-1 bg-border/70" />
                    )}
                  </div>
                  <div className="flex flex-1 items-center gap-4 rounded-xl border border-border/50 p-4 transition hover:bg-secondary/30">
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
                      {apt.status === 'COMPLETED' && (
                        <div className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white">
                          <CheckCircle className="h-3.5 w-3.5 text-blue-500" />
                        </div>
                      )}
                    </div>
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
                        {apt.service.name} ({apt.service.duration}min)
                      </p>
                    </div>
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
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-card p-5 transition-all hover:shadow-soft hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50">
            <Calendar className="h-5 w-5 text-blue-600" />
          </div>
          <span className="text-sm font-medium text-foreground">My Calendar</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/appointments')}
          className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-card p-5 transition-all hover:shadow-soft hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50">
            <CalendarDays className="h-5 w-5 text-emerald-600" />
          </div>
          <span className="text-sm font-medium text-foreground">My Appointments</span>
        </button>
      </div>
    </div>
  );
}
