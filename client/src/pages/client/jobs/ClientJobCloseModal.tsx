import { useEffect, useRef, useState } from 'react';
import { Loader2, Lock, X } from 'lucide-react';
import type { ClientJob } from './clientJobFilters';
import {
  CLOSURE_REASONS,
  hasClosureErrors,
  MAX_CLOSURE_REMARKS_LENGTH,
  MIN_OTHER_REMARKS_LENGTH,
  validateClosureInput,
  type ClosureValidationErrors,
  type JobClosureInput,
} from './clientJobStatus';

interface ClientJobCloseModalProps {
  job: ClientJob | null;
  busy: boolean;
  error: string;
  onConfirm: (input: JobClosureInput) => void;
  onClose: () => void;
}

const inputBase =
  'mt-1.5 block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-brand-600 disabled:opacity-60';

export function ClientJobCloseModal({
  job,
  busy,
  error,
  onConfirm,
  onClose,
}: ClientJobCloseModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [validationErrors, setValidationErrors] = useState<ClosureValidationErrors>({});
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (job && !dialog.open) {
      setReason('');
      setRemarks('');
      setValidationErrors({});
      setAttempted(false);
      dialog.showModal();
    } else if (!job && dialog.open) {
      dialog.close();
    }
  }, [job]);

  const proposals = job?.proposalsCount ?? 0;
  const isOther = reason === 'Other';

  function updateValidation(nextReason: string, nextRemarks: string) {
    if (!attempted) return;
    setValidationErrors(validateClosureInput({ reason: nextReason, remarks: nextRemarks }));
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setAttempted(true);
    const nextErrors = validateClosureInput({ reason, remarks });
    setValidationErrors(nextErrors);
    if (hasClosureErrors(nextErrors)) return;
    const trimmedRemarks = remarks.trim();
    onConfirm({
      reason: reason.trim(),
      ...(trimmedRemarks ? { remarks: trimmedRemarks } : {}),
    });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="close-job-modal-title"
      className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-xl backdrop:bg-slate-900/40"
      onCancel={event => {
        if (busy) {
          event.preventDefault();
          return;
        }
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      {job && (
        <form noValidate onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700">
                <Lock size={18} aria-hidden />
              </span>
              <div>
                <h2 id="close-job-modal-title" className="text-base font-semibold text-slate-900">
                  Close this job?
                </h2>
                <p className="text-xs text-slate-500">Closed jobs stop accepting new proposals.</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close job closure modal"
              disabled={busy}
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            >
              <X size={18} aria-hidden />
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
            <p className="text-xs font-medium text-slate-500">Job</p>
            <p className="mt-0.5 break-words font-semibold text-slate-900">{job.title}</p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-5 text-rose-950">
            <ul className="list-disc space-y-1 pl-4">
              <li>New proposal submissions will be permanently blocked for this job.</li>
              <li>
                All {proposals} existing {proposals === 1 ? 'proposal' : 'proposals'} and related project records remain preserved.
              </li>
              <li>Closing a job cannot be undone from the job list.</li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <label className="block font-medium text-slate-800">
              Closure reason <span className="text-rose-600">*</span>
              <select
                value={reason}
                disabled={busy}
                aria-invalid={Boolean(validationErrors.reason)}
                aria-describedby={validationErrors.reason ? 'closure-reason-error' : undefined}
                onChange={event => {
                  const next = event.target.value;
                  setReason(next);
                  updateValidation(next, remarks);
                }}
                className={`${inputBase} ${validationErrors.reason ? 'border-rose-500 focus:outline-rose-600' : ''}`}
              >
                <option value="">Select a reason</option>
                {CLOSURE_REASONS.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              {validationErrors.reason && (
                <span id="closure-reason-error" role="alert" className="mt-1 block text-xs font-normal text-rose-700">
                  {validationErrors.reason}
                </span>
              )}
            </label>

            <label className="block font-medium text-slate-800">
              Remarks{' '}
              <span className="font-normal text-slate-500">
                {isOther ? `(required, min ${MIN_OTHER_REMARKS_LENGTH} chars)` : '(optional)'}
              </span>
              <span className="float-right text-xs font-normal text-slate-500">
                {remarks.length}/{MAX_CLOSURE_REMARKS_LENGTH}
              </span>
              <textarea
                rows={3}
                maxLength={MAX_CLOSURE_REMARKS_LENGTH}
                disabled={busy}
                value={remarks}
                aria-invalid={Boolean(validationErrors.remarks)}
                aria-describedby={validationErrors.remarks ? 'closure-remarks-error' : undefined}
                placeholder={
                  isOther
                    ? 'Briefly describe why this job is being closed.'
                    : 'Add any notes for your records (optional).'
                }
                onChange={event => {
                  const next = event.target.value;
                  setRemarks(next);
                  updateValidation(reason, next);
                }}
                className={`${inputBase} ${validationErrors.remarks ? 'border-rose-500 focus:outline-rose-600' : ''}`}
              />
              {validationErrors.remarks && (
                <span id="closure-remarks-error" role="alert" className="mt-1 block text-xs font-normal text-rose-700">
                  {validationErrors.remarks}
                </span>
              )}
            </label>
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 size={15} aria-hidden className="motion-safe:animate-spin" />
                  Closing…
                </>
              ) : (
                'Confirm close job'
              )}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
