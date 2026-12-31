import { AlertCircle, RefreshCw, Scale } from 'lucide-react';
import type { SupportDispute } from '../../services/supportService';

interface DisputeQueueProps {
  disputes: SupportDispute[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

function getDisputeReference(dispute: SupportDispute): string {
  return dispute.projectTitle || dispute.projectId || dispute._id.slice(-8).toUpperCase();
}

function getRelatedUsers(dispute: SupportDispute): string {
  const parts = [dispute.clientName, dispute.freelancerName].filter(Boolean);
  return parts.length > 0 ? parts.join(' vs ') : 'Not specified';
}

export function DisputeQueue({ disputes, loading, error, onRetry }: DisputeQueueProps) {
  if (loading) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 h-5 w-44 animate-pulse rounded bg-slate-200" />
        <div className="space-y-3">
          {[1, 2, 3].map((row) => (
            <div key={row} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-900 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="text-sm font-semibold">Unable to load dispute queue</h2>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
            </div>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 self-start rounded-lg bg-white px-3 py-2 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-300 hover:bg-rose-100"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          )}
        </div>
      </section>
    );
  }

  if (disputes.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <Scale className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">No disputes in queue</h2>
        <p className="mt-1 text-sm text-slate-500">
          Submitted disputes will appear here for support review.
        </p>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">Dispute Support Queue</h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {disputes.length} {disputes.length === 1 ? 'dispute' : 'disputes'}
          </span>
        </div>
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-medium uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-6 py-3">Dispute Reference</th>
              <th scope="col" className="px-6 py-3">Related Users</th>
              <th scope="col" className="px-6 py-3">Status</th>
              <th scope="col" className="px-6 py-3">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {disputes.map((dispute) => (
              <tr key={dispute._id} className="hover:bg-slate-50">
                <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                  {getDisputeReference(dispute)}
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                  {getRelatedUsers(dispute)}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                    {dispute.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                  {new Date(dispute.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="divide-y divide-slate-200 md:hidden">
        {disputes.map((dispute) => (
          <div key={dispute._id} className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">
                {getDisputeReference(dispute)}
              </span>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {dispute.status}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span>{getRelatedUsers(dispute)}</span>
              <span>{new Date(dispute.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
