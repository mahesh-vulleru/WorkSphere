import type { LucideIcon } from 'lucide-react';

interface FreelancerStatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconClassName: string;
  progress?: number;
}

export function FreelancerStatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClassName,
  progress,
}: FreelancerStatCardProps) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        {typeof progress === 'number' && (
          <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}
        <p className="truncate text-xs text-slate-500">{subtitle}</p>
      </div>
    </article>
  );
}
