import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, AlertTriangle, Eye, RefreshCw } from 'lucide-react';
import { DisputeDetailPanel } from '../../components/admin/disputes/DisputeDetailPanel';
import { apiRequest } from '../../services/api';

export interface MarketplaceDispute {
  id: string;
  projectTitle?: string;
  clientName?: string;
  freelancerName?: string;
  reason?: string;
  status: string;
  submittedAt?: string;
  createdAt?: string;
}

interface DisputesApiResponse {
  success: boolean;
  data: MarketplaceDispute[];
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function formatDate(value?: string): string {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : DATE_FORMATTER.format(parsed);
}

function getDisputeStatusBadge(status: string): string {
  const normalized = status.toLowerCase();
  if (normalized === 'resolved' || normalized === 'closed') {
    return 'bg-emerald-50 text-emerald-700 ring-emerald-200/80';
  }
  if (normalized === 'open' || normalized === 'pending' || normalized === 'escalated') {
    return 'bg-rose-50 text-rose-700 ring-rose-200/80';
  }
  if (normalized === 'under review' || normalized === 'in review') {
    return 'bg-amber-50 text-amber-700 ring-amber-200/80';
  }
  return 'bg-slate-100 text-slate-700 ring-slate-200/80';
}

export function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<MarketplaceDispute[]>([]);
  const [selectedDisputeId, setSelectedDisputeId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDisputes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<DisputesApiResponse>('/admin/disputes');
      setDisputes(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setDisputes([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load disputes. Ensure GET /api/admin/disputes is available.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDisputes();
  }, [loadDisputes]);

  if (selectedDisputeId) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <DisputeDetailPanel
          disputeId={selectedDisputeId}
          onBack={() => setSelectedDisputeId(null)}
          onDecisionRecorded={() => void loadDisputes()}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Admin Oversight
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Disputes
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pending and resolved marketplace disputes reported across WorkSphere.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDisputes()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </header>

      {/* Loading State */}
      {isLoading ? (
        <div
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
          aria-busy="true"
          aria-label="Loading disputes"
        >
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="flex animate-pulse items-center justify-between gap-4 px-6 py-4">
                <div className="space-y-2">
                  <div className="h-3.5 w-28 rounded bg-slate-200" />
                  <div className="h-3 w-48 rounded bg-slate-100" />
                </div>
                <div className="hidden h-4 w-28 rounded bg-slate-100 md:block" />
                <div className="h-6 w-20 rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        /* Error State */
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-14 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Failed to load disputes
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadDisputes()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : disputes.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">No disputes found</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            There are no pending or resolved marketplace disputes to display.
          </p>
        </div>
      ) : (
        /* Disputes Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Dispute ID
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Project Title
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Client
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Freelancer
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Reason
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Submitted
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {disputes.map((dispute) => (
                  <tr key={dispute.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-semibold text-slate-500">
                      {dispute.id}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {dispute.projectTitle || '—'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {dispute.clientName || '—'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {dispute.freelancerName || '—'}
                    </td>
                    <td className="max-w-xs truncate px-6 py-4 text-slate-600">
                      {dispute.reason || '—'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getDisputeStatusBadge(dispute.status)}`}
                      >
                        {dispute.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                      {formatDate(dispute.submittedAt ?? dispute.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedDisputeId(dispute.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
