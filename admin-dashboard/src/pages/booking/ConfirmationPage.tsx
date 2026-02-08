import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { formatDate, formatTime, formatCurrency } from '@/lib/utils';
import { getBusinessBySlug } from '@/api/booking.api';
import type { PublicBusiness, Appointment } from '@/types';
import { Check, Calendar, Clock, MapPin, AlertCircle, Plus, CalendarCheck, Loader2 } from 'lucide-react';

interface LocationState {
  appointment?: Appointment;
  business?: PublicBusiness;
}

// Confetti component
function Confetti() {
  const colors = ['#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6'];
  const confetti = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    color: colors[Math.floor(Math.random() * colors.length)],
    size: Math.random() * 8 + 4,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {confetti.map((c) => (
        <div
          key={c.id}
          className="confetti"
          style={{
            left: `${c.left}%`,
            animationDelay: `${c.delay}s`,
            backgroundColor: c.color,
            width: c.size,
            height: c.size,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  );
}

export function ConfirmationPage() {
  const { businessSlug } = useParams<{
    businessSlug: string;
    appointmentId: string;
  }>();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const [business, setBusiness] = useState<PublicBusiness | null>(state?.business || null);
  const [appointment] = useState<Appointment | null>(state?.appointment || null);
  const [isLoading, setIsLoading] = useState(!state?.business);
  const [error, setError] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    // Hide confetti after 3 seconds
    const timer = setTimeout(() => setShowConfetti(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (state?.business && state?.appointment) {
      setIsLoading(false);
      return;
    }

    async function loadBusiness() {
      if (!businessSlug) return;

      try {
        setIsLoading(true);
        const businessData = await getBusinessBySlug(businessSlug);
        setBusiness(businessData);
      } catch (err: any) {
        setError('Failed to load business information.');
      } finally {
        setIsLoading(false);
      }
    }

    loadBusiness();
  }, [businessSlug, state]);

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

  if (error || !business) {
    return (
      <div className="booking-page flex items-center justify-center p-6">
        <div className="booking-card max-w-md w-full p-10 text-center booking-animate">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-rose-50 dark:bg-rose-900/20 flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-rose-500 dark:text-rose-400" />
          </div>
          <h2 className="booking-display text-2xl text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,92%)] mb-3">
            Unable to Load
          </h2>
          <p className="text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)] mb-6">{error}</p>
          <Link to={`/book/${businessSlug}`} className="btn-booking inline-flex items-center gap-2">
            Back to Booking
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      {showConfetti && <Confetti />}

      <div className="booking-container max-w-lg">
        <div className="booking-card p-8 md:p-10 text-center">
          {/* Success Icon */}
          <div className="relative inline-block mb-8">
            <div className="absolute inset-0 rounded-full bg-emerald-400/30 blur-xl scale-150 animate-pulse" />
            <div className="success-icon relative w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
              <Check className="w-10 h-10 text-white" strokeWidth={3} />
            </div>
          </div>

          {/* Title */}
          <h1 className="booking-display text-3xl md:text-4xl text-[hsl(20,20%,12%)] dark:text-[hsl(40,20%,95%)] mb-3 booking-animate booking-animate-delay-1">
            Booking Confirmed
          </h1>
          <p className="text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)] booking-animate booking-animate-delay-2">
            Your appointment has been successfully scheduled
          </p>

          {/* Appointment Details */}
          {appointment && (
            <div className="mt-10 booking-animate booking-animate-delay-3">
              <div className="rounded-2xl border border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,20%)] bg-white dark:bg-[hsl(20,12%,13%)] overflow-hidden text-left">
                {/* Service */}
                <div className="p-5 border-b border-[hsl(40,15%,94%)] dark:border-[hsl(20,10%,18%)]">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${appointment.service.color}12` }}
                    >
                      <div
                        className="w-5 h-5 rounded-full"
                        style={{ backgroundColor: appointment.service.color }}
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-lg text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,92%)]">
                        {appointment.service.name}
                      </p>
                      <p className="text-sm text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)]">
                        {appointment.service.duration} min · {formatCurrency(appointment.service.price)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Date, Time, Location */}
                <div className="p-5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,85%)]">
                      {formatDate(appointment.date)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,85%)]">
                      {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                    </span>
                  </div>

                  {business.address && (
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[hsl(40,30%,96%)] dark:bg-[hsl(20,10%,14%)] flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-[hsl(20,10%,50%)] dark:text-[hsl(20,10%,55%)]" />
                      </div>
                      <span className="text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,85%)]">
                        {business.address}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Info Note */}
              <div className="mt-5 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Save your phone number <strong className="font-semibold">{appointment.client.phone}</strong> to manage your appointments.
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-10 space-y-3 booking-animate booking-animate-delay-4">
            <Link
              to={`/book/${businessSlug}`}
              className="btn-booking w-full flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Book Another Appointment
            </Link>
            <Link
              to={`/book/${businessSlug}/my-appointments`}
              className="btn-booking-outline w-full flex items-center justify-center gap-2"
            >
              <CalendarCheck className="w-4 h-4" />
              View My Appointments
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
