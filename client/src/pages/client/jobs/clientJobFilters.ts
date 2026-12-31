import { estimate, type Job } from './ClientJobValidation.ts';

export const JOB_STATUSES = ['Draft', 'Published', 'Paused', 'Closed'] as const;
export type ClientJobStatus = (typeof JOB_STATUSES)[number];

export interface ClientJobClosure {
  reason: string;
  remarks?: string;
  closedAt: string;
  closedBy?: string;
}

export interface ClientJob extends Job {
  id: string;
  ownerId: string;
  status: ClientJobStatus;
  createdAt: string;
  updatedAt?: string;
  proposalsCount?: number;
  closure?: ClientJobClosure;
}

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'highest_budget', label: 'Highest budget' },
  { value: 'lowest_budget', label: 'Lowest budget' },
] as const;

export type JobSortOption = (typeof SORT_OPTIONS)[number]['value'];

export interface JobFilters {
  query: string;
  status: ClientJobStatus | 'All';
  minBudget: string;
  maxBudget: string;
  sortBy: JobSortOption;
}

export const initialJobFilters: JobFilters = {
  query: '',
  status: 'All',
  minBudget: '',
  maxBudget: '',
  sortBy: 'newest',
};

export type BudgetFilterErrors = Partial<Record<'minBudget' | 'maxBudget' | 'range', string>>;

export type ActiveFilterKey = 'query' | 'status' | 'minBudget' | 'maxBudget' | 'sortBy';

export interface ActiveFilterChip {
  key: ActiveFilterKey;
  label: string;
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

const MAX_BUDGET_FILTER = 100_000_000;
const BUDGET_PATTERN = /^\d+(\.\d{1,2})?$/;

export function ownJobs(jobs: readonly ClientJob[], accountId: string): ClientJob[] {
  const normalized = accountId.trim();
  if (!normalized) return [];
  return jobs.filter(job => job.ownerId === normalized);
}

function parseBudgetBound(raw: string): { value: number | null; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: null };
  if (trimmed.startsWith('-')) {
    return { value: null, error: 'Budget cannot be negative.' };
  }
  if (!BUDGET_PATTERN.test(trimmed)) {
    return { value: null, error: 'Enter a valid amount with up to two decimal places.' };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num > MAX_BUDGET_FILTER) {
    return { value: null, error: 'Enter a budget of 100,000,000 or less.' };
  }
  return { value: num };
}

export function validateBudgetFilters(filters: Pick<JobFilters, 'minBudget' | 'maxBudget'>): BudgetFilterErrors {
  const errors: BudgetFilterErrors = {};
  const min = parseBudgetBound(filters.minBudget);
  const max = parseBudgetBound(filters.maxBudget);
  if (min.error) errors.minBudget = min.error;
  if (max.error) errors.maxBudget = max.error;
  if (!min.error && !max.error && min.value !== null && max.value !== null && min.value > max.value) {
    errors.range = 'Minimum budget cannot exceed maximum budget.';
  }
  return errors;
}

export function hasBudgetErrors(errors: BudgetFilterErrors): boolean {
  return Boolean(errors.minBudget || errors.maxBudget || errors.range);
}

export function getJobBudgetRange(job: Job): { min: number; max: number } | null {
  return estimate(job);
}

