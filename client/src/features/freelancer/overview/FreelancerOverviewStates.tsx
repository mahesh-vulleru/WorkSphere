import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export function FreelancerOverviewSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
        >
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="mt-4 h-8 w-16 rounded bg-slate-200" />
          <div className="mt-6 h-3 w-32 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function FreelancerOverviewEmpty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <Inbox className="h-10 w-10 text-slate-400" />
      <h2 className="mt-3 text-base font-semibold text-slate-900">No activity yet</h2>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Complete your profile and submit your first proposal to see overview stats here.
      </p>
    </div>
  );
}

export function FreelancerOverviewError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-6 py-12 text-center">
      <AlertTriangle className="h-10 w-10 text-rose-500" />
      <h2 className="mt-3 text-base font-semibold text-rose-900">Failed to load overview</h2>
      <p className="mt-1 text-sm text-rose-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700"
      >
        <RefreshCw className="h-4 w-4" />
        Retry
      </button>
    </div>
  );
}
