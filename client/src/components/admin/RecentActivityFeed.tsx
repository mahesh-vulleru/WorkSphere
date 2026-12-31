import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  ShieldCheck,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import type { ActivityCategory, RecentActivityItem } from '../../types/admin';

interface RecentActivityFeedProps {
  items: RecentActivityItem[];
}

const CATEGORY_STYLE_MAP: Record<
  ActivityCategory,
  { icon: LucideIcon; iconClass: string; badgeClass: string }
> = {
  user_joined: {
    icon: UserPlus,
    iconClass: 'bg-indigo-50 text-indigo-600',
    badgeClass: 'bg-indigo-50 text-indigo-700',
  },
  job_posted: {
    icon: Briefcase,
    iconClass: 'bg-sky-50 text-sky-600',
    badgeClass: 'bg-sky-50 text-sky-700',
  },
  project_started: {
    icon: FolderKanban,
    iconClass: 'bg-violet-50 text-violet-600',
    badgeClass: 'bg-violet-50 text-violet-700',
  },
  project_completed: {
    icon: CheckCircle2,
    iconClass: 'bg-emerald-50 text-emerald-600',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
  dispute_opened: {
    icon: AlertTriangle,
    iconClass: 'bg-rose-50 text-rose-600',
    badgeClass: 'bg-rose-50 text-rose-700',
  },
  dispute_resolved: {
    icon: ShieldCheck,
    iconClass: 'bg-teal-50 text-teal-600',
    badgeClass: 'bg-teal-50 text-teal-700',
  },
};

export function RecentActivityFeed({ items }: RecentActivityFeedProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Recent Platform Activity</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Latest marketplace events across users, projects, and disputes
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {items.length} events
        </span>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-sm text-slate-500">
          No recent platform activity recorded for this timeframe.
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100">
          {items.map((item) => {
            const style = CATEGORY_STYLE_MAP[item.category];
            const Icon = style.icon;

            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconClass}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${style.badgeClass}`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.actor}</p>
                  </div>
                </div>

                <time className="shrink-0 pl-13 text-xs font-medium text-slate-400 sm:pl-0 sm:text-right">
                  {item.timestamp}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
