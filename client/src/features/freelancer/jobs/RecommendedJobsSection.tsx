import { Sparkles } from 'lucide-react';

export interface RecommendedJob {
  id: string;
  title: string;
  matchPercent: number;
  budgetLabel: string;
  skills: string[];
}

const DEFAULT_RECOMMENDED: RecommendedJob[] = [
  {
    id: 'job-1',
    title: 'React + TypeScript Admin Dashboard',
    matchPercent: 95,
    budgetLabel: '$1,200 - $1,800 fixed',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'job-2',
    title: 'Node.js REST API & MongoDB Schema',
    matchPercent: 89,
    budgetLabel: '$35 - $55/hr',
    skills: ['Node.js', 'Express', 'MongoDB'],
  },
];

interface RecommendedJobsSectionProps {
  jobs?: RecommendedJob[];
  onSelect?: (jobId: string) => void;
}

export function RecommendedJobsSection({
  jobs = DEFAULT_RECOMMENDED,
  onSelect,
}: RecommendedJobsSectionProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <Sparkles className="h-4 w-4 text-indigo-600" />
        Recommended for You
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {jobs.map((job) => (
          <button
            key={job.id}
            type="button"
            onClick={() => onSelect?.(job.id)}
            className="flex flex-col rounded-xl border border-slate-200/80 p-4 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">{job.title}</span>
              <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                {job.matchPercent}% match
              </span>
            </div>
            <span className="mt-1 text-xs text-slate-500">{job.budgetLabel}</span>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
