import { useState } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { AdminManagedUser } from '../../../types/adminUsers';

interface ConfirmStatusChangeModalProps {
  user: AdminManagedUser | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void;
}

export function ConfirmStatusChangeModal({
  user,
  isSubmitting,
  onCancel,
  onConfirm,
}: ConfirmStatusChangeModalProps) {
  const [reason, setReason] = useState('');

  if (!user) return null;

  const willSuspend = user.status === 'Active';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-status-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              willSuspend ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
            }`}
          >
            {willSuspend ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <CheckCircle2 className="h-5 w-5" />
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close confirmation dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="confirm-status-title" className="mt-4 text-lg font-semibold text-slate-900">
          {willSuspend ? 'Suspend user account?' : 'Reactivate user account?'}
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          {willSuspend ? (
            <>
              <strong>{user.name}</strong> ({user.email}) will lose access to active marketplace
              actions until reactivated by an administrator.
            </>
          ) : (
            <>
              <strong>{user.name}</strong> ({user.email}) will regain access to their WorkSphere
              account and marketplace permissions.
            </>
          )}
        </p>

        {willSuspend && (
          <div className="mt-4">
            <label
              htmlFor="suspension-reason"
              className="block text-xs font-semibold text-slate-700"
            >
              Reason for suspension (optional)
            </label>
            <textarea
              id="suspension-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Policy violation, suspicious billing activity, or dispute review..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              onConfirm(willSuspend ? reason : undefined);
              setReason('');
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-60 ${
              willSuspend
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {isSubmitting
              ? 'Updating...'
              : willSuspend
                ? 'Confirm Suspend'
                : 'Confirm Reactivate'}
          </button>
        </div>
      </div>
    </div>
  );
}
