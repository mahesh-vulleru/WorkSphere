import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export function AdminOverviewSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading admin overview">
      {/* KPI skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <div className="h-3.5 w-24 rounded bg-slate-200" />
                <div className="h-8 w-20 rounded bg-slate-200" />
              </div>
              <div className="h-11 w-11 rounded-xl bg-slate-200" />
            </div>
            <div className="mt-5 h-4 w-32 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Charts skeleton */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {Array.from({ length: 2 }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
          >
            <div className="h-4 w-36 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-56 rounded bg-slate-100" />
            <div className="mt-6 h-56 w-full rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>

      {/* Activity skeleton */}
      <div className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="h-4 w-44 rounded bg-slate-200" />
        <div className="mt-5 space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-xl bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-1/3 rounded bg-slate-200" />
                <div className="h-3 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface AdminOverviewEmptyProps {
  onReload: () => void;
}

export function AdminOverviewEmpty({ onReload }: AdminOverviewEmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <Inbox className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">No overview data available</h2>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        There are no marketplace metrics, analytics points, or activity events for the selected
        period yet.
      </p>
      <button
        type="button"
        onClick={onReload}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
      >
        <RefreshCw className="h-4 w-4" />
        Reload overview
      </button>
    </div>
  );
}

interface AdminOverviewErrorProps {
  message: string;
  onRetry: () => void;
}

export function AdminOverviewError({ message, onRetry }: AdminOverviewErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-14 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertCircle className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">Failed to load analytics</h2>
      <p className="mt-2 max-w-md text-sm text-slate-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"
      >
        <RefreshCw className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}
