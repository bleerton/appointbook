import React, { useState } from 'react';
import { addDays, subDays } from 'date-fns';
import { CalendarHeader } from './CalendarHeader';
import { CalendarGrid } from './CalendarGrid'; // We will create this next
import type { Appointment, Service, AppointmentStatus } from '@/types';


interface CalendarViewProps {
    currentDate: Date;
    onDateChange: (date: Date) => void;
    appointments: Appointment[];
    services: Service[];
    onAppointmentClick?: (appointment: Appointment) => void;
    onSlotClick?: (date: Date) => void;
}

export function CalendarView({
    currentDate,
    onDateChange,
    appointments,
    services,
    onAppointmentClick,
    onSlotClick
}: CalendarViewProps) {
    // const [currentDate, setCurrentDate] = useState(new Date()); // Controlled now
    const [viewMode, setViewMode] = useState<'list' | 'calendar'>('calendar');

    // Filter states
    const [statusFilter, setStatusFilter] = useState<AppointmentStatus[]>([]);
    const [serviceFilter, setServiceFilter] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    // Apply filters internally
    const filteredAppointments = React.useMemo(() => {
        return appointments.filter((apt) => {
            if (statusFilter.length > 0 && !statusFilter.includes(apt.status)) return false;
            if (serviceFilter.length > 0 && !serviceFilter.includes(apt.service?.id || '')) return false; // Safe check
            if (searchQuery && !apt.client?.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        });
    }, [appointments, statusFilter, serviceFilter, searchQuery]);

    const handlePrevClick = () => {
        onDateChange(subDays(currentDate, 1));
    };

    const handleNextClick = () => {
        onDateChange(addDays(currentDate, 1));
    };

    // Placeholder for handleClearFilters, assuming it will be defined elsewhere or removed if not needed
    const handleClearFilters = () => {
        setStatusFilter([]);
        setServiceFilter([]);
        setSearchQuery('');
    };

    return (
        <div className="flex flex-col h-full bg-background">
            <CalendarHeader
                currentDate={currentDate}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onPrevDate={handlePrevClick}
                onNextDate={handleNextClick}
                onToday={() => onDateChange(new Date())}
                services={services}
                statusFilter={statusFilter}
                serviceFilter={serviceFilter}
                searchQuery={searchQuery}
                onStatusFilterChange={setStatusFilter}
                onServiceFilterChange={setServiceFilter}
                onSearchChange={setSearchQuery}
                onClearAll={handleClearFilters}
            />

            <div className="flex-1 overflow-hidden p-4">
                {viewMode === 'calendar' ? (
                    <CalendarGrid
                        currentDate={currentDate}
                        appointments={filteredAppointments}
                        startHour={8}
                        endHour={18}
                        onAppointmentClick={onAppointmentClick}
                        onSlotClick={onSlotClick}
                    />
                ) : (
                    <div className="p-4 text-center">List View Coming Soon</div>
                )}
            </div>
        </div>
    );
}
