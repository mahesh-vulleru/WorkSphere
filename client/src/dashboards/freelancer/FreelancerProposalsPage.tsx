import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchMyProposals, withdrawProposal } from '../../features/freelancer/proposals/proposalsService';
import type { FreelancerProposal, ProposalStatus } from '../../features/freelancer/proposals/types';

const STATUS_STYLES: Record<ProposalStatus, string> = {
  pending: 'bg-amber-50 text-amber-700',
  shortlisted: 'bg-sky-50 text-sky-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700',
  withdrawn: 'bg-slate-100 text-slate-600',
};

export function FreelancerProposalsPage() {
  const [proposals, setProposals] = useState<FreelancerProposal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProposals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setProposals(await fetchMyProposals());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load proposals.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleWithdraw = async (proposalId: string) => {
    setError(null);
    setWithdrawingId(proposalId);
    try {
      const updated = await withdrawProposal(proposalId);
      setProposals((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to withdraw proposal.');
    } finally {
      setWithdrawingId(null);
    }
  };

  useEffect(() => {
    void loadProposals();
  }, [loadProposals]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Proposals</h1>
          <p className="mt-1 text-sm text-slate-500">Track submitted proposals and their statuses.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadProposals()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
          <p className="text-sm font-medium text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadProposals()}
            className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      ) : proposals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm text-slate-500">You have not submitted any proposals yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {proposals.map((proposal) => (
            <article
              key={proposal.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-base font-semibold text-slate-900">{proposal.jobTitle}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{proposal.coverLetter}</p>
                <p className="mt-2 text-xs text-slate-500">
                  ${proposal.bidAmount.toLocaleString()} {proposal.bidType === 'hourly' ? '/hr' : 'fixed'} ·{' '}
                  {proposal.estimatedDeliveryDays} days · Submitted{' '}
                  {new Date(proposal.submittedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[proposal.status]}`}
                >
                  {proposal.status}
                </span>
                {(proposal.status === 'pending' || proposal.status === 'shortlisted') && (
                  <button
                    type="button"
                    onClick={() => void handleWithdraw(proposal.id)}
                    disabled={withdrawingId === proposal.id}
                    className="rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  >
                    {withdrawingId === proposal.id ? 'Withdrawing...' : 'Withdraw'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
