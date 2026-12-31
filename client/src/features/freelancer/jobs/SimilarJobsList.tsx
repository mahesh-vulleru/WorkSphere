import { ArrowRight } from 'lucide-react';

export interface SimilarJobItem {
  id: string;
  title: string;
  category: string;
  budgetLabel: string;
  sharedSkills: string[];
}

interface SimilarJobsListProps {
  items: SimilarJobItem[];
  onSelect?: (jobId: string) => void;
}

export function SimilarJobsList({ items, onSelect }: SimilarJobsListProps) {
  if (items.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Similar Jobs</h2>
      <ul className="mt-3 divide-y divide-slate-100">
        {items.map((job) => (
          <li key={job.id}>
            <button
              type="button"
              onClick={() => onSelect?.(job.id)}
              className="group flex w-full items-center justify-between gap-3 py-3 text-left"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                  {job.title}
                </p>
                <p className="text-xs text-slate-500">
                  {job.category} · {job.budgetLabel}
                </p>
                {job.sharedSkills.length > 0 && (
                  <p className="mt-1 text-[11px] text-indigo-600">
                    Matches: {job.sharedSkills.join(', ')}
                  </p>
                )}
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
