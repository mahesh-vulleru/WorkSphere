import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Briefcase, CheckCircle2, EyeOff, RefreshCw } from 'lucide-react';
import { ApproveJobModal } from '../../components/admin/jobs/ApproveJobModal';
import { RemoveJobModal } from '../../components/admin/jobs/RemoveJobModal';
import { apiRequest } from '../../services/api';

export interface QueuedJob {
  id: string;
  title: string;
  clientName: string;
  category: string;
  budgetMin?: number;
  budgetMax?: number;
  budget?: number;
  budgetType?: 'Fixed' | 'Hourly';
  submittedAt?: string;
  createdAt?: string;
  status: string;
  reported?: boolean;
  hidden?: boolean;
}

interface ModerationQueueResponse {
  success: boolean;
  data: QueuedJob[];
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function formatDate(value?: string): string {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : DATE_FORMATTER.format(parsed);
}

function formatBudget(job: QueuedJob): string {
  const suffix = job.budgetType === 'Hourly' ? '/hr' : '';
  if (typeof job.budgetMin === 'number' && typeof job.budgetMax === 'number') {
    return `$${job.budgetMin.toLocaleString()}–$${job.budgetMax.toLocaleString()}${suffix}`;
  }
  if (typeof job.budget === 'number') {
    return `$${job.budget.toLocaleString()}${suffix}`;
  }
  return '—';
}

export function AdminJobModerationQueuePage() {
  const [jobs, setJobs] = useState<QueuedJob[]>([]);
  const [approveTarget, setApproveTarget] = useState<{ id: string; title: string } | null>(null);
  const [hideTarget, setHideTarget] = useState<{ id: string; title: string } | null>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<ModerationQueueResponse>(
        '/admin/jobs?status=Pending'
      );
      setJobs(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setJobs([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load moderation queue. Ensure GET /api/admin/jobs is available.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const handleConfirmApprove = async () => {
    if (!approveTarget || isApproving) return;

    setIsApproving(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await apiRequest(`/admin/jobs/${encodeURIComponent(approveTarget.id)}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Approved' }),
      });

      setJobs((prev) => prev.filter((j) => j.id !== approveTarget.id));
      setActionSuccess(`Approved "${approveTarget.title}".`);
      setApproveTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to approve job. Ensure PATCH /api/admin/jobs/:id/approve is available.'
      );
      setApproveTarget(null);
    } finally {
      setIsApproving(false);
    }
  };

  const handleConfirmHide = async (reason?: string) => {
    if (!hideTarget || isHiding) return;

    setIsHiding(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await apiRequest(`/admin/jobs/${encodeURIComponent(hideTarget.id)}/hide`, {
        method: 'PATCH',
        body: JSON.stringify({ hidden: true, ...(reason ? { reason } : {}) }),
      });

      // Keep the record visible for Admin review with Hidden visibility status.
      setJobs((prev) =>
        prev.map((j) =>
          j.id === hideTarget.id ? { ...j, hidden: true, status: 'Hidden' } : j
        )
      );
      setActionSuccess(`Hidden "${hideTarget.title}" from public job discovery.`);
      setHideTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to hide job. Ensure PATCH /api/admin/jobs/:id/hide is available.'
      );
      setHideTarget(null);
    } finally {
      setIsHiding(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Admin Job Moderation
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Moderation Queue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pending job postings awaiting administrator review.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadQueue()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </header>

      {/* Feedback Banners */}
      {actionSuccess && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {actionSuccess}
        </div>
      )}
      {actionError && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          <AlertCircle className="h-4 w-4 text-rose-600" />
          {actionError}
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
          aria-busy="true"
          aria-label="Loading moderation queue"
        >
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="flex animate-pulse items-center justify-between gap-4 px-6 py-4">
                <div className="space-y-2">
                  <div className="h-3.5 w-52 rounded bg-slate-200" />
                  <div className="h-3 w-32 rounded bg-slate-100" />
                </div>
                <div className="hidden h-4 w-28 rounded bg-slate-100 md:block" />
                <div className="hidden h-4 w-24 rounded bg-slate-200 sm:block" />
                <div className="h-6 w-20 rounded-full bg-amber-100" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        /* Error State */
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-14 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Failed to load moderation queue
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadQueue()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : jobs.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Briefcase className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No jobs awaiting moderation
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            You&apos;re all caught up. New Pending job postings will appear here automatically.
          </p>
        </div>
      ) : (
        /* Queue Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Job Title
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Client
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Budget
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Submitted
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-900">{job.title}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {job.clientName}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">
                      {job.category}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-semibold text-slate-900">
                      {formatBudget(job)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                      {formatDate(job.submittedAt ?? job.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                          job.hidden || job.status === 'Hidden'
                            ? 'bg-slate-100 text-slate-700 ring-slate-200/80'
                            : 'bg-amber-50 text-amber-700 ring-amber-200/80'
                        }`}
                      >
                        {job.hidden ? 'Hidden' : job.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {job.status === 'Pending' && !job.hidden && (
                          <button
                            type="button"
                            disabled={isApproving}
                            onClick={() => setApproveTarget({ id: job.id, title: job.title })}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </button>
                        )}
                        {(job.reported || job.status === 'Flagged') && !job.hidden && (
                          <button
                            type="button"
                            disabled={isHiding}
                            onClick={() => setHideTarget({ id: job.id, title: job.title })}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <EyeOff className="h-3.5 w-3.5" />
                            Hide Job
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {approveTarget && (
        <ApproveJobModal
          jobTitle={approveTarget.title}
          isSubmitting={isApproving}
          onCancel={() => setApproveTarget(null)}
          onConfirm={() => void handleConfirmApprove()}
        />
      )}

      {hideTarget && (
        <RemoveJobModal
          job={{
            id: hideTarget.id,
            title: hideTarget.title,
            clientName: '',
            clientEmail: '',
            category: '',
            budgetMin: 0,
            budgetMax: 0,
            budgetType: 'Fixed',
            postedAt: '',
            status: 'Flagged',
            hidden: false,
            description: '',
            skills: [],
            proposalCount: 0,
            moderationHistory: [],
          }}
          isSubmitting={isHiding}
          onCancel={() => setHideTarget(null)}
          onConfirm={(reason) => void handleConfirmHide(reason)}
        />
      )}
    </div>
  );
}
