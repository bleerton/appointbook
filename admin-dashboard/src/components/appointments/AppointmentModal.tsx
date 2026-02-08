import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { TimeSlotPicker } from './TimeSlotPicker';
import { cn } from '@/lib/utils';
import type { Client, Service, DaySlots } from '@/types';
import * as appointmentsApi from '@/api/appointments.api';
import * as clientsApi from '@/api/clients.api';
import * as servicesApi from '@/api/services.api';

interface AppointmentModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialDate?: Date;
  initialTime?: string;
}

export function AppointmentModal({
  open,
  onClose,
  onSuccess,
  initialDate,
  initialTime,
}: AppointmentModalProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [slots, setSlots] = useState<DaySlots[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedClient, setSelectedClient] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(initialDate);
  const [selectedTime, setSelectedTime] = useState<string>(initialTime || '');
  const [notes, setNotes] = useState('');

  // Reset or initialize state when opening
  useEffect(() => {
    if (open) {
      loadData();
      if (initialDate) setSelectedDate(initialDate);
      if (initialTime) setSelectedTime(initialTime);
    } else {
      // Reset local state when closed, unless we want to persist (usually resetting is safer)
      if (!initialDate) setSelectedDate(undefined);
      if (!initialTime) setSelectedTime('');
      setSelectedClient('');
      setSelectedService('');
      setNotes('');
    }
  }, [open, initialDate, initialTime]);

  // Load slots only if we need to pick a time (i.e. not pre-filled) OR if date changed manually
  useEffect(() => {
    // If we have initial time and the date matches initial, we might not strictly need slots, 
    // but loading them validates availability. For now, let's load if date/service selected to be safe.
    if (selectedDate && selectedService) {
      loadSlots();
    }
  }, [selectedDate, selectedService]);

  async function loadData() {
    try {
      const [clientsResponse, servicesData] = await Promise.all([
        clientsApi.getClients(),
        servicesApi.getServices(),
      ]);
      setClients(clientsResponse.data);
      setServices(servicesData);
    } catch {
      // Data load failed - dropdowns will be empty
    }
  }

  async function loadSlots() {
    if (!selectedDate || !selectedService) return;
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const data = await appointmentsApi.getAvailableSlots(dateStr, selectedService);
      setSlots(data);
    } catch {
      // Slots failed to load
    }
  }

  async function handleSubmit() {
    if (!selectedClient || !selectedService || !selectedDate || !selectedTime) {
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      // Use format from date-fns to create 'yyyy-MM-dd' string based on local time.
      const dateStr = format(selectedDate, 'yyyy-MM-dd');

      await appointmentsApi.createAppointment({
        clientId: selectedClient,
        serviceId: selectedService,
        date: dateStr,
        startTime: selectedTime,
        notes: notes || undefined,
      });
      onSuccess();
      handleClose();
    } catch (err: any) {
      const message =
        err?.response?.data?.error ||
        err?.message ||
        'Failed to create appointment. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleClose() {
    // Resetting is handled by useEffect on open change mostly, but good to have explicit clear
    if (!initialDate) setSelectedDate(undefined);
    if (!initialTime) setSelectedTime('');
    setSelectedClient('');
    setSelectedService('');
    setNotes('');
    setSlots([]);
    setError(null);
    onClose();
  }

  const currentSlots = slots[0]?.slots || [];
  const isPreselected = !!(initialDate && initialTime);

  return (
    <Dialog open={open} onOpenChange={(val) => !val && handleClose()}>
      <DialogContent className="max-w-[95vw] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Appointment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* If preselected, show valid summary instead of pickers */}
          {isPreselected ? (
            <div className="bg-muted/30 p-3 rounded-lg border border-border/50 flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Time Slot Selected</span>
              <div className="flex items-center gap-2 font-medium text-foreground">
                <CalendarIcon className="h-4 w-4 text-blue-500" />
                <span>{selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                <span className="text-muted-foreground mx-1">•</span>
                <span>{selectedTime}</span>
              </div>
            </div>
          ) : (
            /* Normal Date Picker if not preselected */
            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !selectedDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <div className="space-y-2">
            <Label>Client</Label>
            <Select value={selectedClient} onValueChange={setSelectedClient}>
              <SelectTrigger>
                <SelectValue placeholder="Select client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name} ({client.phone})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Service</Label>
            <Select value={selectedService} onValueChange={setSelectedService}>
              <SelectTrigger>
                <SelectValue placeholder="Select service" />
              </SelectTrigger>
              <SelectContent>
                {services.map((service) => (
                  <SelectItem key={service.id} value={service.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: service.color }}
                      />
                      {service.name} ({service.duration} min)
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Time Picker - Show only if NOT preselected AND Date/Service are chosen */}
          {!isPreselected && selectedDate && selectedService && (
            <div className="space-y-2">
              <Label>Time</Label>
              <TimeSlotPicker
                slots={currentSlots}
                selectedTime={selectedTime}
                onSelect={setSelectedTime}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes..."
            />
          </div>
        </div>

        {error && (
          <div className="rounded-md bg-destructive/10 border border-destructive/20 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              isLoading ||
              !selectedClient ||
              !selectedService ||
              !selectedDate ||
              !selectedTime
            }
            className="w-full sm:w-auto"
          >
            {isLoading ? 'Creating...' : 'Create Appointment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