function timestampOf(value: string): number {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function compareByNewest(a: ClientJob, b: ClientJob): number {
  const diff = timestampOf(b.createdAt) - timestampOf(a.createdAt);
  return diff !== 0 ? diff : a.id.localeCompare(b.id);
}

export function filterAndSortJobs(jobs: readonly ClientJob[], filters: JobFilters): ClientJob[] {
  const budgetErrors = validateBudgetFilters(filters);
  if (hasBudgetErrors(budgetErrors)) return [];

  const minBound = parseBudgetBound(filters.minBudget).value;
  const maxBound = parseBudgetBound(filters.maxBudget).value;
  const hasBudgetFilter = minBound !== null || maxBound !== null;
  const query = filters.query.trim().toLowerCase();

  const matched = jobs.filter(job => {
    if (filters.status !== 'All' && job.status !== filters.status) return false;

    if (query) {
      const matchesTitle = job.title.toLowerCase().includes(query);
      const matchesDescription = job.description.toLowerCase().includes(query);
      const matchesSkill = job.skills.some(skill => skill.toLowerCase().includes(query));
      if (!matchesTitle && !matchesDescription && !matchesSkill) return false;
    }

    if (hasBudgetFilter) {
      const range = getJobBudgetRange(job);
      if (!range) return false;
      if (minBound !== null && range.max < minBound) return false;
      if (maxBound !== null && range.min > maxBound) return false;
    }

    return true;
  });

  const sorted = [...matched];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case 'oldest': {
        const diff = timestampOf(a.createdAt) - timestampOf(b.createdAt);
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      }
      case 'highest_budget': {
        const rangeA = getJobBudgetRange(a);
        const rangeB = getJobBudgetRange(b);
        if (!rangeA && !rangeB) return compareByNewest(a, b);
        if (!rangeA) return 1;
        if (!rangeB) return -1;
        const diff = rangeB.max - rangeA.max;
        if (diff !== 0) return diff;
        const minDiff = rangeB.min - rangeA.min;
        return minDiff !== 0 ? minDiff : compareByNewest(a, b);
      }
      case 'lowest_budget': {
        const rangeA = getJobBudgetRange(a);
        const rangeB = getJobBudgetRange(b);
        if (!rangeA && !rangeB) return compareByNewest(a, b);
        if (!rangeA) return 1;
        if (!rangeB) return -1;
        const diff = rangeA.min - rangeB.min;
        if (diff !== 0) return diff;
        const maxDiff = rangeA.max - rangeB.max;
        return maxDiff !== 0 ? maxDiff : compareByNewest(a, b);
      }
      case 'newest':
      default:
        return compareByNewest(a, b);
    }
  });

  return sorted;
}

export function paginateJobs<T>(items: readonly T[], requestedPage: number, pageSize = 5): PaginationResult<T> {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const page = Math.min(Math.max(1, Math.floor(requestedPage) || 1), totalPages);
  const start = (page - 1) * safeSize;
  const slice = items.slice(start, start + safeSize);
  return {
    items: slice,
    page,
    pageSize: safeSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: totalItems === 0 ? 0 : start + slice.length,
  };
}

function formatFilterNumber(raw: string): string {
  const parsed = Number(raw.trim());
  if (!Number.isFinite(parsed)) return raw.trim();
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(parsed);
}

export function getActiveFilters(filters: JobFilters): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];
  if (filters.query.trim()) {
    chips.push({ key: 'query', label: `Search: "${filters.query.trim()}"` });
  }
  if (filters.status !== 'All') {
    chips.push({ key: 'status', label: `Status: ${filters.status}` });
  }
  if (filters.minBudget.trim()) {
    chips.push({ key: 'minBudget', label: `Min budget: ${formatFilterNumber(filters.minBudget)}` });
  }
  if (filters.maxBudget.trim()) {
    chips.push({ key: 'maxBudget', label: `Max budget: ${formatFilterNumber(filters.maxBudget)}` });
  }
  if (filters.sortBy !== 'newest') {
    const label = SORT_OPTIONS.find(option => option.value === filters.sortBy)?.label ?? filters.sortBy;
    chips.push({ key: 'sortBy', label: `Sort: ${label}` });
  }
  return chips;
}

export function hasActiveFilters(filters: JobFilters): boolean {
  return getActiveFilters(filters).length > 0;
}

export function removeFilter(filters: JobFilters, key: ActiveFilterKey): JobFilters {
  switch (key) {
    case 'query':
      return { ...filters, query: '' };
    case 'status':
      return { ...filters, status: 'All' };
    case 'minBudget':
      return { ...filters, minBudget: '' };
    case 'maxBudget':
      return { ...filters, maxBudget: '' };
    case 'sortBy':
      return { ...filters, sortBy: 'newest' };
  }
}
