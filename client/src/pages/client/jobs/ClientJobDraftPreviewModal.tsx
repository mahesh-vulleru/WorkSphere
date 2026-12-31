import { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, Pencil, X } from 'lucide-react';
import { ClientJobPreview } from './ClientJobPreview';
import { extractEditableJob, getDraftFieldChecks } from './clientJobDuplication';
import type { ClientJob } from './clientJobFilters';

interface ClientJobDraftPreviewModalProps {
  job: ClientJob | null;
  onClose: () => void;
  onEdit?: (job: ClientJob, step?: number) => void;
}

export function ClientJobDraftPreviewModal({ job, onClose, onEdit }: ClientJobDraftPreviewModalProps) {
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

  const editable = job ? extractEditableJob(job) : null;
  const checks = editable ? getDraftFieldChecks(editable) : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="draft-preview-modal-title"
      className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-0 shadow-xl backdrop:bg-slate-900/40"
      onCancel={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {job && editable && checks && (
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="draft-preview-modal-title" className="text-lg font-bold text-slate-900">
                  Draft preview
                </h2>
                <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                  {job.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {checks.isReadyToPublish
                  ? 'All required fields are complete and ready to publish.'
                  : `${checks.missingFields.length} required ${checks.missingFields.length === 1 ? 'field needs' : 'fields need'} attention before publishing.`}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close draft preview"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
            >
              <X size={20} aria-hidden />
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-slate-900">Draft completion</span>
              <span className={`font-bold tabular-nums ${checks.isReadyToPublish ? 'text-emerald-700' : 'text-brand-700'}`}>
                {checks.completion}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Draft completion percentage"
              aria-valuenow={checks.completion}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className={`h-full motion-safe:transition-[width] ${checks.isReadyToPublish ? 'bg-emerald-600' : 'bg-brand-600'}`}
                style={{ width: `${checks.completion}%` }}
              />
            </div>

            {checks.isReadyToPublish ? (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 size={15} aria-hidden />
                Every required field passes validation.
              </p>
            ) : (
              <div role="alert" className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                  <AlertCircle size={15} aria-hidden />
                  Missing or invalid required fields ({checks.missingFields.length})
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-amber-950">
                  {checks.missingFields.map(field => (
                    <li key={field.key} className="flex flex-wrap items-baseline justify-between gap-2 rounded bg-white/70 px-2.5 py-1.5">
                      <span>
                        <strong className="font-semibold">{field.label}:</strong> {field.message}
                      </span>
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(job, field.step)}
                          className="shrink-0 font-semibold text-brand-700 hover:underline"
                        >
                          Fix
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <ClientJobPreview
            job={editable}
            errors={checks.errors}
            edit={onEdit ? step => onEdit(job, step) : undefined}
          />

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(job, checks.missingFields[0]?.step ?? 0)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                <Pencil size={15} aria-hidden />
                Edit draft
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
