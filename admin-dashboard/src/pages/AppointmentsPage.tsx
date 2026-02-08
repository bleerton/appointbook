import { useState, useEffect, useRef, useMemo } from 'react';
import { format, isToday, parseISO } from 'date-fns';
import { Plus, CalendarIcon, Filter, Clock, Phone, MoreHorizontal, Search, Check, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Pagination } from '@/components/ui/pagination';
import { AppointmentModal } from '@/components/appointments/AppointmentModal';
import { PendingAppointmentsPanel } from '@/components/appointments/PendingAppointmentsPanel';
import { ApprovalModal } from '@/components/appointments/ApprovalModal';
import { cn, formatDate, formatTime } from '@/lib/utils';
import * as appointmentsApi from '@/api/appointments.api';
import type { Appointment } from '@/types';

const statusStyles: Record<string, string> = {
  CONFIRMED: 'status-confirmed',
  PENDING: 'status-pending',
  CANCELLED: 'status-cancelled',
  COMPLETED: 'status-completed',
  NO_SHOW: 'status-noshow',
};

export function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [pendingAppointments, setPendingAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPendingLoading, setIsPendingLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  // Approval modal state
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const hasTodayAppointments = useMemo(() => {
    return appointments.some((apt) => {
      try {
        return isToday(parseISO(apt.date));
      } catch {
        return false;
      }
    });
  }, [appointments]);

  useEffect(() => {
    loadAppointments();
  }, [selectedDate, statusFilter, page, searchQuery]);

  useEffect(() => {
    loadPendingAppointments();
  }, []);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  async function loadAppointments() {
    setIsLoading(true);
    try {
      const filters: { date?: string; status?: string; search?: string; page?: number; limit?: number } = {
        page,
        limit: 20,
      };
      if (selectedDate) {
        filters.date = format(selectedDate, 'yyyy-MM-dd');
      }
      if (statusFilter !== 'all') {
        filters.status = statusFilter;
      }
      if (searchQuery) {
        filters.search = searchQuery;
      }
      const response = await appointmentsApi.getAppointments(filters);
      setAppointments(response.data);
      setTotalPages(response.pagination.totalPages);
      setTotalCount(response.pagination.total);
    } catch {
      // Load failed - appointments list will remain empty
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearch(value: string) {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setSearchQuery(value);
      setPage(1);
    }, 300);
  }

  async function loadPendingAppointments() {
    setIsPendingLoading(true);
    try {
      const data = await appointmentsApi.getPendingAppointments();
      setPendingAppointments(data);
    } catch {
      // Load failed - pending list will remain empty
    } finally {
      setIsPendingLoading(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    try {
      await appointmentsApi.updateAppointment(id, { status });
      loadAppointments();
      loadPendingAppointments();
    } catch {
      // Status update failed silently
    }
  }

  async function handleApprove(id: string, customDuration?: number) {
    await appointmentsApi.approveAppointment(id, customDuration);
    loadAppointments();
    loadPendingAppointments();
  }

  async function handleReject(id: string, reason?: string) {
    await appointmentsApi.rejectAppointment(id, reason);
    loadAppointments();
    loadPendingAppointments();
  }

  function openApprovalModal(appointment: Appointment) {
    setSelectedAppointment(appointment);
    setApprovalModalOpen(true);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
                Appointments
              </h1>
              {hasTodayAppointments && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  Live
                </span>
              )}
            </div>
            <p className="mt-1 text-muted-foreground">
              Manage and track all your appointments
            </p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="h-11 rounded-xl bg-primary px-5 shadow-soft transition-all duration-200 hover:shadow-soft-lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Appointment
          </Button>
        </div>
      </div>

      {/* Main content with sidebar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Main appointments list */}
        <div className="xl:col-span-2 space-y-6">
          {/* Filters */}
          <div className="animate-fade-in stagger-1">
            <div className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-card p-4 shadow-soft sm:flex-row sm:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by client name..."
                  onChange={(e) => handleSearch(e.target.value)}
                  className="h-11 rounded-xl border-border/50 bg-secondary/50 pl-11 pr-4 transition-all duration-200 placeholder:text-muted-foreground/50 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {/* Date filter */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'h-11 w-full justify-start rounded-xl border-border/50 bg-secondary/50 px-4 font-normal transition-all duration-200 hover:border-primary/30 sm:w-48',
                      !selectedDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, 'MMM d, yyyy') : 'Filter by date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto rounded-xl border-border/50 p-0 shadow-soft-lg" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(d) => { setSelectedDate(d); setPage(1); }}
                    className="rounded-xl"
                  />
                </PopoverContent>
              </Popover>
              {selectedDate && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setSelectedDate(undefined); setPage(1); }}
                  className="h-11 rounded-xl text-muted-foreground hover:text-foreground"
                >
                  Clear
                </Button>
              )}

              {/* Status filter */}
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="h-11 w-full rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 hover:border-primary/30 sm:w-40">
                  <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border/50 shadow-soft-lg">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="NO_SHOW">No Show</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Content */}
          <div className="animate-fade-in stagger-2">
            <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
              {isLoading ? (
                <div className="p-8">
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-20 shimmer rounded-xl" />
                    ))}
                  </div>
                </div>
              ) : appointments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  {/* Stacked empty card visual */}
                  <div className="relative mb-6 h-24 w-36">
                    <div className="absolute inset-x-3 top-0 h-16 rounded-xl border border-border/30 bg-muted/40" style={{ transform: 'rotate(-6deg)' }} />
                    <div className="absolute inset-x-1.5 top-2 h-16 rounded-xl border border-border/40 bg-muted/60" style={{ transform: 'rotate(-3deg)' }} />
                    <div className="absolute inset-x-0 top-4 h-16 rounded-xl border border-border/50 bg-muted/80" />
                  </div>
                  <p className="font-display text-lg font-medium text-foreground">No appointments match your filters</p>
                  <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                    Adjust your search or date range to find what you're looking for
                  </p>
                  <Button
                    className="mt-4 h-10 rounded-xl bg-primary px-4 text-sm font-medium shadow-soft"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Create appointment
                  </Button>
                </div>
              ) : (
                <>
                  {/* Mobile card view */}
                  <div className="space-y-3 p-4 lg:hidden">
                    {appointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="group rounded-xl border border-border/50 bg-secondary/30 p-4 transition-all duration-200 hover:border-primary/20 hover:shadow-soft"
                        style={{ borderLeft: `4px solid ${apt.service.color}` }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-11 w-11 items-center justify-center rounded-full font-semibold text-sm"
                              style={{ backgroundColor: apt.service.color + '20', color: apt.service.color }}
                            >
                              {apt.client.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{apt.client.name}</p>
                              <p className="text-sm text-muted-foreground">{apt.client.phone}</p>
                            </div>
                          </div>
                          <span
                            className={cn(
                              'rounded-lg border px-2.5 py-1 text-xs font-medium',
                              statusStyles[apt.status]
                            )}
                          >
                            {apt.status.charAt(0) + apt.status.slice(1).toLowerCase().replace('_', ' ')}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <div
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: apt.service.color }}
                          />
                          <span className="text-sm text-foreground">
                            {apt.service.name}
                            {apt.service.duration ? ` (${apt.service.duration}min)` : ''}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <CalendarIcon className="h-3.5 w-3.5" />
                            <span>{formatDate(apt.date)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{formatTime(apt.startTime)} - {formatTime(apt.endTime)}</span>
                          </div>
                        </div>
                        {apt.status === 'PENDING' ? (
                          <div className="mt-3 flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => openApprovalModal(apt)}
                              className="flex-1 h-9 rounded-lg bg-primary"
                            >
                              <Check className="mr-1.5 h-3.5 w-3.5" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReject(apt.id)}
                              className="flex-1 h-9 rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10"
                            >
                              <XCircle className="mr-1.5 h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <div className="mt-3">
                            <Select
                              value={apt.status}
                              onValueChange={(value) => handleStatusChange(apt.id, value)}
                            >
                              <SelectTrigger className="h-10 w-full rounded-xl border-border/50 bg-card text-sm">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl border-border/50 shadow-soft-lg">
                                <SelectItem value="PENDING">Pending</SelectItem>
                                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                                <SelectItem value="COMPLETED">Completed</SelectItem>
                                <SelectItem value="CANCELLED">Cancelled</SelectItem>
                                <SelectItem value="NO_SHOW">No Show</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop table view */}
                  <div className="hidden lg:block">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border/50 bg-muted/30 hover:bg-muted/30">
                          <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Date & Time
                          </TableHead>
                          <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Client
                          </TableHead>
                          <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Service
                          </TableHead>
                          <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Status
                          </TableHead>
                          <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {appointments.map((apt) => (
                          <TableRow
                            key={apt.id}
                            className="group border-border/50 transition-colors hover:bg-secondary/30"
                            style={{ borderLeft: `3px solid ${apt.service.color}` }}
                          >
                            <TableCell>
                              <div className="space-y-0.5">
                                <p className="font-medium text-foreground">{formatDate(apt.date)}</p>
                                <p className="text-sm text-muted-foreground">
                                  {formatTime(apt.startTime)} - {formatTime(apt.endTime)}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div
                                  className="flex h-10 w-10 items-center justify-center rounded-full font-semibold text-sm"
                                  style={{ backgroundColor: apt.service.color + '20', color: apt.service.color }}
                                >
                                  {apt.client.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium text-foreground">{apt.client.name}</p>
                                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                    <Phone className="h-3 w-3" />
                                    {apt.client.phone}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div
                                  className="h-3 w-3 rounded-full"
                                  style={{ backgroundColor: apt.service.color }}
                                />
                                <span className="font-medium text-foreground">
                                  {apt.service.name}
                                  {apt.service.duration ? (
                                    <span className="ml-1 font-normal text-muted-foreground">({apt.service.duration}min)</span>
                                  ) : null}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span
                                className={cn(
                                  'inline-flex rounded-lg border px-3 py-1.5 text-xs font-medium',
                                  statusStyles[apt.status]
                                )}
                              >
                                {apt.status.charAt(0) + apt.status.slice(1).toLowerCase().replace('_', ' ')}
                              </span>
                            </TableCell>
                            <TableCell>
                              {apt.status === 'PENDING' ? (
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => openApprovalModal(apt)}
                                    className="h-8 rounded-lg bg-primary px-3"
                                  >
                                    <Check className="mr-1 h-3.5 w-3.5" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleReject(apt.id)}
                                    className="h-8 rounded-lg border-destructive/30 text-destructive hover:bg-destructive/10"
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              ) : (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-9 w-9 rounded-lg opacity-0 transition-all group-hover:opacity-100"
                                    >
                                      <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent
                                    align="end"
                                    className="w-48 rounded-xl border-border/50 p-2 shadow-soft-lg"
                                  >
                                    <DropdownMenuItem
                                      onClick={() => handleStatusChange(apt.id, 'CONFIRMED')}
                                      className="cursor-pointer rounded-lg px-3 py-2"
                                    >
                                      Mark as Confirmed
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => handleStatusChange(apt.id, 'COMPLETED')}
                                      className="cursor-pointer rounded-lg px-3 py-2"
                                    >
                                      Mark as Completed
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => handleStatusChange(apt.id, 'CANCELLED')}
                                      className="cursor-pointer rounded-lg px-3 py-2 text-destructive focus:text-destructive"
                                    >
                                      Cancel Appointment
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/50 px-6 py-3">
                    <p className="text-sm text-muted-foreground">
                      Showing {appointments.length} of {totalCount} appointments
                    </p>
                    <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Pending appointments sidebar */}
        <div className="xl:col-span-1 animate-fade-in stagger-3">
          <PendingAppointmentsPanel
            appointments={pendingAppointments}
            onSelect={openApprovalModal}
            isLoading={isPendingLoading}
          />
        </div>
      </div>

      <AppointmentModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          loadAppointments();
          loadPendingAppointments();
        }}
      />

      <ApprovalModal
        appointment={selectedAppointment}
        isOpen={approvalModalOpen}
        onClose={() => {
          setApprovalModalOpen(false);
          setSelectedAppointment(null);
        }}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
