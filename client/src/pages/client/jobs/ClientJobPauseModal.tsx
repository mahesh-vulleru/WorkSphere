import { useEffect, useRef } from 'react';
import { Loader2, PauseCircle, X } from 'lucide-react';
import type { ClientJob } from './clientJobFilters';

interface ClientJobPauseModalProps {
  job: ClientJob | null;
  busy: boolean;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ClientJobPauseModal({
  job,
  busy,
  error,
  onConfirm,
  onClose,
}: ClientJobPauseModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (job && !dialog.open) {
      dialog.showModal();
    } else if (!job && dialog.open) {
      dialog.close();
    }
  }, [job]);

  const proposals = job?.proposalsCount ?? 0;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pause-job-modal-title"
      className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-0 shadow-xl backdrop:bg-slate-900/40"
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
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                <PauseCircle size={18} aria-hidden />
              </span>
              <div>
                <h2 id="pause-job-modal-title" className="text-base font-semibold text-slate-900">
                  Pause this job?
                </h2>
                <p className="text-xs text-slate-500">New proposals will be temporarily blocked.</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close pause confirmation"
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

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-950">
            <ul className="list-disc space-y-1 pl-4">
              <li>Freelancers will not be able to submit new proposals while this job is paused.</li>
              <li>
                All {proposals} existing {proposals === 1 ? 'proposal' : 'proposals'} and job details remain preserved.
              </li>
              <li>You can resume this job at any time to accept proposals again.</li>
            </ul>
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
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 size={15} aria-hidden className="motion-safe:animate-spin" />
                  Pausing…
                </>
              ) : (
                'Pause job'
              )}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
