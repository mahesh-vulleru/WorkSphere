import { CheckCircle2, X } from 'lucide-react';

interface ApproveJobModalProps {
  jobTitle: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ApproveJobModal({
  jobTitle,
  isSubmitting,
  onCancel,
  onConfirm,
}: ApproveJobModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approve-job-title"
      onClick={isSubmitting ? undefined : onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-60"
            aria-label="Close approve confirmation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="approve-job-title" className="mt-4 text-lg font-semibold text-slate-900">
          Approve job posting?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          <strong>{jobTitle}</strong> will be marked as Approved and removed from the Pending
          moderation queue.
        </p>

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
            onClick={onConfirm}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Approving...' : 'Confirm Approve'}
          </button>
        </div>
      </div>
    </div>
  );
}
