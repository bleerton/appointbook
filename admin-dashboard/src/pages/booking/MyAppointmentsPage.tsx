import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { formatDate, formatTime, formatCurrency } from '@/lib/utils';
import {
  getBusinessBySlug,
  getClientAppointments,
  cancelClientAppointment,
} from '@/api/booking.api';
import type { PublicBusiness, Appointment, AppointmentStatus } from '@/types';
import {
  AlertCircle,
  Calendar,
  Clock,
  ArrowLeft,
  Search,
  X,
  Phone,
  Loader2,
  CalendarX,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from 'lucide-react';

function getStatusConfig(status: AppointmentStatus) {
  switch (status) {
    case 'CONFIRMED':
      return {
        label: 'Confirmed',
        icon: CheckCircle,
        bg: 'bg-emerald-50 dark:bg-emerald-900/20',
        text: 'text-emerald-600 dark:text-emerald-400',
        border: 'border-emerald-100 dark:border-emerald-800/30',
      };
    case 'PENDING':
      return {
        label: 'Pending',
        icon: AlertTriangle,
        bg: 'bg-amber-50 dark:bg-amber-900/20',
        text: 'text-amber-600 dark:text-amber-400',
        border: 'border-amber-100 dark:border-amber-800/30',
      };
    case 'CANCELLED':
      return {
        label: 'Cancelled',
        icon: XCircle,
        bg: 'bg-rose-50 dark:bg-rose-900/20',
        text: 'text-rose-500 dark:text-rose-400',
        border: 'border-rose-100 dark:border-rose-800/30',
      };
    case 'COMPLETED':
      return {
        label: 'Completed',
        icon: CheckCircle,
        bg: 'bg-gray-50 dark:bg-gray-800/30',
        text: 'text-gray-500 dark:text-gray-400',
        border: 'border-gray-100 dark:border-gray-700/30',
      };
    case 'NO_SHOW':
      return {
        label: 'No Show',
        icon: AlertTriangle,
        bg: 'bg-orange-50 dark:bg-orange-900/20',
        text: 'text-orange-500 dark:text-orange-400',
        border: 'border-orange-100 dark:border-orange-800/30',
      };
    default:
      return {
        label: status,
        icon: AlertCircle,
        bg: 'bg-gray-50 dark:bg-gray-800/30',
        text: 'text-gray-500 dark:text-gray-400',
        border: 'border-gray-100 dark:border-gray-700/30',
      };
  }
}

export function MyAppointmentsPage() {
  const { businessSlug } = useParams<{ businessSlug: string }>();

  const [business, setBusiness] = useState<PublicBusiness | null>(null);
  const [phone, setPhone] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadBusiness() {
      if (!businessSlug) return;

      try {
        setIsLoading(true);
        const businessData = await getBusinessBySlug(businessSlug);
        setBusiness(businessData);
      } catch (err) {
        setError('Failed to load business information.');
      } finally {
        setIsLoading(false);
      }
    }

    loadBusiness();
  }, [businessSlug]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business || !phone.trim()) return;

    try {
      setIsSearching(true);
      setError(null);
      const data = await getClientAppointments(phone.trim(), business.id);
      setAppointments(data);
      setHasSearched(true);
    } catch (err: any) {
      setError('Failed to find appointments. Please check your phone number.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleCancel = async (appointmentId: string) => {
    if (!business || !phone.trim()) return;

    const confirmed = window.confirm(
      'Are you sure you want to cancel this appointment?'
    );
    if (!confirmed) return;

    try {
      setCancellingId(appointmentId);
      await cancelClientAppointment(phone.trim(), appointmentId, business.id);
      const data = await getClientAppointments(phone.trim(), business.id);
      setAppointments(data);
    } catch (err: any) {
      const message = err.response?.data?.error || 'Failed to cancel appointment.';
      alert(message);
    } finally {
      setCancellingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="booking-page flex items-center justify-center">
        <div className="text-center booking-animate">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-white dark:bg-[hsl(20,12%,13%)] shadow-lg flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 animate-spin" />
          </div>
          <p className="text-[hsl(20,15%,40%)] dark:text-[hsl(40,20%,75%)] font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="booking-page flex items-center justify-center p-6">
        <div className="booking-card max-w-md w-full p-10 text-center booking-animate">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-rose-500 dark:text-rose-400" />
          </div>
          <h2 className="booking-display text-2xl text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,92%)] mb-3">
            Business Not Found
          </h2>
          <p className="text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)]">{error}</p>
        </div>
      </div>
    );
  }

  const upcomingAppointments = appointments.filter(
    (a) => a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && a.status !== 'NO_SHOW'
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === 'CANCELLED' || a.status === 'COMPLETED' || a.status === 'NO_SHOW'
  );

  return (
    <div className="booking-page">
      <div className="booking-container max-w-xl">
        {/* Back Link */}
        <Link
          to={`/book/${businessSlug}`}
          className="inline-flex items-center gap-2 text-sm text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)] hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors mb-6 booking-animate"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Booking
        </Link>

        <div className="booking-card p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-10 booking-animate">
            <h1 className="booking-display text-3xl text-[hsl(20,20%,12%)] dark:text-[hsl(40,20%,95%)] mb-2">
              My Appointments
            </h1>
            <p className="text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)]">
              {business.name}
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="booking-animate booking-animate-delay-1">
            <label className="flex items-center gap-2 text-sm font-medium text-[hsl(20,20%,25%)] dark:text-[hsl(40,20%,85%)] mb-3">
              <div className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              Enter your phone number
            </label>
            <div className="flex gap-3">
              <input
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="booking-input flex-1"
              />
              <button
                type="submit"
                disabled={isSearching || !phone.trim()}
                className="btn-booking px-6 flex items-center justify-center"
              >
                {isSearching ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
              </button>
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="mt-5 p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800/30 text-rose-600 dark:text-rose-400 text-sm booking-animate">
              {error}
            </div>
          )}

          {/* Results */}
          {hasSearched && (
            <div className="mt-10 space-y-8 booking-animate booking-animate-delay-2">
              {appointments.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[hsl(40,25%,96%)] dark:bg-[hsl(20,10%,14%)] flex items-center justify-center">
                    <CalendarX className="w-7 h-7 text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)]" />
                  </div>
                  <p className="text-lg text-[hsl(20,15%,35%)] dark:text-[hsl(40,20%,75%)]">
                    No appointments found
                  </p>
                  <p className="text-sm text-[hsl(20,10%,55%)] dark:text-[hsl(20,10%,50%)] mt-2">
                    We couldn't find any appointments for this phone number
                  </p>
                </div>
              ) : (
                <>
                  {/* Upcoming */}
                  {upcomingAppointments.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-[hsl(20,20%,30%)] dark:text-[hsl(40,20%,80%)] uppercase tracking-wider mb-4">
                        Upcoming
                      </h3>
                      <div className="space-y-4">
                        {upcomingAppointments.map((appointment, index) => (
                          <AppointmentCard
                            key={appointment.id}
                            appointment={appointment}
                            onCancel={() => handleCancel(appointment.id)}
                            isCancelling={cancellingId === appointment.id}
                            index={index}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Past */}
                  {pastAppointments.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold text-[hsl(20,10%,55%)] dark:text-[hsl(20,10%,50%)] uppercase tracking-wider mb-4">
                        Past
                      </h3>
                      <div className="space-y-4 opacity-60">
                        {pastAppointments.map((appointment, index) => (
                          <AppointmentCard
                            key={appointment.id}
                            appointment={appointment}
                            isPast
                            index={index}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface AppointmentCardProps {
  appointment: Appointment;
  onCancel?: () => void;
  isCancelling?: boolean;
  isPast?: boolean;
  index?: number;
}

function AppointmentCard({
  appointment,
  onCancel,
  isCancelling,
  isPast,
  index = 0,
}: AppointmentCardProps) {
  const statusConfig = getStatusConfig(appointment.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div
      className="p-5 rounded-2xl border border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,20%)] bg-white dark:bg-[hsl(20,12%,13%)] booking-animate"
      style={{ animationDelay: `${0.3 + index * 0.05}s` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          {/* Service color */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${appointment.service.color}12` }}
          >
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: appointment.service.color }}
            />
          </div>

          <div className="flex-1 min-w-0">
            {/* Service name */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,92%)] truncate">
                {appointment.service.name}
              </span>
            </div>

            {/* Status badge */}
            <div
              className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 mt-2 text-xs font-medium rounded-full',
                statusConfig.bg,
                statusConfig.text
              )}
            >
              <StatusIcon className="w-3 h-3" />
              {statusConfig.label}
            </div>

            {/* Date & time */}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)]">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(appointment.date)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>{formatTime(appointment.startTime)}</span>
              </div>
            </div>

            {/* Price */}
            <p className="text-sm font-semibold text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,85%)] mt-3">
              {formatCurrency(appointment.service.price)}
            </p>
          </div>
        </div>

        {/* Cancel button */}
        {!isPast && onCancel && appointment.status !== 'CANCELLED' && (
          <button
            onClick={onCancel}
            disabled={isCancelling}
            className="p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
            title="Cancel appointment"
          >
            {isCancelling ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <X className="w-5 h-5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
