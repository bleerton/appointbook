import React from 'react';
import { Clock, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Appointment, AppointmentStatus } from '@/types';
import { format } from 'date-fns';

interface AppointmentCardProps {
    appointment: Appointment;
    style?: React.CSSProperties;
    onClick?: (appointment: Appointment) => void;
}

const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
        case 'COMPLETED':
            return 'bg-emerald-50 text-emerald-700 border-l-emerald-500';
        case 'CONFIRMED':

        case 'IN_PROGRESS':
            return 'bg-blue-50 text-blue-700 border-l-blue-500';
        case 'CANCELLED':
        case 'NO_SHOW':
            return 'bg-red-50 text-red-700 border-l-red-500';
        case 'PENDING':
        default:
            return 'bg-amber-50 text-amber-700 border-l-amber-500';
    }
};

const getStatusBadgeStyle = (status: AppointmentStatus) => {
    switch (status) {
        case 'COMPLETED':
            return 'bg-emerald-100/50 text-emerald-700';
        case 'CONFIRMED': // Scheduled in design
            return 'bg-blue-100/50 text-blue-700';
        case 'CANCELLED':
            return 'bg-red-100/50 text-red-700';
        default:
            return 'bg-amber-100/50 text-amber-700';
    }
};

const getStatusLabel = (status: AppointmentStatus) => {
    if (status === 'CONFIRMED') return 'Scheduled';
    // Make first letter uppercase + rest lower
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase().replace('_', ' ');
};

const getStatusIcon = (status: AppointmentStatus) => {
    switch (status) {
        case 'COMPLETED':
            return <CheckCircle2 className="w-3 h-3 mr-1.5" />;
        case 'CANCELLED':
        case 'NO_SHOW':
            return <XCircle className="w-3 h-3 mr-1.5" />;
        case 'CONFIRMED':
            return <Clock className="w-3 h-3 mr-1.5" />;
        default:
            return <AlertCircle className="w-3 h-3 mr-1.5" />;
    }
};

export function AppointmentCard({ appointment, style, onClick }: AppointmentCardProps) {
    // Safe date parsing in case strings are passed
    const start = typeof appointment.startTime === 'string' && appointment.startTime.includes(':')
        ? appointment.startTime
        : format(new Date(appointment.startTime), 'HH:mm');

    const end = typeof appointment.endTime === 'string' && appointment.endTime.includes(':')
        ? appointment.endTime
        : format(new Date(appointment.endTime), 'HH:mm');

    const height = typeof style?.height === 'string' ? parseInt(style.height, 10) : 100;
    const isSmall = height < 60;
    const isVerySmall = height < 40;

    return (
        <div
            className={cn(
                "absolute left-[2px] right-[2px] rounded-r-md border-l-[3px] shadow-sm cursor-pointer hover:shadow-md transition-shadow overflow-hidden flex flex-col",
                isSmall ? "justify-center p-1" : "justify-between p-1.5",
                getStatusColor(appointment.status)
            )}
            style={{
                ...style,
                zIndex: 10,
            }}
            onClick={() => onClick?.(appointment)}
            title={`${start} - ${end} | ${appointment.client?.name || 'Client'}`}
        >
            <div className="flex-1 min-h-0">
                <div className="flex items-center gap-1 font-medium opacity-90 text-[10px] leading-tight">
                    {!isVerySmall && <Clock className="w-3 h-3" />}
                    <span className="tabular-nums">{start} - {end}</span>
                </div>

                <div className={cn(
                    "font-bold truncate leading-tight",
                    isSmall ? "text-xs" : "text-sm"
                )}>
                    {appointment.client?.name || 'Unknown Client'}
                </div>

                {!isSmall && (
                    <div className="opacity-80 truncate text-xs">
                        {appointment.service?.name || 'Appointment'}
                    </div>
                )}
            </div>

            {/* Status Badge */}
            {!isVerySmall && (
                <div
                    className={cn(
                        "mt-0.5 self-start inline-flex items-center rounded-full font-medium w-full sm:w-auto",
                        isSmall ? "px-1.5 py-0 text-[9px] bg-transparent border-0 p-0" : "px-2 py-1 text-[10px] mt-1",
                        !isSmall && getStatusBadgeStyle(appointment.status)
                    )}
                >
                    {isSmall ? (
                        <div className="flex items-center gap-1 opacity-75">
                            {getStatusIcon(appointment.status)}
                            <span>{getStatusLabel(appointment.status)}</span>
                        </div>
                    ) : (
                        <>
                            {getStatusIcon(appointment.status)}
                            {getStatusLabel(appointment.status)}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
