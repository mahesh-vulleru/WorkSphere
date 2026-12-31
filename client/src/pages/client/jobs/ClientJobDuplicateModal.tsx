import { useEffect, useRef } from 'react';
import { Copy, Loader2, X } from 'lucide-react';
import type { ClientJob } from './clientJobFilters';
import { duplicateTitle } from './clientJobDuplication';

interface ClientJobDuplicateModalProps {
  job: ClientJob | null;
  hasDraftApi: boolean;
  busy: boolean;
  error: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ClientJobDuplicateModal({
  job,
  hasDraftApi,
  busy,
  error,
  onConfirm,
  onClose,
}: ClientJobDuplicateModalProps) {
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="duplicate-job-modal-title"
      className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-0 shadow-xl backdrop:bg-slate-900/40"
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
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Copy size={18} aria-hidden />
              </span>
              <div>
                <h2 id="duplicate-job-modal-title" className="text-base font-semibold text-slate-900">
                  Duplicate job as draft
                </h2>
                <p className="text-xs text-slate-500">Review what will be copied and reset.</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close duplicate confirmation"
              disabled={busy}
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            >
              <X size={18} aria-hidden />
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
            <p className="text-xs font-medium text-slate-500">New draft title</p>
            <p className="mt-0.5 break-words font-semibold text-slate-900">{duplicateTitle(job.title)}</p>
          </div>

          <div className="grid gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
              <p className="font-semibold">Copied from original</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                <li>Title (with &ldquo;(Copy)&rdquo; suffix)</li>
                <li>Description &amp; category details</li>
                <li>Skills &amp; experience level</li>
                <li>Budget type, currency &amp; range</li>
              </ul>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
              <p className="font-semibold">Reset for safety</p>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                <li>New draft identifier</li>
                <li>Status reset to Draft</li>
                <li>Deadline &amp; project dates cleared</li>
                <li>Proposal associations cleared</li>
              </ul>
            </div>
          </div>

          {!hasDraftApi && (
            <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              The draft-creation API is not connected in this environment. Confirming opens an editable draft copy locally without saving it to the server.
            </p>
          )}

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
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 size={15} aria-hidden className="motion-safe:animate-spin" />
                  Duplicating…
                </>
              ) : hasDraftApi ? (
                'Create draft copy'
              ) : (
                'Open editable copy'
              )}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
