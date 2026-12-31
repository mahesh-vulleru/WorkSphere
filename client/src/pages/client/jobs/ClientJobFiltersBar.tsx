import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  getActiveFilters,
  JOB_STATUSES,
  removeFilter,
  SORT_OPTIONS,
  type ActiveFilterKey,
  type BudgetFilterErrors,
  type JobFilters,
  type JobSortOption,
} from './clientJobFilters';

interface ClientJobFiltersBarProps {
  filters: JobFilters;
  budgetErrors: BudgetFilterErrors;
  totalCount: number;
  filteredCount: number;
  startIndex: number;
  endIndex: number;
  onChange: (next: JobFilters) => void;
  onClearAll: () => void;
}

const inputBase =
  'block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-brand-600';

const inputInvalid = 'border-rose-500 focus:outline-rose-600';

export function ClientJobFiltersBar({
  filters,
  budgetErrors,
  totalCount,
  filteredCount,
  startIndex,
  endIndex,
  onChange,
  onClearAll,
}: ClientJobFiltersBarProps) {
  const activeChips = getActiveFilters(filters);
  const hasRangeError = Boolean(budgetErrors.range);
  const hasAnyBudgetError = Boolean(budgetErrors.minBudget || budgetErrors.maxBudget || budgetErrors.range);

  function handleRemove(key: ActiveFilterKey) {
    onChange(removeFilter(filters, key));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="min-w-0 sm:col-span-2 lg:col-span-2">
          <label htmlFor="client-job-search" className="mb-1 block text-xs font-medium text-slate-600">
            Search jobs
          </label>
          <div className="relative">
            <Search size={16} aria-hidden className="pointer-events-none absolute left-3 top-2.5 text-slate-400" />
            <input
              id="client-job-search"
              type="search"
              value={filters.query}
              onChange={event => onChange({ ...filters, query: event.target.value })}
              placeholder="Search title, description, or skills"
              aria-label="Search jobs by title, description, or skills"
              className={`${inputBase} pl-9 pr-9`}
            />
            {filters.query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => onChange({ ...filters, query: '' })}
                className="absolute right-1 top-1 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={16} aria-hidden />
              </button>
            )}
          </div>
        </div>

        <div className="min-w-0">
          <label htmlFor="client-job-status" className="mb-1 block text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="client-job-status"
            value={filters.status}
            onChange={event => onChange({ ...filters, status: event.target.value as JobFilters['status'] })}
            className={inputBase}
          >
            <option value="All">All statuses</option>
            {JOB_STATUSES.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label htmlFor="client-job-min-budget" className="mb-1 block text-xs font-medium text-slate-600">
            Min budget
          </label>
          <input
            id="client-job-min-budget"
            type="text"
            inputMode="decimal"
            placeholder="0"
            value={filters.minBudget}
            onChange={event => onChange({ ...filters, minBudget: event.target.value })}
            aria-invalid={Boolean(budgetErrors.minBudget || hasRangeError)}
            aria-describedby={budgetErrors.minBudget || hasRangeError ? 'client-job-budget-errors' : undefined}
            className={`${inputBase} ${budgetErrors.minBudget || hasRangeError ? inputInvalid : ''}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="client-job-max-budget" className="mb-1 block text-xs font-medium text-slate-600">
            Max budget
          </label>
          <input
            id="client-job-max-budget"
            type="text"
            inputMode="decimal"
            placeholder="Any"
            value={filters.maxBudget}
            onChange={event => onChange({ ...filters, maxBudget: event.target.value })}
            aria-invalid={Boolean(budgetErrors.maxBudget || hasRangeError)}
            aria-describedby={budgetErrors.maxBudget || hasRangeError ? 'client-job-budget-errors' : undefined}
            className={`${inputBase} ${budgetErrors.maxBudget || hasRangeError ? inputInvalid : ''}`}
          />
        </div>

        <div className="min-w-0">
          <label htmlFor="client-job-sort" className="mb-1 block text-xs font-medium text-slate-600">
            Sort by
          </label>
          <select
            id="client-job-sort"
            value={filters.sortBy}
            onChange={event => onChange({ ...filters, sortBy: event.target.value as JobSortOption })}
            className={inputBase}
          >
            {SORT_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      {hasAnyBudgetError && (
        <ul
          id="client-job-budget-errors"
          role="alert"
          className="list-disc space-y-0.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 pl-8 text-xs font-medium text-rose-800"
        >
          {budgetErrors.minBudget && <li>Minimum budget: {budgetErrors.minBudget}</li>}
          {budgetErrors.maxBudget && <li>Maximum budget: {budgetErrors.maxBudget}</li>}
          {budgetErrors.range && <li>{budgetErrors.range}</li>}
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <p role="status" className="text-slate-700">
            {hasAnyBudgetError ? (
              <span className="font-medium text-rose-700">Fix budget filter errors to view matching jobs</span>
            ) : filteredCount === 0 ? (
              <span>
                Showing <strong className="font-semibold text-slate-900">0</strong> of{' '}
                <strong className="font-semibold text-slate-900">{totalCount}</strong>{' '}
                {totalCount === 1 ? 'job' : 'jobs'}
              </span>
            ) : (
              <span>
                Showing <strong className="font-semibold tabular-nums text-slate-900">{startIndex}–{endIndex}</strong> of{' '}
                <strong className="font-semibold tabular-nums text-slate-900">{filteredCount}</strong> matching{' '}
                {filteredCount === 1 ? 'job' : 'jobs'}
                {filteredCount !== totalCount && (
                  <span className="text-slate-500"> ({totalCount} total)</span>
                )}
              </span>
            )}
          </p>
          {activeChips.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
              <SlidersHorizontal size={12} aria-hidden />
              {activeChips.length} active
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onClearAll}
          disabled={activeChips.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw size={13} aria-hidden />
          Clear all filters
        </button>
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
          {activeChips.map(chip => (
            <span
              key={chip.key}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 py-1 pl-3 pr-1.5 text-xs font-medium text-brand-900"
            >
              <span className="truncate">{chip.label}</span>
              <button
                type="button"
                aria-label={`Remove ${chip.label} filter`}
                onClick={() => handleRemove(chip.key)}
                className="rounded-full p-0.5 text-brand-700 hover:bg-brand-100"
              >
                <X size={13} aria-hidden />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
