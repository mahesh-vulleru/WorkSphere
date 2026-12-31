interface ProposalSuccessStats {
  total: number;
  viewed: number;
  shortlisted: number;
  accepted: number;
  rejected: number;
}

const DEFAULT_STATS: ProposalSuccessStats = {
  total: 24,
  viewed: 18,
  shortlisted: 9,
  accepted: 5,
  rejected: 7,
};

interface ProposalSuccessAnalyticsProps {
  stats?: ProposalSuccessStats;
}

export function ProposalSuccessAnalytics({ stats = DEFAULT_STATS }: ProposalSuccessAnalyticsProps) {
  const safeDiv = (num: number, den: number) => (den > 0 ? Math.round((num / den) * 100) : 0);

  const rows = [
    { label: 'View Rate', value: safeDiv(stats.viewed, stats.total), color: 'bg-sky-500' },
    { label: 'Shortlist Rate', value: safeDiv(stats.shortlisted, stats.total), color: 'bg-amber-500' },
    { label: 'Win Rate', value: safeDiv(stats.accepted, stats.total), color: 'bg-emerald-500' },
    { label: 'Rejection Rate', value: safeDiv(stats.rejected, stats.total), color: 'bg-rose-400' },
  ];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Proposal Success Analytics</h2>
        <span className="text-xs text-slate-500">{stats.total} submitted</span>
      </div>
      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={row.label}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-medium text-slate-600">{row.label}</span>
              <span className="font-semibold text-slate-900">{row.value}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
