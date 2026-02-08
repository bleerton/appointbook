import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BookingProgress } from '@/components/booking/BookingProgress';
import { ServiceSelector } from '@/components/booking/ServiceSelector';
import { DateTimePicker } from '@/components/booking/DateTimePicker';
import { ClientDetailsForm } from '@/components/booking/ClientDetailsForm';
import { BookingSummary } from '@/components/booking/BookingSummary';
import {
  getBusinessBySlug,
  getPublicServices,
  getPublicSlots,
  createBooking,
} from '@/api/booking.api';
import type { PublicBusiness, Service, DaySlots } from '@/types';
import { AlertCircle, ChevronLeft } from 'lucide-react';
import '@/styles/booking.css';

const STEPS = ['Service', 'Schedule', 'Details', 'Confirm'];

export function BookingPage() {
  const { businessSlug } = useParams<{ businessSlug: string }>();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [business, setBusiness] = useState<PublicBusiness | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [slots, setSlots] = useState<DaySlots[]>([]);

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientDetails, setClientDetails] = useState({
    phone: '',
    name: '',
    email: '',
    notes: '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBusiness() {
      if (!businessSlug) return;

      try {
        setIsLoading(true);
        setError(null);
        const businessData = await getBusinessBySlug(businessSlug);

        if (!businessData.isActive) {
          setError('This business is currently not accepting bookings.');
          return;
        }

        setBusiness(businessData);
        const servicesData = await getPublicServices(businessData.id);
        setServices(servicesData);
      } catch (err: any) {
        if (err.response?.status === 404) {
          setError('Business not found.');
        } else {
          setError('Failed to load business information. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadBusiness();
  }, [businessSlug]);

  useEffect(() => {
    async function loadSlots() {
      if (!business || !selectedService) return;

      try {
        setIsSlotsLoading(true);
        const today = new Date().toISOString().split('T')[0];
        const slotsData = await getPublicSlots(
          business.id,
          today,
          selectedService.id,
          14
        );
        setSlots(slotsData);
      } catch {
        // Slots failed to load - picker will show empty
      } finally {
        setIsSlotsLoading(false);
      }
    }

    loadSlots();
  }, [business, selectedService]);

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setSelectedDate('');
    setSelectedTime('');
  };

  const handleSubmit = async () => {
    if (!business || !selectedService || !selectedDate || !selectedTime || !clientDetails.phone || !clientDetails.name) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      // Normalize phone number to E.164 format (+383 default country code)
      // Remove all non-digits and +
      let cleaned = clientDetails.phone.replace(/[^\d+]/g, '');

      // If it already starts with +, remove it for now
      if (cleaned.startsWith('+')) {
        cleaned = cleaned.substring(1);
      }

      // If starts with 0, remove it (for local formats like 049646292)
      if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
      }

      // If starts with +383 already, use it; otherwise prepend +383
      let normalizedPhone: string;
      if (cleaned.startsWith('383')) {
        normalizedPhone = `+${cleaned}`;
      } else {
        normalizedPhone = `+383${cleaned}`;
      }

      // Build booking data - only include email if provided
      const bookingData: any = {
        businessId: business.id,
        serviceId: selectedService.id,
        date: selectedDate,
        startTime: selectedTime,
        phone: normalizedPhone,
        name: clientDetails.name.trim(),
        notes: clientDetails.notes.trim() || undefined,
      };

      // Only include email if it's provided (not empty)
      if (clientDetails.email.trim()) {
        bookingData.email = clientDetails.email.trim();
      }

      const appointment = await createBooking(bookingData);

      // Refresh slots to reflect the newly booked appointment
      if (business && selectedService) {
        try {
          const today = new Date().toISOString().split('T')[0];
          const updatedSlots = await getPublicSlots(
            business.id,
            today,
            selectedService.id,
            14
          );
          setSlots(updatedSlots);
        } catch {
          // Refresh failed - not critical since we're navigating away
        }
      }

      navigate(`/book/${businessSlug}/confirmation/${appointment.id}`);
    } catch (err: any) {
      let errorMessage = 'Failed to create booking. Please try again.';

      // Check for slot conflict (someone else booked it)
      if (err.response?.status === 409 ||
          err.response?.data?.error?.toLowerCase().includes('not available') ||
          err.response?.data?.error?.toLowerCase().includes('already booked')) {
        errorMessage = 'This time slot was just booked by someone else. Please select a different time.';
        // Reset the selected time so user has to pick again
        setSelectedTime('');
        // Refresh slots to show updated availability
        if (business && selectedService) {
          try {
            const today = new Date().toISOString().split('T')[0];
            const updatedSlots = await getPublicSlots(
              business.id,
              today,
              selectedService.id,
              14
            );
            setSlots(updatedSlots);
          } catch {
            // Refresh failed after conflict - error message already shown
          }
        }
      } else if (err.response?.data?.details) {
        // Validation error with details
        const details = err.response.data.details;
        errorMessage = details.map((d: any) => `${d.field}: ${d.message}`).join(', ');
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }

      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isStepValid = (stepNum: number): boolean => {
    switch (stepNum) {
      case 1:
        return !!selectedService;
      case 2:
        return !!selectedDate && !!selectedTime;
      case 3:
        return !!clientDetails.phone && !!clientDetails.name;
      case 4:
        return true;
      default:
        return false;
    }
  };

  if (isLoading) {
    return (
      <div className="booking-container">
        <div className="booking-inner">
          <div className="booking-skeleton" style={{ height: '200px', marginBottom: '24px' }} />
          <div className="booking-skeleton" style={{ height: '120px', marginBottom: '24px' }} />
          <div className="booking-skeleton" style={{ height: '120px' }} />
        </div>
      </div>
    );
  }

  if (error && !business) {
    return (
      <div className="booking-container">
        <div className="booking-inner" style={{ justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <AlertCircle style={{ width: '48px', height: '48px', margin: '0 auto 16px', color: 'var(--booking-error)' }} />
            <h2 className="booking-title">{error}</h2>
            <p className="booking-subtitle">Please check the business URL or try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-container">
      {/* Business name and back button - outside content */}
      {business && (
        <>
          {/* Back button - top left */}
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="booking-back-button"
              title="Go back"
            >
              <ChevronLeft size={18} />
            </button>
          )}

          {/* Business name - top center */}
          <div className="booking-business-header">
            {business.name}
          </div>
        </>
      )}

      <div className="booking-inner">
        {error && (
          <div className="booking-error-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
            {error.includes('booked by someone else') && (
              <button
                onClick={async () => {
                  try {
                    const today = new Date().toISOString().split('T')[0];
                    const slotsData = await getPublicSlots(
                      business!.id,
                      today,
                      selectedService?.id,
                      14
                    );
                    setSlots(slotsData);
                    setError(null);
                    setStep(2);
                  } catch {
                    // Refresh failed - user can try again
                  }
                }}
                style={{
                  background: 'var(--booking-primary)',
                  color: 'white',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  marginLeft: '12px',
                  transition: 'opacity 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
              >
                Refresh Times
              </button>
            )}
          </div>
        )}

        {business && (
          <>

            {/* Progress indicator */}
            <BookingProgress currentStep={step} steps={STEPS} />

            {/* Step 1: Service Selection */}
            {step === 1 && (
              <div className="booking-animate">
                <h2 className="booking-title">Choose a Service</h2>
                <p className="booking-subtitle">Select the service you'd like to book</p>
                <ServiceSelector
                  services={services}
                  selectedService={selectedService}
                  onSelect={handleServiceSelect}
                />
                <button
                  onClick={() => setStep(2)}
                  disabled={!isStepValid(1)}
                  className="booking-btn booking-btn-primary booking-btn-full"
                >
                  Continue
                </button>
              </div>
            )}

            {/* Step 2: Date & Time Selection */}
            {step === 2 && selectedService && (
              <div className="booking-animate">
                <h2 className="booking-title">Pick a Time</h2>
                <p className="booking-subtitle">Choose your preferred date and time</p>
                <DateTimePicker
                  slots={slots}
                  isLoading={isSlotsLoading}
                  selectedDate={selectedDate}
                  selectedTime={selectedTime}
                  onDateSelect={setSelectedDate}
                  onTimeSelect={setSelectedTime}
                />
                <button
                  onClick={() => setStep(3)}
                  disabled={!isStepValid(2)}
                  className="booking-btn booking-btn-primary booking-btn-full"
                >
                  Continue
                </button>
              </div>
            )}

            {/* Step 3: Client Details */}
            {step === 3 && (
              <div className="booking-animate">
                <h2 className="booking-title">Your Details</h2>
                <p className="booking-subtitle">We need a few details to confirm your booking</p>
                <ClientDetailsForm
                  clientDetails={clientDetails}
                  onChange={(field, value) =>
                    setClientDetails({ ...clientDetails, [field]: value })
                  }
                />
                <button
                  onClick={() => setStep(4)}
                  disabled={!isStepValid(3)}
                  className="booking-btn booking-btn-primary booking-btn-full"
                >
                  Review
                </button>
              </div>
            )}

            {/* Step 4: Confirmation */}
            {step === 4 && selectedService && (
              <div className="booking-animate">
                <h2 className="booking-title">Confirm Booking</h2>
                <p className="booking-subtitle">Review and confirm your appointment details</p>
                <BookingSummary
                  service={selectedService}
                  date={selectedDate}
                  time={selectedTime}
                  clientDetails={clientDetails}
                  business={business}
                />
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="booking-btn booking-btn-primary booking-btn-full"
                  style={{ marginBottom: '12px' }}
                >
                  {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="booking-btn booking-btn-secondary booking-btn-full"
                >
                  Back
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
