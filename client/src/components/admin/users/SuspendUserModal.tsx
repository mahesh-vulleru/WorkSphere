import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface SuspendUserModalProps {
  userName: string;
  userEmail: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void;
}

export function SuspendUserModal({
  userName,
  userEmail,
  isSubmitting,
  onCancel,
  onConfirm,
}: SuspendUserModalProps) {
  const [reason, setReason] = useState('');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="suspend-user-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close suspend confirmation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="suspend-user-title" className="mt-4 text-lg font-semibold text-slate-900">
          Suspend user account?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          <strong>{userName}</strong> ({userEmail}) will be marked as Suspended and lose access to
          active marketplace actions.
        </p>

        <div className="mt-4">
          <label htmlFor="suspend-reason" className="block text-xs font-semibold text-slate-700">
            Reason (optional)
          </label>
          <textarea
            id="suspend-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Policy violation or pending review..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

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
            onClick={() => onConfirm(reason.trim() || undefined)}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Suspending...' : 'Confirm Suspend'}
          </button>
        </div>
      </div>
    </div>
  );
}
