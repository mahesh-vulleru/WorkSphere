import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';

interface AdminStatCardProps {
  title: string;
  value: number;
  changePercent: number;
  icon: LucideIcon;
  iconClassName: string;
  invertTrendColor?: boolean;
  subtitle: string;
}

export function AdminStatCard({
  title,
  value,
  changePercent,
  icon: Icon,
  iconClassName,
  invertTrendColor = false,
  subtitle,
}: AdminStatCardProps) {
  const isPositive = changePercent >= 0;
  const isGoodTrend = invertTrendColor ? !isPositive : isPositive;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value.toLocaleString()}
          </p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
            isGoodTrend ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {isPositive ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {Math.abs(changePercent).toFixed(1)}%
        </span>
        <span className="truncate text-xs text-slate-500">{subtitle}</span>
      </div>
    </article>
  );
}
