import { AlertCircle, Briefcase, RefreshCw } from 'lucide-react';

export function AdminJobsTableSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading job postings"
    >
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="flex animate-pulse items-center justify-between gap-4 px-6 py-4">
            <div className="space-y-2">
              <div className="h-3.5 w-56 rounded bg-slate-200" />
              <div className="h-3 w-36 rounded bg-slate-100" />
            </div>
            <div className="hidden h-5 w-28 rounded bg-slate-100 md:block" />
            <div className="hidden h-4 w-24 rounded bg-slate-200 sm:block" />
            <div className="h-6 w-20 rounded-full bg-slate-200" />
            <div className="h-8 w-28 rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

interface AdminJobsEmptyProps {
  hasFilters: boolean;
  onResetFilters: () => void;
}

export function AdminJobsEmpty({ hasFilters, onResetFilters }: AdminJobsEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <Briefcase className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900">No job postings found</h2>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500">
        {hasFilters
          ? 'No jobs match your current search or filter settings.'
          : 'There are no job postings awaiting moderation right now.'}
      </p>
      {hasFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

interface AdminJobsErrorProps {
  message: string;
  onRetry: () => void;
}

export function AdminJobsError({ message, onRetry }: AdminJobsErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-14 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900">Unable to load job postings</h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}
