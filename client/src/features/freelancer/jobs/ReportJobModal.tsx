import { useState, type FormEvent } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';

const REPORT_REASONS = [
  'Spam or misleading',
  'Suspicious payment request',
  'Inappropriate content',
  'Duplicate posting',
  'Other',
] as const;

interface ReportJobModalProps {
  jobId: string;
  jobTitle: string;
  onClose: () => void;
  onSubmit?: (payload: { jobId: string; reason: string; details: string }) => Promise<void>;
}

export function ReportJobModal({ jobId, jobTitle, onClose, onSubmit }: ReportJobModalProps) {
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit?.({ jobId, reason, details: details.trim() });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-rose-600" />
            <h2 className="text-base font-semibold text-slate-900">Report Job</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500">{jobTitle}</p>

        {submitted ? (
          <div className="mt-5 flex flex-col items-center gap-2 rounded-xl bg-emerald-50 p-4 text-center text-emerald-700">
            <CheckCircle2 className="h-6 w-6" />
            <p className="text-sm font-medium">Report submitted for review.</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
            {error && <p className="text-xs text-rose-600">{error}</p>}
            <div>
              <label htmlFor="reportReason" className="block text-sm font-medium text-slate-700">
                Reason
              </label>
              <select
                id="reportReason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="reportDetails" className="block text-sm font-medium text-slate-700">
                Additional details (optional)
              </label>
              <textarea
                id="reportDetails"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Sending...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
