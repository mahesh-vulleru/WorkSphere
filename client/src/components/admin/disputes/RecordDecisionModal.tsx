import { useState, type FormEvent } from 'react';
import { Gavel, X } from 'lucide-react';

export const DISPUTE_DECISION_OUTCOMES = [
  'Favor Client',
  'Favor Freelancer',
  'Split Settlement',
  'Dismissed',
] as const;

export type DisputeDecisionOutcome = (typeof DISPUTE_DECISION_OUTCOMES)[number];

interface RecordDecisionModalProps {
  disputeId: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: { outcome: DisputeDecisionOutcome; notes: string }) => void;
}

export function RecordDecisionModal({
  disputeId,
  isSubmitting,
  onCancel,
  onSubmit,
}: RecordDecisionModalProps) {
  const [outcome, setOutcome] = useState<DisputeDecisionOutcome | ''>('');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleReview = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!outcome) {
      setValidationError('Please select a decision outcome.');
      return;
    }
    if (!notes.trim()) {
      setValidationError('Decision notes are required.');
      return;
    }
    setValidationError(null);
    setIsConfirming(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-decision-title"
      onClick={isSubmitting ? undefined : onCancel}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Gavel className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-60"
            aria-label="Close decision dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="record-decision-title" className="mt-4 text-lg font-semibold text-slate-900">
          {isConfirming ? 'Confirm Dispute Decision' : 'Record Dispute Decision'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {isConfirming
            ? `Are you sure you want to resolve dispute ${disputeId} as "${outcome}"?`
            : `Select an outcome and provide decision notes for dispute ${disputeId}.`}
        </p>

        {isConfirming ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Notes
              </p>
              <p className="mt-1 whitespace-pre-line text-slate-700">{notes.trim()}</p>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setIsConfirming(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Back
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  if (outcome) {
                    onSubmit({ outcome, notes: notes.trim() });
                  }
                }}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Submitting...' : 'Confirm Decision'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReview} noValidate className="mt-4 space-y-4">
            {validationError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {validationError}
              </div>
            )}

            <div>
              <label
                htmlFor="decision-outcome"
                className="block text-xs font-semibold text-slate-700"
              >
                Decision Outcome <span className="text-rose-600">*</span>
              </label>
              <select
                id="decision-outcome"
                value={outcome}
                onChange={(e) => {
                  setOutcome(e.target.value as DisputeDecisionOutcome | '');
                  if (validationError) setValidationError(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                required
              >
                <option value="">Select an outcome...</option>
                {DISPUTE_DECISION_OUTCOMES.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="decision-notes" className="block text-xs font-semibold text-slate-700">
                Decision Notes <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="decision-notes"
                rows={4}
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Explain the basis for this dispute resolution..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Review Decision
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
