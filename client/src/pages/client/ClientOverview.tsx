import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ClientSummaryCard, metrics, type SummaryLinks } from './ClientSummaryCard';
import { developmentOverview, type ClientOverviewCounts, type ClientOverviewSource } from './clientOverviewService';

interface ClientOverviewProps {
  source?: ClientOverviewSource | null;
  links?: SummaryLinks;
}

export function ClientOverview({ source = developmentOverview, links }: ClientOverviewProps) {
  if (!source) {
    return <p role="status" className="text-sm text-slate-600">Dashboard statistics are not yet available.</p>;
  }

  return <Summary key={source.accountKey} source={source} links={links} />;
}

function Summary({ source, links }: { source: ClientOverviewSource; links?: SummaryLinks }) {
  const [snapshot, setSnapshot] = useState<{ counts: ClientOverviewCounts; updated: Date }>();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const { load } = source;

  const refresh = useCallback(async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setFailed(false);
    try {
      const counts = await load(controller.signal);
      if (controller.signal.aborted) return;
      if (metrics.some(({ key }) => !Number.isSafeInteger(counts[key]) || counts[key] < 0)) {
        throw new Error('Invalid overview counts');
      }
      setSnapshot({ counts, updated: new Date() });
    } catch {
      if (!controller.signal.aborted) {
        setSnapshot(undefined);
        setFailed(true);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }, [load]);

  useEffect(() => {
    void refresh();
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [refresh]);

  const empty = snapshot && metrics.every(({ key }) => snapshot.counts[key] === 0);

  return (
    <section aria-label="Activity summary" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Activity summary</h2>
          {source === developmentOverview && (
            <p className="text-xs font-medium text-amber-800">Development preview · Sample data</p>
          )}
          <div role="status" className="text-sm text-slate-600">
            {loading ? (snapshot ? 'Refreshing…' : 'Loading summary…') : snapshot && (
              <time dateTime={snapshot.updated.toISOString()}>Last updated {snapshot.updated.toLocaleString()}</time>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={refresh}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-brand-50 focus-visible:outline-brand-600 disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw size={16} aria-hidden className={loading ? 'motion-safe:animate-spin' : undefined} />
          {failed ? 'Retry' : 'Refresh'}
        </button>
      </div>
      {failed ? (
        <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          Unable to load your summary. Please try again.
        </p>
      ) : (
        <div aria-busy={loading} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map(metric => (
            <ClientSummaryCard
              key={metric.key}
              metric={metric}
              count={snapshot?.counts[metric.key]}
              href={links?.[metric.key]}
            />
          ))}
        </div>
      )}
      {empty && <p className="text-sm text-slate-600">No current jobs, proposals, projects or pending milestones.</p>}
    </section>
  );
}
