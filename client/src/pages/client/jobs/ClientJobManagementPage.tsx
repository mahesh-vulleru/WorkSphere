import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BriefcaseBusiness, CheckCircle2, ChevronLeft, ChevronRight, CirclePlus, Eye, Pencil, RefreshCw, SearchX, X } from 'lucide-react';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useAuth } from '../../../context/AuthContext';
import { ClientJobCloseModal } from './ClientJobCloseModal';
import { ClientJobCreationWizard } from './ClientJobCreationWizard';
import { ClientJobDraftPreviewModal } from './ClientJobDraftPreviewModal';
import { ClientJobDuplicateModal } from './ClientJobDuplicateModal';
import { ClientJobFiltersBar } from './ClientJobFiltersBar';
import { ClientJobListCard } from './ClientJobListCard';
import { ClientJobPauseModal } from './ClientJobPauseModal';
import type { Job } from './ClientJobValidation';
import {
  buildDraftClientJob,
  buildDuplicateDraft,
  extractEditableJob,
  isValidDraftSaveResult,
} from './clientJobDuplication';
import {
  filterAndSortJobs,
  hasBudgetErrors,
  initialJobFilters,
  ownJobs,
  paginateJobs,
  validateBudgetFilters,
  type ClientJob,
  type JobFilters,
} from './clientJobFilters';
import {
  applyJobStatusUpdate,
  canTransitionJobStatus,
  hasClosureErrors,
  isValidCloseResult,
  isValidStatusChangeResult,
  validateClosureInput,
  type JobClosureInput,
  type JobToggleStatus,
} from './clientJobStatus';
import { createDevelopmentJobsSource, type ClientJobsSource, type JobPublisher } from './jobService';

const PAGE_SIZE = 5;

export interface ClientJobManagementPageProps {
  accountId: string;
  source?: ClientJobsSource | null;
  jobPublisher?: JobPublisher;
  onDirty?: (dirty: boolean) => void;
}

interface EditingDraftState {
  key: string;
  job: Job;
  step: number;
  attempted: boolean;
  notice: string;
}

interface DuplicationNotice {
  message: string;
  draft: ClientJob;
}

interface StatusNotice {
  message: string;
  jobId: string;
}

