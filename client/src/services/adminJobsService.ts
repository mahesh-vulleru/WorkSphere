import { MOCK_ADMIN_JOBS } from '../data/adminJobsMockData';
import type {
  AdminJobsQuery,
  AdminJobsResponse,
  AdminModeratedJob,
  ModerationLogEntry,
} from '../types/adminJobs';

/**
 * In-memory copy used for temporary mock moderation state.
 * IMPORTANT: Replace with authenticated `/api/admin/jobs` endpoints where
 * admin permissions (`requireAdmin`) and audit logging are strictly enforced
 * on the backend.
 */
let jobsStore: AdminModeratedJob[] = MOCK_ADMIN_JOBS.map((job) => ({
  ...job,
  skills: [...job.skills],
  moderationHistory: [...job.moderationHistory],
}));

function nowTimestamp(): string {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function appendLog(
  job: AdminModeratedJob,
  action: ModerationLogEntry['action'],
  reason?: string
): ModerationLogEntry[] {
  const entry: ModerationLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    reason: reason?.trim() || undefined,
    moderator: 'Admin Moderator',
    timestamp: nowTimestamp(),
  };
  return [entry, ...job.moderationHistory];
}

export async function fetchAdminJobs(
  query: AdminJobsQuery,
  options?: { simulateError?: boolean }
): Promise<AdminJobsResponse> {
  await new Promise((resolve) => setTimeout(resolve, 250));

  if (options?.simulateError) {
    throw new Error('Unable to load job postings. Please try again.');
  }

  const normalizedSearch = query.search.trim().toLowerCase();
  const categories = Array.from(new Set(jobsStore.map((j) => j.category))).sort();

  const filtered = jobsStore.filter((job) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      job.title.toLowerCase().includes(normalizedSearch) ||
      job.clientName.toLowerCase().includes(normalizedSearch);
    const matchesStatus = query.status === 'All' || job.status === query.status;
    const matchesCategory = query.category === 'All' || job.category === query.category;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    switch (query.sortBy) {
      case 'title':
        comparison = a.title.localeCompare(b.title);
        break;
      case 'budgetMax':
        comparison = a.budgetMax - b.budgetMax;
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'postedAt':
      default:
        comparison = a.postedAt.localeCompare(b.postedAt);
        break;
    }
    return query.sortDir === 'asc' ? comparison : -comparison;
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const safePage = Math.min(Math.max(1, query.page), totalPages);
  const start = (safePage - 1) * query.pageSize;

  return {
    items: sorted.slice(start, start + query.pageSize),
    total,
    page: safePage,
    pageSize: query.pageSize,
    totalPages,
    categories,
  };
}

export async function approveAdminJob(jobId: string): Promise<AdminModeratedJob> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const idx = jobsStore.findIndex((j) => j.id === jobId);
  if (idx === -1) throw new Error('Job posting not found.');

  const updated: AdminModeratedJob = {
    ...jobsStore[idx],
    status: 'Published',
    hidden: false,
    rejectionReason: undefined,
    moderationHistory: appendLog(jobsStore[idx], 'Approved'),
  };
  jobsStore = [...jobsStore.slice(0, idx), updated, ...jobsStore.slice(idx + 1)];
  return updated;
}

export async function rejectAdminJob(jobId: string, reason: string): Promise<AdminModeratedJob> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  if (!reason.trim()) {
    throw new Error('A rejection reason is required.');
  }
  const idx = jobsStore.findIndex((j) => j.id === jobId);
  if (idx === -1) throw new Error('Job posting not found.');

  const updated: AdminModeratedJob = {
    ...jobsStore[idx],
    status: 'Rejected',
    rejectionReason: reason.trim(),
    moderationHistory: appendLog(jobsStore[idx], 'Rejected', reason),
  };
  jobsStore = [...jobsStore.slice(0, idx), updated, ...jobsStore.slice(idx + 1)];
  return updated;
}

export async function hideOrRemoveAdminJob(
  jobId: string,
  reason?: string
): Promise<AdminModeratedJob> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  const idx = jobsStore.findIndex((j) => j.id === jobId);
  if (idx === -1) throw new Error('Job posting not found.');

  const updated: AdminModeratedJob = {
    ...jobsStore[idx],
    hidden: true,
    status: 'Closed',
    moderationHistory: appendLog(
      jobsStore[idx],
      'Hidden',
      reason?.trim() || 'Hidden from marketplace due to policy review.'
    ),
  };
  jobsStore = [...jobsStore.slice(0, idx), updated, ...jobsStore.slice(idx + 1)];
  return updated;
}
