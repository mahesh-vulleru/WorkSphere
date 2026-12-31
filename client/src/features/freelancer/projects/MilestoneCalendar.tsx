import { CalendarDays } from 'lucide-react';
import type { ProjectMilestone } from './types';

interface MilestoneCalendarProps {
  milestones: ProjectMilestone[];
}

const STATUS_DOT: Record<ProjectMilestone['status'], string> = {
  pending: 'bg-slate-400',
  in_progress: 'bg-sky-500',
  submitted: 'bg-amber-500',
  approved: 'bg-emerald-500',
};

export function MilestoneCalendar({ milestones }: MilestoneCalendarProps) {
  const sorted = [...milestones].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <CalendarDays className="h-4 w-4 text-indigo-600" />
        Milestone Schedule
      </h2>
      {sorted.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No upcoming milestones.</p>
      ) : (
        <ol className="mt-4 divide-y divide-slate-100">
          {sorted.map((ms) => {
            const date = new Date(ms.dueDate);
            return (
              <li key={ms.id} className="flex items-center gap-3 py-3">
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <span className="text-[10px] font-semibold uppercase">
                    {date.toLocaleString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-sm font-bold leading-none">{date.getDate()}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{ms.title}</p>
                  <p className="text-xs text-slate-500">${ms.amount.toLocaleString()}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs capitalize text-slate-600">
                  <span className={`h-2 w-2 rounded-full ${STATUS_DOT[ms.status]}`} />
                  {ms.status.replace('_', ' ')}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
