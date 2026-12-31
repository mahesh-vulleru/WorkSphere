import { useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { ClientActivityCard } from './ClientActivityCard';
import { ClientActivityFilters } from './ClientActivityFilters';
import { useClientActivities } from './useClientActivities';
import { developmentActivity } from './developmentActivity';
import {
  activitiesCsv, filterActivities, initialFilters, localDay, statistics,
  type Activity, type ActivitySource,
} from './activity';

const pageSize = 5;
const button = 'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium hover:bg-brand-50 disabled:opacity-50';

export function ClientActivityExport({ items }: { items: Activity[] }) {
  function download() {
    const file = new Blob(['\uFEFF', activitiesCsv(items)], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'client-activities.csv';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <button type="button" className={button} disabled={!items.length} onClick={download}>
      <Download size={16} aria-hidden /> Export CSV
    </button>
  );
}

export function ClientActivityStats({ stats }: { stats: ReturnType<typeof statistics> }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Object.entries(stats).map(([label, value]) => (
        <div key={label} className="rounded-xl bg-slate-50 px-4 py-3">
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="text-xl font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ClientActivityTimeline({ source = developmentActivity }: { source?: ActivitySource | null }) {
  if (!source?.accountKey.trim()) return null;
  const scope = source === developmentActivity ? 'demo' : 'account';
  const key = `worksphere.activities.${scope}.${source.accountKey}`;
  return <Timeline key={key} source={source} storageKey={key} />;
}

function Timeline({ source, storageKey }: { source: ActivitySource; storageKey: string }) {
  const { items, refresh, loading, failed, manage, temporary } = useClientActivities(source.load, storageKey);
  const [filters, setFilters] = useState(initialFilters);
  const [limit, setLimit] = useState(pageSize);
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const stats = statistics(items, now);
  const matches = filterActivities(items, filters);
  const invalid = filters.to && filters.from > filters.to;
  const groups = new Map<string, Activity[]>();
  for (const item of matches.slice(0, limit)) {
    const day = localDay(item.timestamp);
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day)?.push(item);
  }

  return (
    <section aria-label="Recent activity" className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Recent activity</h2>
          {source === developmentActivity && <p className="text-xs text-amber-800">Development preview · Sample activity</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} disabled={loading} onClick={refresh}>
            <RefreshCw size={16} aria-hidden className={loading ? 'motion-safe:animate-spin' : ''} />
            {failed ? 'Retry' : loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <ClientActivityExport items={matches} />
        </div>
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-rose-700">Could not load activities. Please retry.</p>
      ) : loading && !items.length ? (
        <p role="status">Loading activities…</p>
      ) : (
        <>
          <ClientActivityStats stats={stats} />
          <ClientActivityFilters value={filters} change={next => {
            setFilters(next);
            setLimit(pageSize);
          }} />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-sm">
            <span role="status">{matches.length} {matches.length === 1 ? 'result' : 'results'}</span>
            <button type="button" className={button} disabled={!stats.Unread}
              onClick={() => manage({ type: 'all' })}>Mark all as read</button>
          </div>
          {temporary && <p role="status">Changes are available only for this visit.</p>}
          {invalid ? <p role="alert">Choose an end date on or after the start date.</p>
            : !matches.length && <p>{items.length ? 'No activities match your filters.' : 'No activity yet.'}</p>}
          {Array.from(groups, ([day, rows]) => (
            <div key={day}>
              <h3 className="mb-3 text-sm font-semibold text-slate-600">
                {day === localDay(now) ? 'Today' : new Date(rows[0].timestamp).toLocaleDateString(undefined, { dateStyle: 'long' })}
              </h3>
              <ol>
                {rows.map(item => <ClientActivityCard key={item.id} item={item} now={now} manage={manage} />)}
              </ol>
            </div>
          ))}
          {matches.length > limit && (
            <button type="button" className={`${button} w-full`} onClick={() => setLimit(limit + pageSize)}>Load more</button>
          )}
        </>
      )}
    </section>
  );
}