export function AuthenticatedClientJobManagement() {
  const { user, isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return <p role="status">Loading session…</p>;
  if (!isAuthenticated || user?.role !== 'Client' || user.status !== 'Active') {
    return <p role="alert">Sign in with an active client account to manage jobs.</p>;
  }
  return <ClientJobManagementPage accountId={user.id} />;
}

export function ClientJobManagementPage({ accountId, source, jobPublisher, onDirty }: ClientJobManagementPageProps) {
  const normalizedAccountId = accountId.trim();
  const isDevPreview = source === undefined && Boolean(createDevelopmentJobsSource) && Boolean(normalizedAccountId);
  const resolvedSource = useMemo(
    () => (source !== undefined ? source : isDevPreview ? createDevelopmentJobsSource?.(normalizedAccountId) : null),
    [source, isDevPreview, normalizedAccountId],
  );

  if (!normalizedAccountId) {
    return <p role="status" className="text-sm text-slate-600">Sign in to manage your jobs.</p>;
  }
  if (!resolvedSource) {
    return <p role="status" className="text-sm text-slate-600">Job management service is unavailable for this session.</p>;
  }

  return (
    <JobManagementContent
      key={`${resolvedSource.accountKey}:${normalizedAccountId}`}
      accountId={normalizedAccountId}
      source={resolvedSource}
      jobPublisher={jobPublisher}
      isDevPreview={isDevPreview}
      onDirty={onDirty}
    />
  );
}

function JobManagementContent({
  accountId,
  source,
  jobPublisher,
  isDevPreview,
  onDirty,
}: {
  accountId: string;
  source: ClientJobsSource;
  jobPublisher?: JobPublisher;
  isDevPreview: boolean;
  onDirty?: (dirty: boolean) => void;
}) {
  const [jobs, setJobs] = useState<ClientJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filters, setFilters] = useState<JobFilters>(initialJobFilters);
  const [page, setPage] = useState(1);
  const [duplicateTarget, setDuplicateTarget] = useState<ClientJob | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState('');
  const [duplicationNotice, setDuplicationNotice] = useState<DuplicationNotice | null>(null);
  const [pauseTarget, setPauseTarget] = useState<ClientJob | null>(null);
  const [pauseError, setPauseError] = useState('');
  const [closeTarget, setCloseTarget] = useState<ClientJob | null>(null);
  const [closeError, setCloseError] = useState('');
  const [closingId, setClosingId] = useState<string | null>(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<StatusNotice | null>(null);
  const [actionError, setActionError] = useState('');
  const [previewDraft, setPreviewDraft] = useState<ClientJob | null>(null);
  const [editingDraft, setEditingDraft] = useState<EditingDraftState | null>(null);
  const editCounterRef = useRef(0);
  const requestRef = useRef<AbortController | null>(null);
  const duplicatingRef = useRef<AbortController | null>(null);
  const statusRef = useRef<AbortController | null>(null);
  const { load } = source;
  const hasDraftApi = Boolean(jobPublisher?.saveDraft);
  const hasStatusApi = Boolean(source.updateStatus);
  const hasCloseApi = Boolean(source.closeJob);

  const refresh = useCallback(async () => {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true);
    setFailed(false);
    try {
      const data = await load(controller.signal);
      if (controller.signal.aborted) return;
      if (!Array.isArray(data)) throw new Error('Invalid job list');
      setJobs(ownJobs(data, accountId));
    } catch {
      if (!controller.signal.aborted) {
        setJobs([]);
        setFailed(true);
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }, [load, accountId]);

  useEffect(() => {
    void refresh();
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
      duplicatingRef.current?.abort();
      duplicatingRef.current = null;
      statusRef.current?.abort();
      statusRef.current = null;
    };
  }, [refresh]);

  const budgetErrors = useMemo(() => validateBudgetFilters(filters), [filters.minBudget, filters.maxBudget]);
  const budgetInvalid = hasBudgetErrors(budgetErrors);
  const filteredJobs = useMemo(() => filterAndSortJobs(jobs, filters), [jobs, filters]);
  const pagination = useMemo(() => paginateJobs(filteredJobs, page, PAGE_SIZE), [filteredJobs, page]);

  useEffect(() => {
    if (page !== pagination.page) setPage(pagination.page);
  }, [page, pagination.page]);

  function handleFilterChange(next: JobFilters) {
    setFilters(next);
    setPage(1);
  }

  function handleClearAll() {
    setFilters(initialJobFilters);
    setPage(1);
  }

  function openDraftEditor(job: Job, step = 0, notice = '', attempted = true) {
    editCounterRef.current += 1;
    setPreviewDraft(null);
    setEditingDraft({
      key: `draft-${editCounterRef.current}`,
      job,
      step,
      attempted,
      notice,
    });
  }

  function handleRequestDuplicate(job: ClientJob) {
    if (duplicatingRef.current) return;
    setDuplicateError('');
    setActionError('');
    setDuplicateTarget(job);
  }

  function handleCloseDuplicateModal() {
    if (duplicatingRef.current) return;
    setDuplicateError('');
    setDuplicateTarget(null);
  }

  async function handleConfirmDuplicate() {
    if (!duplicateTarget || duplicatingRef.current) return;
    setDuplicateError('');
    setActionError('');
    setDuplicationNotice(null);

    let draft: Job;
    try {
      draft = buildDuplicateDraft(duplicateTarget, accountId);
    } catch (err) {
      setDuplicateError(err instanceof Error ? err.message : 'Unable to duplicate this job.');
      return;
    }

    if (!jobPublisher?.saveDraft) {
      const title = duplicateTarget.title;
      setDuplicateTarget(null);
      openDraftEditor(
        draft,
        0,
        `Duplicated "${title}" into an editable draft. The backend draft-creation API is not connected yet, so this copy has not been saved to the server.`,
        true,
      );
      return;
    }

    const controller = new AbortController();
    duplicatingRef.current = controller;
    setDuplicatingId(duplicateTarget.id);
    try {
      const result = await jobPublisher.saveDraft(draft, controller.signal);
      if (controller.signal.aborted) return;
      if (!isValidDraftSaveResult(result)) {
        throw new Error('Missing draft confirmation');
      }
      if (result.status === 'rejected') {
        setDuplicateError(result.message || 'The server rejected this duplicate draft.');
        return;
      }

      const created = buildDraftClientJob(draft, accountId, result.jobId);
      setJobs(current => [created, ...current.filter(item => item.id !== created.id)]);
      setPage(1);
      setDuplicateTarget(null);
      setDuplicationNotice({
        draft: created,
        message: `Duplicated "${duplicateTarget.title}" as a new draft. Reference: ${created.id}.`,
      });
    } catch {
      if (!controller.signal.aborted) {
        const message = 'Could not create the duplicate draft. Please verify your connection and retry.';
        setDuplicateError(message);
        setActionError(message);
      }
    } finally {
      if (duplicatingRef.current === controller) {
        duplicatingRef.current = null;
        setDuplicatingId(null);
      }
    }
  }

  function handleRequestPause(job: ClientJob) {
    if (statusRef.current || duplicatingRef.current) return;
    setPauseError('');
    setActionError('');
    setStatusNotice(null);
    const check = canTransitionJobStatus(job, accountId, 'Paused');
    if (!check.allowed) {
      setActionError(check.reason);
      return;
    }
    setPauseTarget(job);
  }

  function handleClosePauseModal() {
    if (statusRef.current) return;
    setPauseError('');
    setPauseTarget(null);
  }

  async function applyStatusTransition(job: ClientJob, nextStatus: JobToggleStatus) {
    if (statusRef.current || duplicatingRef.current) return;
    const isPausing = nextStatus === 'Paused';
    setActionError('');
    setStatusNotice(null);
    if (isPausing) setPauseError('');

    const check = canTransitionJobStatus(job, accountId, nextStatus);
    if (!check.allowed) {
      if (isPausing) setPauseError(check.reason);
      else setActionError(check.reason);
      return;
    }

    if (!source.updateStatus) {
      const msg = 'Job status updates are unavailable because the client job lifecycle API is not connected.';
      if (isPausing) setPauseError(msg);
      else setActionError(msg);
      return;
    }

    const controller = new AbortController();
    statusRef.current = controller;
    setStatusUpdatingId(job.id);
    try {
      const result = await source.updateStatus(job.id, nextStatus, controller.signal);
      if (controller.signal.aborted) return;
      if (!isValidStatusChangeResult(result)) {
        throw new Error('Invalid status response');
      }
      if (result.status === 'rejected') {
        const msg = result.message || `Could not ${isPausing ? 'pause' : 'resume'} this job.`;
        if (isPausing) setPauseError(msg);
        else setActionError(msg);
        return;
      }
      if (result.job.ownerId !== accountId || result.job.id !== job.id) {
        throw new Error('Job ownership mismatch');
      }

      setJobs(current => applyJobStatusUpdate(current, result.job, accountId));
      if (isPausing) setPauseTarget(null);
      setStatusNotice({
        jobId: job.id,
        message: isPausing
          ? `Paused "${job.title}". New proposals are disabled and existing proposals are preserved.`
          : `Resumed "${job.title}". This job is accepting proposals again.`,
      });
    } catch {
      if (!controller.signal.aborted) {
        const msg = `Could not ${isPausing ? 'pause' : 'resume'} "${job.title}". Please verify your connection and try again.`;
        if (isPausing) setPauseError(msg);
        else setActionError(msg);
      }
    } finally {
      if (statusRef.current === controller) {
        statusRef.current = null;
        setStatusUpdatingId(null);
      }
    }
  }

  function handleRequestClose(job: ClientJob) {
    if (statusRef.current || duplicatingRef.current) return;
    setCloseError('');
    setActionError('');
    setStatusNotice(null);
    const check = canTransitionJobStatus(job, accountId, 'Closed');
    if (!check.allowed) {
      setActionError(check.reason);
      return;
    }
    setCloseTarget(job);
  }

  function handleCloseJobModal() {
    if (statusRef.current) return;
    setCloseError('');
    setCloseTarget(null);
  }

  async function handleConfirmClose(input: JobClosureInput) {
    if (!closeTarget || statusRef.current || duplicatingRef.current) return;
    setCloseError('');
    setActionError('');
    setStatusNotice(null);

    const transition = canTransitionJobStatus(closeTarget, accountId, 'Closed');
    if (!transition.allowed) {
      setCloseError(transition.reason);
      return;
    }

    const validationErrors = validateClosureInput(input);
    if (hasClosureErrors(validationErrors)) {
      setCloseError(validationErrors.reason || validationErrors.remarks || 'Invalid closure details.');
      return;
    }

    if (!source.closeJob) {
      setCloseError('Job closure is unavailable because the client job closure API is not connected.');
      return;
    }

    const job = closeTarget;
    const controller = new AbortController();
    statusRef.current = controller;
    setClosingId(job.id);
    try {
      const result = await source.closeJob(job.id, input, controller.signal);
      if (controller.signal.aborted) return;
      if (!isValidCloseResult(result)) {
        throw new Error('Invalid close response');
      }
      if (result.status === 'rejected') {
        setCloseError(result.message || 'Could not close this job.');
        return;
      }
      if (result.job.ownerId !== accountId || result.job.id !== job.id) {
        throw new Error('Job ownership mismatch');
      }

      setJobs(current => applyJobStatusUpdate(current, result.job, accountId));
      setCloseTarget(null);
      setStatusNotice({
        jobId: job.id,
        message: `Closed "${job.title}". Existing proposals and project records are preserved.`,
      });
      // Release lock before triggering a fresh authorized read from the source.
      if (statusRef.current === controller) {
        statusRef.current = null;
        setClosingId(null);
      }
      void refresh();
    } catch {
      if (!controller.signal.aborted) {
        setCloseError(`Could not close "${job.title}". Please verify your connection and try again.`);
      }
    } finally {
      if (statusRef.current === controller) {
        statusRef.current = null;
        setClosingId(null);
      }
    }
  }

  function handleEditExistingDraft(job: ClientJob, step = 0) {
    openDraftEditor(
      extractEditableJob(job),
      step,
      jobPublisher
        ? `Editing draft "${job.title}". Review all required fields before publishing.`
        : `Editing draft "${job.title}". Connect the job publishing API to save changes or publish.`,
      true,
    );
  }

  if (editingDraft) {
    return (
      <section aria-label="Edit draft job" className="space-y-4">
        <ClientJobCreationWizard
          key={editingDraft.key}
          accountId={accountId}
          publisher={jobPublisher}
          initialJob={editingDraft.job}
          initialStep={editingDraft.step}
          initialAttempted={editingDraft.attempted}
          contextNotice={editingDraft.notice}
          onDirty={onDirty}
          onCancel={() => {
            onDirty?.(false);
            setEditingDraft(null);
          }}
          onPublished={() => {
            onDirty?.(false);
            setEditingDraft(null);
            setDuplicationNotice(null);
            void refresh();
          }}
        />
      </section>
    );
  }

  const noticeHiddenByFilter = Boolean(
    duplicationNotice && !filteredJobs.some(item => item.id === duplicationNotice.draft.id),
  );
  const statusNoticeHiddenByFilter = Boolean(
    statusNotice && !filteredJobs.some(item => item.id === statusNotice.jobId),
  );
  const anyActionBusy = Boolean(duplicatingId || statusUpdatingId || closingId);

  return (
    <section aria-label="Manage jobs" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {isDevPreview && (
            <p className="text-xs font-medium text-amber-800">Development preview · Sample jobs</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading || anyActionBusy}
            onClick={() => void refresh()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw size={15} aria-hidden className={loading ? 'motion-safe:animate-spin' : undefined} />
            {failed ? 'Retry' : loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <a
            href="#client/jobs/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <CirclePlus size={16} aria-hidden />
            Post new job
          </a>
        </div>
      </div>

      {statusNotice && (
        <div
          role="status"
          className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-emerald-600" />
            <div className="min-w-0 space-y-1">
              <p className="font-medium">{statusNotice.message}</p>
              {statusNoticeHiddenByFilter && (
                <p className="text-xs text-emerald-800">
                  Your active filters currently hide this job. Clear filters to view its updated status in the list.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss status notice"
            onClick={() => setStatusNotice(null)}
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      )}

      {duplicationNotice && (
        <div
          role="status"
          className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-emerald-600" />
            <div className="min-w-0 space-y-1">
              <p className="font-medium">{duplicationNotice.message}</p>
              {noticeHiddenByFilter && (
                <p className="text-xs text-emerald-800">
                  Your active filters currently hide this draft. Clear filters or switch status to Draft to see it in the list.
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPreviewDraft(duplicationNotice.draft)}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <Eye size={13} aria-hidden />
                  Preview draft
                </button>
                <button
                  type="button"
                  onClick={() => handleEditExistingDraft(duplicationNotice.draft)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <Pencil size={13} aria-hidden />
                  Edit draft
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss duplication notice"
            onClick={() => setDuplicationNotice(null)}
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      )}

      {actionError && !duplicateTarget && (
        <div role="alert" className="flex items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
          <span>{actionError}</span>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setActionError('')}
            className="rounded p-1 hover:bg-rose-100"
          >
            <X size={15} aria-hidden />
          </button>
        </div>
      )}

      {!failed && !(loading && jobs.length === 0) && jobs.length > 0 && (
        <ClientJobFiltersBar
          filters={filters}
          budgetErrors={budgetErrors}
          totalCount={jobs.length}
          filteredCount={filteredJobs.length}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          onChange={handleFilterChange}
          onClearAll={handleClearAll}
        />
      )}

      {failed ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          Could not load your jobs. Please retry.
        </div>
      ) : loading && jobs.length === 0 ? (
        <p role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          Loading your jobs…
        </p>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="No jobs posted yet"
          description="Create your first job listing to start receiving proposals from freelancers."
          action={
            <a
              href="#client/jobs/new"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <CirclePlus size={16} aria-hidden />
              Post new job
            </a>
          }
        />
      ) : budgetInvalid ? null : filteredJobs.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matching jobs"
          description="No jobs match your current search and filter criteria. Try adjusting or clearing your filters."
          action={
            <button
              type="button"
              onClick={handleClearAll}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear all filters
            </button>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {pagination.items.map(job => (
              <ClientJobListCard
                key={job.id}
                job={job}
                accountId={accountId}
                duplicating={duplicatingId === job.id}
                statusUpdating={statusUpdatingId === job.id}
                closing={closingId === job.id}
                disableActions={anyActionBusy}
                onDuplicate={handleRequestDuplicate}
                onPreviewDraft={setPreviewDraft}
                onEditDraft={handleEditExistingDraft}
                onPause={hasStatusApi ? handleRequestPause : undefined}
                onResume={hasStatusApi ? target => void applyStatusTransition(target, 'Published') : undefined}
                onCloseJob={hasCloseApi ? handleRequestClose : undefined}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              aria-label="Job list pagination"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <span className="text-slate-600">
                Page <strong className="font-semibold text-slate-900">{pagination.page}</strong> of{' '}
                <strong className="font-semibold text-slate-900">{pagination.totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage(current => Math.max(1, current - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft size={15} aria-hidden />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage(current => Math.min(pagination.totalPages, current + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={15} aria-hidden />
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      <ClientJobCloseModal
        job={closeTarget}
        busy={Boolean(closeTarget && closingId === closeTarget.id)}
        error={closeError}
        onConfirm={input => void handleConfirmClose(input)}
        onClose={handleCloseJobModal}
      />

      <ClientJobPauseModal
        job={pauseTarget}
        busy={Boolean(pauseTarget && statusUpdatingId === pauseTarget.id)}
        error={pauseError}
        onConfirm={() => {
          if (pauseTarget) void applyStatusTransition(pauseTarget, 'Paused');
        }}
        onClose={handleClosePauseModal}
      />

      <ClientJobDuplicateModal
        job={duplicateTarget}
        hasDraftApi={hasDraftApi}
        busy={Boolean(duplicatingId)}
        error={duplicateError}
        onConfirm={() => void handleConfirmDuplicate()}
        onClose={handleCloseDuplicateModal}
      />

      <ClientJobDraftPreviewModal
        job={previewDraft}
        onClose={() => setPreviewDraft(null)}
        onEdit={(job, step) => handleEditExistingDraft(job, step)}
      />
    </section>
  );
}
