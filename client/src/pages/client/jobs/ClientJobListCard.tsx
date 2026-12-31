import { AlertCircle, Calendar, Copy, Eye, FileText, Loader2, Lock, MapPin, PauseCircle, Pencil, PlayCircle, Wallet } from 'lucide-react';
import { formattedCost } from './ClientJobValidation';
import { getDraftFieldChecks } from './clientJobDuplication';
import type { ClientJob, ClientJobStatus } from './clientJobFilters';
import { canCloseJob, canPauseJob, canResumeJob } from './clientJobStatus';

interface ClientJobListCardProps {
  job: ClientJob;
  accountId?: string;
  duplicating?: boolean;
  statusUpdating?: boolean;
  closing?: boolean;
  disableActions?: boolean;
  onDuplicate?: (job: ClientJob) => void;
  onPreviewDraft?: (job: ClientJob) => void;
  onEditDraft?: (job: ClientJob, step?: number) => void;
  onPause?: (job: ClientJob) => void;
  onResume?: (job: ClientJob) => void;
  onCloseJob?: (job: ClientJob) => void;
}

const STATUS_BADGE_CLASSES: Record<ClientJobStatus, string> = {
  Draft: 'bg-slate-100 text-slate-700 ring-slate-200',
  Published: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Paused: 'bg-amber-50 text-amber-800 ring-amber-200',
  Closed: 'bg-rose-50 text-rose-700 ring-rose-200',
};

function formatCreatedDate(value: string): string {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return 'Date unavailable';
  return new Date(parsed).toLocaleDateString(undefined, { dateStyle: 'medium' });
}

