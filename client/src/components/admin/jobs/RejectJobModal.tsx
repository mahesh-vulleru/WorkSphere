import { useState } from 'react';
import { X, XCircle } from 'lucide-react';
import type { AdminModeratedJob } from '../../../types/adminJobs';

interface RejectJobModalProps {
  job: AdminModeratedJob | null;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export function RejectJobModal({
  job,
  isSubmitting,
  onCancel,
  onConfirm,
}: RejectJobModalProps) {
  const [reason, setReason] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!job) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setValidationError('Please provide a clear reason for rejecting this job posting.');
      return;
    }
    setValidationError(null);
    onConfirm(reason.trim());
    setReason('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-job-title"
      onClick={onCancel}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close reject dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="reject-job-title" className="mt-4 text-lg font-semibold text-slate-900">
          Reject job posting
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Rejecting <strong>{job.title}</strong> requires a mandatory moderation reason that will be
          logged in the audit trail.
        </p>

        <div className="mt-4">
          <label htmlFor="rejection-reason" className="block text-xs font-semibold text-slate-700">
            Rejection reason <span className="text-rose-600">*</span>
          </label>
          <textarea
            id="rejection-reason"
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="Explain why this posting violates marketplace guidelines or needs revision..."
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            required
          />
          {validationError && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">{validationError}</p>
          )}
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
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Rejecting...' : 'Confirm Reject'}
          </button>
        </div>
      </form>
    </div>
  );
}
