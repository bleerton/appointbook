import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import type { Service, AppointmentStatus } from '@/types';

interface CalendarFiltersProps {
  services: Service[];
  statusFilter: AppointmentStatus[];
  serviceFilter: string[];
  searchQuery: string;
  onStatusFilterChange: (statuses: AppointmentStatus[]) => void;
  onServiceFilterChange: (serviceIds: string[]) => void;
  onSearchChange: (query: string) => void;
  onClearAll: () => void;
}

const availableStatuses: AppointmentStatus[] = [
  'PENDING',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
];

export function CalendarFilters({
  services,
  statusFilter,
  serviceFilter,
  searchQuery,
  onStatusFilterChange,
  onServiceFilterChange,
  onSearchChange,
  onClearAll,
}: CalendarFiltersProps) {
  const hasActiveFilters = statusFilter.length > 0 || serviceFilter.length > 0 || searchQuery.length > 0;
  const totalFilters = statusFilter.length + serviceFilter.length;

  const toggleStatus = (status: AppointmentStatus) => {
    if (statusFilter.includes(status)) {
      onStatusFilterChange(statusFilter.filter((s) => s !== status));
    } else {
      onStatusFilterChange([...statusFilter, status]);
    }
  };

  const toggleService = (serviceId: string) => {
    if (serviceFilter.includes(serviceId)) {
      onServiceFilterChange(serviceFilter.filter((s) => s !== serviceId));
    } else {
      onServiceFilterChange([...serviceFilter, serviceId]);
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-2">
      {/* Search */}
      <div className="relative flex-1 lg:max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by client name..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Status Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="relative">
            Status
            {statusFilter.length > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                {statusFilter.length}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {availableStatuses.map((status) => (
            <DropdownMenuCheckboxItem
              key={status}
              checked={statusFilter.includes(status)}
              onCheckedChange={() => toggleStatus(status)}
            >
              {status.replace('_', ' ')}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Service Filter */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="relative">
            Services
            {serviceFilter.length > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                {serviceFilter.length}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Filter by Service</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {services.map((service) => (
            <DropdownMenuCheckboxItem
              key={service.id}
              checked={serviceFilter.includes(service.id)}
              onCheckedChange={() => toggleService(service.id)}
            >
              <div className="flex items-center gap-2 w-full">
                <div
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: service.color }}
                />
                {service.name}
              </div>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Clear All */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        >
          <X className="h-4 w-4 mr-1" />
          Clear
        </Button>
      )}

      {/* Active Filter Count */}
      {totalFilters > 0 && (
        <Badge variant="secondary">{totalFilters} filter{totalFilters !== 1 ? 's' : ''}</Badge>
      )}
    </div>
  );
}
