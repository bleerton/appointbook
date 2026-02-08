import { format } from 'date-fns';
import { Loader2, Check, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
} from '@/components/ui/popover';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn, formatTime } from '@/lib/utils';
import type { Appointment } from '@/types';

interface AppointmentQuickActionPopoverProps {
  appointment: Appointment;
  open: boolean;
  onClose: () => void;
  onApprove: (appointmentId: string) => Promise<void>;
  onReject: (appointmentId: string) => Promise<void>;
  onComplete: (appointmentId: string) => Promise<void>;
  onCancel: (appointmentId: string) => Promise<void>;
  onNoShow: (appointmentId: string) => Promise<void>;
  onViewDetails: (appointmentId: string) => void;
  actionInProgress: string | null;
}

const getAvailableActions = (status: string) => {
  switch (status) {
    case 'PENDING':
      return ['approve', 'reject', 'view_details'];
    case 'CONFIRMED':
      return ['complete', 'no_show', 'cancel', 'view_details'];
    case 'COMPLETED':
    case 'CANCELLED':
    case 'NO_SHOW':
      return ['view_details'];
    default:
      return ['view_details'];
  }
};

const actionLabels: Record<string, string> = {
  approve: 'Approve',
  reject: 'Reject',
  complete: 'Complete',
  cancel: 'Cancel',
  no_show: 'Mark as No-show',
  view_details: 'View Details',
};

function QuickActionContent({
  appointment,
  onApprove,
  onReject,
  onComplete,
  onCancel,
  onNoShow,
  onViewDetails,
  actionInProgress,
  onClose
}: {
  appointment: Appointment;
  onApprove: (appointmentId: string) => Promise<void>;
  onReject: (appointmentId: string) => Promise<void>;
  onComplete: (appointmentId: string) => Promise<void>;
  onCancel: (appointmentId: string) => Promise<void>;
  onNoShow: (appointmentId: string) => Promise<void>;
  onViewDetails: (appointmentId: string) => void;
  actionInProgress: string | null;
  onClose: () => void;
}) {
  const availableActions = getAvailableActions(appointment.status);

  const handleAction = async (action: string) => {
    try {
      switch (action) {
        case 'approve':
          await onApprove(appointment.id);
          break;
        case 'reject':
          await onReject(appointment.id);
          break;
        case 'complete':
          await onComplete(appointment.id);
          break;
        case 'cancel':
          await onCancel(appointment.id);
          break;
        case 'no_show':
          await onNoShow(appointment.id);
          break;
        case 'view_details':
          onViewDetails(appointment.id);
          break;
      }
      onClose();
    } catch {
      // Action failed silently
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="font-semibold text-foreground">{appointment.client.name}</h3>
        <p className="text-sm text-muted-foreground">{appointment.service.name}</p>
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Details */}
      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">📅 Date</span>
          <span className="font-medium">{format(new Date(appointment.date), 'MMM d, yyyy')}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">🕐 Time</span>
          <span className="font-medium">
            {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Status</span>
          <span className="font-medium">{appointment.status.replace('_', ' ')}</span>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Actions */}
      <div className="space-y-2 flex flex-col">
        {availableActions.map((action) => {
          const isLoading = actionInProgress === appointment.id;
          const isApprove = action === 'approve';
          const isReject = action === 'reject';
          const isComplete = action === 'complete';
          const isCancel = action === 'cancel';
          const isNoShow = action === 'no_show';

          return (
            <Button
              key={action}
              onClick={() => handleAction(action)}
              disabled={isLoading}
              variant={
                isReject || isCancel || isNoShow
                  ? 'outline'
                  : isApprove || isComplete
                    ? 'default'
                    : 'outline'
              }
              className={cn(
                'w-full justify-start',
                isApprove && 'bg-success hover:bg-success/90 text-success-foreground',
                isComplete && 'bg-primary hover:bg-primary/90 text-primary-foreground',
                (isReject || isCancel || isNoShow) && 'text-destructive hover:text-destructive hover:bg-destructive/10'
              )}
              size="sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : isApprove || isComplete ? (
                <Check className="h-4 w-4 mr-2" />
              ) : isReject || isCancel || isNoShow ? (
                <XCircle className="h-4 w-4 mr-2" />
              ) : null}
              {actionLabels[action]}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function AppointmentQuickActionPopover({
  appointment,
  open,
  onClose,
  onApprove,
  onReject,
  onComplete,
  onCancel,
  onNoShow,
  onViewDetails,
  actionInProgress,
}: AppointmentQuickActionPopoverProps) {
  const isMobile = useMediaQuery('(max-width: 1023px)');

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent side="bottom" className="h-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>Appointment Actions</SheetTitle>
          </SheetHeader>
          <QuickActionContent
            appointment={appointment}
            onApprove={onApprove}
            onReject={onReject}
            onComplete={onComplete}
            onCancel={onCancel}
            onNoShow={onNoShow}
            onViewDetails={onViewDetails}
            actionInProgress={actionInProgress}
            onClose={onClose}
          />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Popover open={open} onOpenChange={onClose}>
      <PopoverContent className="w-80">
        <QuickActionContent
          appointment={appointment}
          onApprove={onApprove}
          onReject={onReject}
          onComplete={onComplete}
          onCancel={onCancel}
          onNoShow={onNoShow}
          onViewDetails={onViewDetails}
          actionInProgress={actionInProgress}
          onClose={onClose}
        />
      </PopoverContent>
    </Popover>
  );
}
