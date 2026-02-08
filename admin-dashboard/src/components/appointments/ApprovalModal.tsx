import { useState } from 'react';
import { cn, formatDate, formatTime, formatCurrency } from '@/lib/utils';
import { X, Clock, Calendar, Loader2, Check, XCircle } from 'lucide-react';
import type { Appointment } from '@/types';

interface Props {
  appointment: Appointment | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: string, customDuration?: number) => Promise<void>;
  onReject: (id: string, reason?: string) => Promise<void>;
}

export function ApprovalModal({ appointment, isOpen, onClose, onApprove, onReject }: Props) {
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [customDuration, setCustomDuration] = useState(30);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen || !appointment) return null;

  const handleApprove = async () => {
    setIsLoading(true);
    try {
      await onApprove(appointment.id, useCustomDuration ? customDuration : undefined);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async () => {
    setIsLoading(true);
    try {
      await onReject(appointment.id, rejectReason || undefined);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const resetAndClose = () => {
    setUseCustomDuration(false);
    setCustomDuration(appointment?.service.duration || 30);
    setRejectReason('');
    setShowRejectForm(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={resetAndClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-[hsl(20,12%,13%)] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,18%)]">
          <h2 className="text-xl font-display text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,90%)]">
            {showRejectForm ? 'Reject Appointment' : 'Approve Appointment'}
          </h2>
          <button
            onClick={resetAndClose}
            className="p-2 rounded-lg hover:bg-[hsl(40,25%,95%)] dark:hover:bg-[hsl(20,10%,18%)] transition-colors"
          >
            <X className="w-5 h-5 text-[hsl(20,10%,50%)]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Appointment Summary */}
          <div className="p-4 rounded-xl bg-[hsl(40,25%,97%)] dark:bg-[hsl(20,10%,11%)] space-y-3">
            {/* Client */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[hsl(158,64%,32%)] flex items-center justify-center text-white font-semibold">
                {appointment.client.name.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,90%)]">
                  {appointment.client.name}
                </p>
                <p className="text-sm text-[hsl(20,10%,50%)]">{appointment.client.phone}</p>
              </div>
            </div>

            {/* Service */}
            <div className="flex items-center gap-3 pt-3 border-t border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,18%)]">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: appointment.service.color }}
              />
              <div className="flex-1">
                <p className="font-medium text-[hsl(20,20%,15%)] dark:text-[hsl(40,20%,90%)]">
                  {appointment.service.name}
                </p>
                <p className="text-sm text-[hsl(20,10%,50%)]">
                  {appointment.service.duration} min • {formatCurrency(appointment.service.price)}
                </p>
              </div>
            </div>

            {/* Date & Time */}
            <div className="flex items-center gap-4 pt-3 border-t border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,18%)]">
              <div className="flex items-center gap-2 text-sm text-[hsl(20,10%,40%)] dark:text-[hsl(20,10%,60%)]">
                <Calendar className="w-4 h-4" />
                {formatDate(appointment.date)}
              </div>
              <div className="flex items-center gap-2 text-sm text-[hsl(20,10%,40%)] dark:text-[hsl(20,10%,60%)]">
                <Clock className="w-4 h-4" />
                {formatTime(appointment.startTime)}
              </div>
            </div>
          </div>

          {!showRejectForm ? (
            <>
              {/* Duration Options */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-[hsl(20,20%,25%)] dark:text-[hsl(40,20%,85%)]">
                  Appointment Duration
                </label>

                {/* Default Duration */}
                <button
                  onClick={() => setUseCustomDuration(false)}
                  className={cn(
                    'w-full flex items-center gap-3 p-4 rounded-xl border transition-all',
                    !useCustomDuration
                      ? 'border-[hsl(158,64%,32%)] bg-[hsl(158,64%,32%,0.05)]'
                      : 'border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,20%)] hover:border-[hsl(40,15%,80%)]'
                  )}
                >
                  <div
                    className={cn(
                      'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                      !useCustomDuration
                        ? 'border-[hsl(158,64%,32%)] bg-[hsl(158,64%,32%)]'
                        : 'border-[hsl(40,15%,80%)] dark:border-[hsl(20,10%,30%)]'
                    )}
                  >
                    {!useCustomDuration && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,90%)]">
                      Use service default
                    </p>
                    <p className="text-sm text-[hsl(20,10%,50%)]">
                      {appointment.service.duration} minutes
                    </p>
                  </div>
                </button>

                {/* Custom Duration */}
                <button
                  onClick={() => {
                    setUseCustomDuration(true);
                    setCustomDuration(appointment.service.duration);
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 p-4 rounded-xl border transition-all',
                    useCustomDuration
                      ? 'border-[hsl(158,64%,32%)] bg-[hsl(158,64%,32%,0.05)]'
                      : 'border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,20%)] hover:border-[hsl(40,15%,80%)]'
                  )}
                >
                  <div
                    className={cn(
                      'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                      useCustomDuration
                        ? 'border-[hsl(158,64%,32%)] bg-[hsl(158,64%,32%)]'
                        : 'border-[hsl(40,15%,80%)] dark:border-[hsl(20,10%,30%)]'
                    )}
                  >
                    {useCustomDuration && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-[hsl(20,20%,20%)] dark:text-[hsl(40,20%,90%)]">
                      Custom duration
                    </p>
                    {useCustomDuration && (
                      <div className="mt-2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="number"
                          min={5}
                          step={5}
                          value={customDuration}
                          onChange={(e) => setCustomDuration(parseInt(e.target.value) || 5)}
                          className="w-20 px-3 py-1.5 rounded-lg border border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,22%)] bg-white dark:bg-[hsl(20,10%,14%)] text-sm"
                        />
                        <span className="text-sm text-[hsl(20,10%,50%)]">minutes</span>
                      </div>
                    )}
                  </div>
                </button>
              </div>
            </>
          ) : (
            /* Reject Form */
            <div className="space-y-3">
              <label className="text-sm font-medium text-[hsl(20,20%,25%)] dark:text-[hsl(40,20%,85%)]">
                Reason for rejection (optional)
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Let the client know why..."
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,22%)] bg-white dark:bg-[hsl(20,10%,14%)] text-sm resize-none"
              />
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-[hsl(40,15%,90%)] dark:border-[hsl(20,10%,18%)]">
          {!showRejectForm ? (
            <>
              <button
                onClick={() => setShowRejectForm(true)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[hsl(0,65%,55%,0.3)] text-[hsl(0,55%,45%)] hover:bg-[hsl(0,65%,55%,0.08)] transition-colors font-medium"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
              <button
                onClick={handleApprove}
                disabled={isLoading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[hsl(158,64%,32%)] text-white hover:bg-[hsl(158,64%,28%)] transition-colors font-medium disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Approve
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowRejectForm(false)}
                className="flex-1 px-4 py-3 rounded-xl border border-[hsl(40,15%,88%)] dark:border-[hsl(20,10%,22%)] text-[hsl(20,20%,30%)] dark:text-[hsl(40,20%,80%)] hover:bg-[hsl(40,25%,97%)] dark:hover:bg-[hsl(20,10%,15%)] transition-colors font-medium"
              >
                Back
              </button>
              <button
                onClick={handleReject}
                disabled={isLoading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[hsl(0,65%,55%)] text-white hover:bg-[hsl(0,65%,50%)] transition-colors font-medium disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
                Confirm Reject
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
