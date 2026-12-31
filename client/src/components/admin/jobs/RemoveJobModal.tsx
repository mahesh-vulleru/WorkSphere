import { useState } from 'react';
import { EyeOff, X } from 'lucide-react';
import type { AdminModeratedJob } from '../../../types/adminJobs';

interface RemoveJobModalProps {
  job: AdminModeratedJob | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void;
}

export function RemoveJobModal({
  job,
  isSubmitting,
  onCancel,
  onConfirm,
}: RemoveJobModalProps) {
  const [reason, setReason] = useState('');

  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="remove-job-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
            <EyeOff className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close hide dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="remove-job-title" className="mt-4 text-lg font-semibold text-slate-900">
          Hide or remove job posting?
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          <strong>{job.title}</strong> will be immediately hidden from public marketplace listings
          and marked as closed.
        </p>

        <div className="mt-4">
          <label htmlFor="hide-reason" className="block text-xs font-semibold text-slate-700">
            Moderation note (optional)
          </label>
          <textarea
            id="hide-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Contains inappropriate content or off-platform payment links..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              onConfirm(reason);
              setReason('');
            }}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {isSubmitting ? 'Removing...' : 'Confirm Hide'}
          </button>
        </div>
      </div>
    </div>
  );
}