export function ClientJobListCard({
  job,
  accountId = '',
  duplicating = false,
  statusUpdating = false,
  closing = false,
  disableActions = false,
  onDuplicate,
  onPreviewDraft,
  onEditDraft,
  onPause,
  onResume,
  onCloseJob,
}: ClientJobListCardProps) {
  const cost = formattedCost(job);
  const budgetLabel = cost === 'Not calculated' ? 'Budget not set' : cost;
  const proposals = job.proposalsCount ?? 0;
  const isDraft = job.status === 'Draft';
  const isPaused = job.status === 'Paused';
  const isClosed = job.status === 'Closed';
  const showPause = Boolean(onPause && canPauseJob(job, accountId));
  const showResume = Boolean(onResume && canResumeJob(job, accountId));
  const showClose = Boolean(onCloseJob && canCloseJob(job, accountId));
  const draftChecks = isDraft ? getDraftFieldChecks(job) : null;
  const missingPreview = draftChecks?.missingFields.slice(0, 3).map(field => field.label).join(', ');
  const remainingMissing = draftChecks ? Math.max(0, draftChecks.missingFields.length - 3) : 0;

  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="break-words text-base font-semibold text-slate-900 sm:text-lg">{job.title}</h2>
            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_BADGE_CLASSES[job.status]}`}
            >
              {job.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {[job.category, job.subcategory, job.experience].filter(Boolean).join(' · ') || 'Uncategorized'}
          </p>
        </div>

        <div className="shrink-0 text-left sm:text-right">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-slate-900">
            <Wallet size={15} aria-hidden className="text-brand-600" />
            {budgetLabel}
          </p>
          <p className="text-xs text-slate-500">
            {job.budgetType === 'hourly' ? `Hourly${job.hours ? ` · ${job.hours} hrs` : ''}` : 'Fixed price'}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{job.description}</p>

      {job.skills.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Required skills">
          {job.skills.map(skill => (
            <li
              key={skill}
              className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700"
            >
              {skill}
            </li>
          ))}
        </ul>
      )}

      {isPaused && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
        >
          <PauseCircle size={15} aria-hidden className="mt-0.5 shrink-0 text-amber-700" />
          <p>
            <strong className="font-semibold">Paused:</strong> New proposal submissions are disabled while this job is paused.{' '}
            {proposals} existing {proposals === 1 ? 'proposal is' : 'proposals are'} preserved.
          </p>
        </div>
      )}

      {isClosed && (
        <div
          role="status"
          className="mt-4 space-y-1 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-950"
        >
          <p className="flex flex-wrap items-center gap-1.5 font-semibold">
            <Lock size={14} aria-hidden className="shrink-0 text-rose-700" />
            Closed
            {job.closure?.reason && (
              <span className="font-normal text-rose-900">· Reason: {job.closure.reason}</span>
            )}
            {job.closure?.closedAt && (
              <span className="font-normal text-rose-800">
                · {formatCreatedDate(job.closure.closedAt)}
              </span>
            )}
          </p>
          {job.closure?.remarks && (
            <p className="whitespace-pre-wrap pl-5 text-rose-900">{job.closure.remarks}</p>
          )}
          <p className="pl-5 text-rose-800">
            New proposals are blocked. {proposals} existing {proposals === 1 ? 'proposal' : 'proposals'} and project records are preserved.
          </p>
        </div>
      )}

      {draftChecks && (
        <div
          className={`mt-4 rounded-xl border p-3 ${
            draftChecks.isReadyToPublish
              ? 'border-emerald-200 bg-emerald-50/70'
              : 'border-amber-200 bg-amber-50/70'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800">Draft completion</span>
            <span
              className={`font-bold tabular-nums ${
                draftChecks.isReadyToPublish ? 'text-emerald-700' : 'text-amber-900'
              }`}
            >
              {draftChecks.completion}% complete
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={`Draft completion for ${job.title}`}
            aria-valuenow={draftChecks.completion}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white"
          >
            <div
              className={`h-full ${draftChecks.isReadyToPublish ? 'bg-emerald-600' : 'bg-amber-500'}`}
              style={{ width: `${draftChecks.completion}%` }}
            />
          </div>
          {!draftChecks.isReadyToPublish && (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-900">
              <AlertCircle size={14} aria-hidden className="mt-0.5 shrink-0" />
              <span>
                {draftChecks.missingFields.length} required{' '}
                {draftChecks.missingFields.length === 1 ? 'field' : 'fields'} missing: {missingPreview}
                {remainingMissing > 0 ? ` +${remainingMissing} more` : ''}
              </span>
            </p>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
          {job.workplace && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} aria-hidden />
              {job.workplace}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <FileText size={14} aria-hidden />
            {proposals} {proposals === 1 ? 'proposal' : 'proposals'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar size={14} aria-hidden />
            Posted {formatCreatedDate(job.createdAt)}
          </span>
        </div>

        {(onDuplicate || showPause || showResume || showClose || (isDraft && (onPreviewDraft || onEditDraft))) && (
          <div className="flex flex-wrap items-center gap-2">
            {showPause && onPause && (
              <button
                type="button"
                disabled={disableActions || statusUpdating}
                onClick={() => onPause(job)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {statusUpdating ? (
                  <>
                    <Loader2 size={14} aria-hidden className="motion-safe:animate-spin" />
                    Pausing…
                  </>
                ) : (
                  <>
                    <PauseCircle size={14} aria-hidden />
                    Pause job
                  </>
                )}
              </button>
            )}
            {showResume && onResume && (
              <button
                type="button"
                disabled={disableActions || statusUpdating}
                onClick={() => onResume(job)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {statusUpdating ? (
                  <>
                    <Loader2 size={14} aria-hidden className="motion-safe:animate-spin" />
                    Resuming…
                  </>
                ) : (
                  <>
                    <PlayCircle size={14} aria-hidden />
                    Resume job
                  </>
                )}
              </button>
            )}
            {showClose && onCloseJob && (
              <button
                type="button"
                disabled={disableActions || closing}
                onClick={() => onCloseJob(job)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {closing ? (
                  <>
                    <Loader2 size={14} aria-hidden className="motion-safe:animate-spin" />
                    Closing…
                  </>
                ) : (
                  <>
                    <Lock size={14} aria-hidden />
                    Close job
                  </>
                )}
              </button>
            )}
            {isDraft && onPreviewDraft && (
              <button
                type="button"
                disabled={disableActions}
                onClick={() => onPreviewDraft(job)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
              >
                <Eye size={14} aria-hidden />
                Preview draft
              </button>
            )}
            {isDraft && onEditDraft && (
              <button
                type="button"
                disabled={disableActions}
                onClick={() => onEditDraft(job, draftChecks?.missingFields[0]?.step ?? 0)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50 sm:w-auto"
              >
                <Pencil size={14} aria-hidden />
                Edit draft
              </button>
            )}
            {onDuplicate && (
              <button
                type="button"
                disabled={disableActions || duplicating}
                onClick={() => onDuplicate(job)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {duplicating ? (
                  <>
                    <Loader2 size={14} aria-hidden className="motion-safe:animate-spin" />
                    Duplicating…
                  </>
                ) : (
                  <>
                    <Copy size={14} aria-hidden />
                    Duplicate
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
