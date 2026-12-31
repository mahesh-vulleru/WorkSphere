import { History } from 'lucide-react';

export interface RecentlyViewedJob {
  id: string;
  title: string;
  category: string;
  viewedAt: string;
}

const DEFAULT_RECENT: RecentlyViewedJob[] = [
  {
    id: 'job-3',
    title: 'SaaS Landing Page Redesign',
    category: 'UI/UX Design',
    viewedAt: '2026-12-31T09:15:00.000Z',
  },
  {
    id: 'job-1',
    title: 'React + TypeScript Admin Dashboard',
    category: 'Web Development',
    viewedAt: '2026-12-30T17:40:00.000Z',
  },
];

interface RecentlyViewedJobsProps {
  items?: RecentlyViewedJob[];
  onSelect?: (jobId: string) => void;
  onClear?: () => void;
}

export function RecentlyViewedJobs({
  items = DEFAULT_RECENT,
  onSelect,
  onClear,
}: RecentlyViewedJobsProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <History className="h-4 w-4 text-slate-500" />
          Recently Viewed
        </h2>
        {items.length > 0 && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            Clear
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No recently viewed jobs.</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {items.map((job) => (
            <li key={job.id}>
              <button
                type="button"
                onClick={() => onSelect?.(job.id)}
                className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:text-indigo-600"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{job.title}</p>
                  <p className="text-xs text-slate-500">{job.category}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-400">
                  {new Date(job.viewedAt).toLocaleDateString()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
