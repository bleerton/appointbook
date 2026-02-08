import { ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { CalendarFilters } from './CalendarFilters';
import type { Service, AppointmentStatus } from '@/types';

interface CalendarHeaderProps {
    currentDate: Date;
    viewMode: 'list' | 'calendar';
    onViewModeChange: (mode: 'list' | 'calendar') => void;
    onPrevDate: () => void;
    onNextDate: () => void;
    onToday: () => void;
    // Filter props
    services: Service[];
    statusFilter: AppointmentStatus[];
    serviceFilter: string[];
    searchQuery: string;
    onStatusFilterChange: (statuses: AppointmentStatus[]) => void;
    onServiceFilterChange: (serviceIds: string[]) => void;
    onSearchChange: (query: string) => void;
    onClearAll: () => void;
}

export function CalendarHeader({
    currentDate,
    viewMode,
    onViewModeChange,
    onPrevDate,
    onNextDate,
    services,
    statusFilter,
    serviceFilter,
    searchQuery,
    onStatusFilterChange,
    onServiceFilterChange,
    onSearchChange,
    onClearAll,
}: CalendarHeaderProps) {
    return (
        <div className="flex flex-col gap-4 mb-6">
            {/* Top Row: View Switcher and Actions */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                {/* View Switcher */}
                <div className="flex items-center p-1 bg-muted rounded-lg">
                    <button
                        onClick={() => onViewModeChange('list')}
                        className={cn(
                            "px-4 py-2 text-sm font-medium rounded-md transition-all",
                            viewMode === 'list'
                                ? "bg-background shadow-sm text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        List
                    </button>
                    <button
                        onClick={() => onViewModeChange('calendar')}
                        className={cn(
                            "px-4 py-2 text-sm font-medium rounded-md transition-all",
                            viewMode === 'calendar'
                                ? "bg-background shadow-sm text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        Calendar
                    </button>
                </div>
            </div>

            {/* Second Row: Navigation and Filters */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                {/* Date Navigation */}
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={onPrevDate}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <div className="flex items-center gap-2 px-2">
                        <span className="text-lg font-semibold min-w-[140px] text-center">
                            {format(currentDate, 'MMMM d, yyyy')}
                        </span>
                    </div>

                    <Button variant="outline" size="icon" onClick={onNextDate}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Stats Placeholder - could be dynamic */}
                <div className="text-sm font-medium text-muted-foreground hidden md:block">
                    <span className="text-foreground font-bold">3</span> appointments today
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2 w-full lg:w-auto">
                    <CalendarFilters
                        services={services}
                        statusFilter={statusFilter}
                        serviceFilter={serviceFilter}
                        searchQuery={searchQuery}
                        onStatusFilterChange={onStatusFilterChange}
                        onServiceFilterChange={onServiceFilterChange}
                        onSearchChange={onSearchChange}
                        onClearAll={onClearAll}
                    />

                    <Button variant="ghost" size="icon">
                        <Settings className="h-4 w-4 text-muted-foreground" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
