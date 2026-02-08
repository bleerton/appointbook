import { useMemo } from 'react';
import { format, addDays, isSameDay, setHours, setMinutes, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { AppointmentCard } from './AppointmentCard';
import type { Appointment } from '@/types';

// Height in px for each 30-min slot
const SLOT_HEIGHT = 100;
const PIXELS_PER_MINUTE = SLOT_HEIGHT / 30;

interface CalendarGridProps {
    currentDate: Date;
    appointments: Appointment[];
    onAppointmentClick?: (appointment: Appointment) => void;
    onSlotClick?: (date: Date) => void;
    startHour?: number; // e.g. 8
    endHour?: number;   // e.g. 18
}

export function CalendarGrid({
    currentDate,
    appointments,
    onAppointmentClick,
    onSlotClick,
    startHour: propsStartHour = 8,
    endHour: propsEndHour = 18
}: CalendarGridProps) {

    // Rolling days: Start from currentDate, show 5 days
    const weekDays = useMemo(() => {
        return Array.from({ length: 5 }).map((_, i) => addDays(currentDate, i));
    }, [currentDate]);

    // Generate 30-minute time slots
    const timeSlots = useMemo(() => {
        const slots = [];
        for (let i = propsStartHour; i < propsEndHour; i++) {
            slots.push({ hour: i, minute: 0 });
            slots.push({ hour: i, minute: 30 });
        }
        // Add the final hour line
        slots.push({ hour: propsEndHour, minute: 0 });
        return slots;
    }, [propsStartHour, propsEndHour]);



    // Extract YYYY-MM-DD from an ISO date string (handles both "2026-02-10" and "2026-02-10T00:00:00.000Z")
    const getDateStr = (d: string) => d.slice(0, 10);

    // Helper to calculate position
    const getPosition = (appt: Appointment) => {
        const dateStr = getDateStr(appt.date);
        const startDateTime = parseISO(`${dateStr}T${appt.startTime}`);
        const endDateTime = parseISO(`${dateStr}T${appt.endTime}`);

        const startMinutes = (startDateTime.getHours() * 60) + startDateTime.getMinutes();
        const endMinutes = (endDateTime.getHours() * 60) + endDateTime.getMinutes();

        const gridStartMinutes = propsStartHour * 60;

        const topMinutes = startMinutes - gridStartMinutes;
        const durationMinutes = endMinutes - startMinutes;

        const topPx = topMinutes * PIXELS_PER_MINUTE;
        const heightPx = durationMinutes * PIXELS_PER_MINUTE;

        return { top: topPx, height: heightPx };
    };

    return (
        <div className="flex flex-col h-full bg-background rounded-lg shadow-sm border border-border overflow-hidden">
            {/* Header Row: Days */}
            <div className="flex border-b border-border bg-card dark:bg-card">
                {/* Time Column Header */}
                <div className="w-16 flex-shrink-0 border-r border-border bg-muted/30 p-4 text-xs font-medium text-muted-foreground flex items-center justify-center">

                </div>

                {/* Day Columns Header */}
                {weekDays.map((day) => {
                    const isToday = isSameDay(day, new Date());
                    return (
                        <div
                            key={day.toISOString()}
                            className={cn(
                                "flex-1 p-3 text-center border-r border-border min-w-[200px] transition-colors",
                                isToday ? "bg-primary/5 dark:bg-primary/10" : "bg-card dark:bg-card"
                            )}
                        >
                            <div className="text-xs font-medium text-muted-foreground uppercase mb-1">
                                {format(day, 'EEE')} {format(day, 'd')}
                            </div>
                            <div className={cn(
                                "text-sm font-bold",
                                isToday ? "text-primary" : "text-foreground"
                            )}>
                                {isToday ? 'Today' : ''}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Scrollable Grid Area */}
            <div className="flex-1 overflow-y-auto relative custom-scrollbar bg-card dark:bg-card">
                <div className="flex relative" style={{ minHeight: `${timeSlots.length * SLOT_HEIGHT}px` }}>

                    {/* Time Labels Column */}
                    <div className="w-16 flex-shrink-0 border-r border-border bg-card dark:bg-card sticky left-0 z-20">
                        {timeSlots.map((slot, index) => {
                            // Align first label differently to prevent clipping (top aligned instead of centered)
                            const isFirst = index === 0;
                            const transformStyle = isFirst ? 'translateY(0)' : 'translateY(-50%)';
                            const topStyle = isFirst ? '0px' : `${index * SLOT_HEIGHT}px`;

                            return (
                                <div
                                    key={`${slot.hour}-${slot.minute}`}
                                    className={cn(
                                        "absolute w-full text-xs text-muted-foreground text-center",
                                        slot.minute !== 0 && "opacity-50"
                                    )}
                                    style={{ top: topStyle, transform: transformStyle }}
                                >
                                    {format(setMinutes(setHours(new Date(), slot.hour), slot.minute), 'HH:mm')}
                                </div>
                            );
                        })}
                    </div>

                    {/* Grid Body */}
                    <div className="flex-1 flex relative">
                        {/* Background Lines (Absolute) */}
                        <div className="absolute inset-0 w-full z-0 pointer-events-none">
                            {timeSlots.map((slot, index) => (
                                <div
                                    key={`line-${index}`}
                                    className={cn(
                                        "w-full absolute",
                                        slot.minute === 0 ? "border-b border-border/60" : "border-b border-border/40 border-dashed"
                                    )}
                                    style={{ top: `${index * SLOT_HEIGHT}px` }}
                                />
                            ))}
                        </div>

                        {/* Day Columns */}
                        {weekDays.map((day) => {
                            const dayStr = format(day, 'yyyy-MM-dd');
                            const dayAppointments = appointments.filter(appt =>
                                getDateStr(appt.date) === dayStr
                            );

                            return (
                                <div
                                    key={day.toISOString()}
                                    className="flex-1 relative border-r border-border min-w-[200px] z-10 group/day"
                                >
                                    {/* Interactive Slots Overlay */}
                                    {timeSlots.slice(0, -1).map((slot, index) => {
                                        const slotDate = setMinutes(setHours(new Date(day), slot.hour), slot.minute);
                                        return (
                                            <div
                                                key={`slot-${index}`}
                                                className="absolute w-full hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors cursor-pointer group/slot z-10 border-transparent"
                                                style={{ top: `${index * SLOT_HEIGHT}px`, height: `${SLOT_HEIGHT}px` }}
                                                onClick={() => onSlotClick?.(slotDate)}
                                            >
                                                {/* Plus Button on Hover */}
                                                <div className="hidden group-hover/slot:flex absolute inset-0 items-center justify-center pointer-events-none">
                                                    <div className="bg-primary text-primary-foreground rounded-full p-1 shadow-sm transform scale-90 transition-transform">
                                                        <span className="text-xs font-bold w-4 h-4 flex items-center justify-center">+</span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {/* Appointments */}
                                    {dayAppointments.map((appt) => {
                                        const { top, height } = getPosition(appt);
                                        return (
                                            <AppointmentCard
                                                key={appt.id}
                                                appointment={appt}
                                                style={{
                                                    top: `${top}px`,
                                                    height: `${height}px`,
                                                }}
                                                onClick={onAppointmentClick}
                                            />
                                        );
                                    })}

                                    {/* Current Time Indicator */}
                                    {isSameDay(day, new Date()) && (
                                        (() => {
                                            const now = new Date();
                                            const currentMinutes = (now.getHours() * 60) + now.getMinutes();
                                            const startMinutes = propsStartHour * 60;
                                            const endMinutes = propsEndHour * 60;

                                            if (currentMinutes >= startMinutes && currentMinutes <= endMinutes) {
                                                const topPos = (currentMinutes - startMinutes) * PIXELS_PER_MINUTE;

                                                return (
                                                    <div
                                                        className="absolute w-full z-20 flex items-center pointer-events-none"
                                                        style={{ top: `${topPos}px` }}
                                                    >
                                                        <div className="w-2 h-2 rounded-full bg-red-500 -ml-1 animate-pulse shadow-sm"></div>
                                                        <div className="h-[2px] bg-red-500 w-full shadow-sm"></div>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        })()
                                    )}

                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
