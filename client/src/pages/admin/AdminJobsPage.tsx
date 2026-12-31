import { useCallback, useEffect, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  AdminJobsEmpty,
  AdminJobsError,
  AdminJobsTableSkeleton,
} from '../../components/admin/jobs/AdminJobsStates';
import { JobDetailsModal } from '../../components/admin/jobs/JobDetailsModal';
import { RejectJobModal } from '../../components/admin/jobs/RejectJobModal';
import { RemoveJobModal } from '../../components/admin/jobs/RemoveJobModal';
import {
  approveAdminJob,
  fetchAdminJobs,
  hideOrRemoveAdminJob,
  rejectAdminJob,
} from '../../services/adminJobsService';
import type {
  AdminJobSortField,
  AdminJobStatus,
  AdminJobsResponse,
  AdminModeratedJob,
  SortDirection,
} from '../../types/adminJobs';

const PAGE_SIZE = 6;

const STATUS_BADGE_MAP: Record<AdminJobStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80',
  Published: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
  Rejected: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80',
  Closed: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200/80',
  Flagged: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200/80',
};

function formatBudget(job: AdminModeratedJob): string {
  const min = `$${job.budgetMin.toLocaleString()}`;
  const max = `$${job.budgetMax.toLocaleString()}`;
  return job.budgetType === 'Hourly' ? `${min}–${max}/hr` : `${min}–${max}`;
}

export interface AdminJobsPageProps {
  simulateError?: boolean;
}

export function AdminJobsPage({ simulateError = false }: AdminJobsPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AdminJobStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<AdminJobSortField>('postedAt');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [page, setPage] = useState(1);

  const [response, setResponse] = useState<AdminJobsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [selectedJob, setSelectedJob] = useState<AdminModeratedJob | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminModeratedJob | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminModeratedJob | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminJobs(
        {
          search,
          status: statusFilter,
          category: categoryFilter,
          sortBy,
          sortDir,
          page,
          pageSize: PAGE_SIZE,
        },
        { simulateError }
      );
      setResponse(data);
      if (data.page !== page) {
        setPage(data.page);
      }
    } catch (err) {
      setResponse(null);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter, categoryFilter, sortBy, sortDir, page, simulateError]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const handleSort = (field: AdminJobSortField) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir(field === 'title' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setPage(1);
  };

  const handleApprove = async (job: AdminModeratedJob) => {
    setIsMutating(true);
    setError(null);
    try {
      const updated = await approveAdminJob(job.id);
      if (selectedJob?.id === updated.id) setSelectedJob(updated);
      setSuccessMessage(`Approved "${updated.title}".`);
      await loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve job.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmReject = async (reason: string) => {
    if (!rejectTarget) return;
    setIsMutating(true);
    setError(null);
    try {
      const updated = await rejectAdminJob(rejectTarget.id, reason);
      if (selectedJob?.id === updated.id) setSelectedJob(updated);
      setRejectTarget(null);
      setSuccessMessage(`Rejected "${updated.title}".`);
      await loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject job.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmRemove = async (reason?: string) => {
    if (!removeTarget) return;
    setIsMutating(true);
    setError(null);
    try {
      const updated = await hideOrRemoveAdminJob(removeTarget.id, reason);
      if (selectedJob?.id === updated.id) setSelectedJob(updated);
      setRemoveTarget(null);
      setSuccessMessage(`Hidden "${updated.title}" from marketplace listings.`);
      await loadJobs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to hide job.');
    } finally {
      setIsMutating(false);
    }
  };

  const hasFilters =
    search.trim().length > 0 || statusFilter !== 'All' || categoryFilter !== 'All';
  const startEntry =
    response && response.total > 0 ? (response.page - 1) * response.pageSize + 1 : 0;
  const endEntry =
    response && response.total > 0
      ? Math.min(response.page * response.pageSize, response.total)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-brand-700">
              Admin Job Moderation
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Job Postings Review
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Approve, reject with reason, or hide inappropriate job postings across WorkSphere.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadJobs()}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </header>

        {/* Mock-data & auth notice */}
        <div className="mb-5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-800">
          Using temporary mock job moderation data. Connect <code>/api/admin/jobs</code> with
          backend admin authorization and persistent audit logs before production use.
        </div>

        {/* Success banner */}
        {successMessage && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {successMessage}
            </span>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Toolbar */}
        <section
          aria-label="Job search and filters"
          className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by job title or client name..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              aria-label="Search jobs by title or client name"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'All' | AdminJobStatus);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Published">Published</option>
              <option value="Rejected">Rejected</option>
              <option value="Closed">Closed</option>
              <option value="Flagged">Flagged</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="All">All Categories</option>
              {(response?.categories ?? []).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-brand-600 hover:bg-brand-50"
              >
                Reset
              </button>
            )}
          </div>
        </section>

        {/* Table / States */}
        {isLoading ? (
          <AdminJobsTableSkeleton />
        ) : error ? (
          <AdminJobsError message={error} onRetry={() => void loadJobs()} />
        ) : !response || response.items.length === 0 ? (
          <AdminJobsEmpty hasFilters={hasFilters} onResetFilters={handleResetFilters} />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort('title')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Job Title
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Client
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Category
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort('budgetMax')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Budget
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort('postedAt')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Posted
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSort('status')}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Status
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {response.items.map((job) => (
                    <tr key={job.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="truncate font-semibold text-slate-900">{job.title}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {job.id}
                            {job.hidden ? ' · Hidden' : ''}
                          </p>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {job.clientName}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">
                        {job.category}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs font-semibold text-slate-900">
                        {formatBudget(job)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                        {job.postedAt}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE_MAP[job.status]}`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedJob(job)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            title="View job details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>
                          {job.status === 'Pending' && (
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => void handleApprove(job)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60"
                              title="Approve job"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setRejectTarget(job)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            title="Reject job"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRemoveTarget(job)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            title="Hide or remove job"
                          >
                            <EyeOff className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-6 py-3.5 sm:flex-row">
              <p className="text-xs text-slate-600">
                Showing <span className="font-semibold text-slate-900">{startEntry}</span>–
                <span className="font-semibold text-slate-900">{endEntry}</span> of{' '}
                <span className="font-semibold text-slate-900">{response.total}</span> jobs
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={response.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>

                {Array.from({ length: response.totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors ${
                      pageNum === response.page
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={response.page >= response.totalPages}
                  onClick={() => setPage((p) => Math.min(response.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <JobDetailsModal
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
        onApprove={(job) => void handleApprove(job)}
        onRequestReject={(job) => setRejectTarget(job)}
        onRequestRemove={(job) => setRemoveTarget(job)}
      />
      <RejectJobModal
        job={rejectTarget}
        isSubmitting={isMutating}
        onCancel={() => setRejectTarget(null)}
        onConfirm={(reason) => void handleConfirmReject(reason)}
      />
      <RemoveJobModal
        job={removeTarget}
        isSubmitting={isMutating}
        onCancel={() => setRemoveTarget(null)}
        onConfirm={(reason) => void handleConfirmRemove(reason)}
      />
    </div>
  );
}
