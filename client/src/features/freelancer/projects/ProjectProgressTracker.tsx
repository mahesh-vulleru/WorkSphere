import { CheckCircle2, Circle } from 'lucide-react';
import type { ProjectMilestone } from './types';

interface ProjectProgressTrackerProps {
  milestones: ProjectMilestone[];
}

export function ProjectProgressTracker({ milestones }: ProjectProgressTrackerProps) {
  const total = milestones.length;
  const approved = milestones.filter((m) => m.status === 'approved').length;
  const percent = total > 0 ? Math.round((approved / total) * 100) : 0;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">Project Progress</h2>
        <span className="text-sm font-bold text-indigo-600">{percent}%</span>
      </div>
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {approved} of {total} milestones approved
      </p>
      <ul className="mt-4 space-y-2">
        {milestones.map((ms) => {
          const done = ms.status === 'approved';
          return (
            <li
              key={ms.id}
              className={`flex items-center justify-between gap-2 text-xs ${
                done ? 'text-emerald-700' : 'text-slate-600'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300" />
                )}
                {ms.title}
              </span>
              <span className="capitalize text-slate-400">{ms.status.replace('_', ' ')}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
