import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { CalendarView } from '@/components/calendar/CalendarView';
import { AppointmentQuickActionPopover } from '@/components/appointments/AppointmentQuickActionPopover';
import { AppointmentModal } from '@/components/appointments/AppointmentModal';
import * as appointmentsApi from '@/api/appointments.api';
import * as servicesApi from '@/api/services.api';
import type { Appointment, Service } from '@/types';

export function CalendarPage() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  // Quick action states
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [quickActionOpen, setQuickActionOpen] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  // Create appointment states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedSlotDate, setSelectedSlotDate] = useState<Date | undefined>(undefined);
  const [selectedSlotTime, setSelectedSlotTime] = useState<string | undefined>(undefined);

  useEffect(() => {
    loadData();
  }, [currentDate]);

  async function loadData() {
    try {
      const [appointmentsResponse, servicesData] = await Promise.all([
        appointmentsApi.getAppointments({ limit: 200 }),
        servicesApi.getServices(),
      ]);
      setAppointments(appointmentsResponse.data);
      setServices(servicesData);
    } catch {
      // Data load failed - calendar will show empty
    }
  }

  const handleAppointmentClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setQuickActionOpen(true);
  };

  const handleSlotClick = (date: Date) => {
    if (date < new Date()) {
      return;
    }
    // Set the selected slot info and open modal
    setSelectedSlotDate(date);
    setSelectedSlotTime(format(date, 'HH:mm'));
    setCreateModalOpen(true);
  };

  const handleQuickAction = useCallback(async (action: string, appointmentId: string) => {
    setActionInProgress(appointmentId);
    try {
      switch (action) {
        case 'approve': await appointmentsApi.approveAppointment(appointmentId); break;
        case 'reject': await appointmentsApi.rejectAppointment(appointmentId); break;
        case 'complete': await appointmentsApi.updateAppointment(appointmentId, { status: 'COMPLETED' }); break;
        case 'cancel': await appointmentsApi.cancelAppointment(appointmentId); break;
        case 'no_show': await appointmentsApi.updateAppointment(appointmentId, { status: 'NO_SHOW' }); break;
      }
      await loadData();
      setQuickActionOpen(false);
    } catch {
      // Action failed silently
    } finally {
      setActionInProgress(null);
    }
  }, []
  );

  return (
    <div className="h-[calc(100vh-theme(spacing.24))] flex flex-col">
      <CalendarView
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        appointments={appointments}
        services={services}
        onAppointmentClick={handleAppointmentClick}
        onSlotClick={handleSlotClick}
      />

      {/* Quick Action Popover */}
      {selectedAppointment && (
        <AppointmentQuickActionPopover
          appointment={selectedAppointment}
          open={quickActionOpen}
          onClose={() => {
            setQuickActionOpen(false);
            setSelectedAppointment(null);
          }}
          onApprove={(id) => handleQuickAction('approve', id)}
          onReject={(id) => handleQuickAction('reject', id)}
          onComplete={(id) => handleQuickAction('complete', id)}
          onCancel={(id) => handleQuickAction('cancel', id)}
          onNoShow={(id) => handleQuickAction('no_show', id)}
          onViewDetails={() => {
            navigate('/appointments');
            setQuickActionOpen(false);
          }}
          actionInProgress={actionInProgress}
        />
      )}

      {/* Create Appointment Modal */}
      <AppointmentModal
        open={createModalOpen}
        initialDate={selectedSlotDate}
        initialTime={selectedSlotTime}
        onClose={() => {
          setCreateModalOpen(false);
          setSelectedSlotDate(undefined);
          setSelectedSlotTime(undefined);
        }}
        onSuccess={async () => {
          await loadData();
          setCreateModalOpen(false);
          setSelectedSlotDate(undefined);
          setSelectedSlotTime(undefined);
        }}
      />
    </div>
  );
}
