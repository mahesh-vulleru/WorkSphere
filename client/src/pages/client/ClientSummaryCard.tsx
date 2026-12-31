import { ArrowUpRight, BriefcaseBusiness, Files, Flag, FolderKanban } from 'lucide-react';
import type { ClientOverviewCounts } from './clientOverviewService';
import type { DashboardLink } from './navigation';

export const metrics = [
  { key: 'openJobs', label: 'Total Open Jobs', icon: BriefcaseBusiness, color: 'bg-brand-50 text-brand-700' },
  { key: 'proposalsReceived', label: 'Proposals Received', icon: Files, color: 'bg-sky-50 text-sky-700' },
  { key: 'activeProjects', label: 'Active Projects', icon: FolderKanban, color: 'bg-emerald-50 text-emerald-700' },
  { key: 'pendingMilestones', label: 'Pending Milestones', icon: Flag, color: 'bg-amber-50 text-amber-700' },
] as const;

export type SummaryLinks = Partial<Record<keyof ClientOverviewCounts, DashboardLink['href']>>;

interface ClientSummaryCardProps {
  metric: (typeof metrics)[number];
  count?: number;
  href?: DashboardLink['href'];
}

const compact = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });

export function ClientSummaryCard({ metric, count, href }: ClientSummaryCardProps) {
  const { label, icon: Icon, color } = metric;
  const classes = 'block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm motion-safe:transition-shadow hover:shadow-md';

  if (count === undefined) {
    return (
      <div aria-hidden className={`${classes} motion-safe:animate-pulse`}>
        <div className="h-10 w-10 rounded-xl bg-slate-100" />
        <div className="mt-4 h-5 w-32 rounded bg-slate-100" />
        <div className="mt-1 h-9 w-16 rounded bg-slate-100" />
      </div>
    );
  }

  const content = (
    <>
      <div className="flex items-center justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}>
          <Icon size={21} aria-hidden />
        </span>
        {href && <ArrowUpRight size={18} aria-hidden className="text-slate-400" />}
      </div>
      <h3 className="mt-4 text-sm font-medium text-slate-600">{label}</h3>
      <p className="mt-1 text-3xl font-bold tracking-tight" title={count.toLocaleString()}>
        <span aria-hidden>{compact.format(count)}</span>
        <span className="sr-only">{count.toLocaleString()}</span>
      </p>
    </>
  );

  return href ? (
    <a href={href} className={`${classes} hover:border-brand-500 focus-visible:outline-brand-600`}>{content}</a>
  ) : (
    <article aria-label={label} className={classes}>{content}</article>
  );
}
