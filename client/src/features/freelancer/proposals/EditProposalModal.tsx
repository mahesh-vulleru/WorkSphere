import { useState, type FormEvent } from 'react';
import { Save, X } from 'lucide-react';
import type { FreelancerProposal } from './types';

interface EditProposalModalProps {
  proposal: FreelancerProposal;
  onClose: () => void;
  onSave: (
    proposalId: string,
    updates: { coverLetter: string; bidAmount: number; estimatedDeliveryDays: number }
  ) => Promise<void>;
}

export function EditProposalModal({ proposal, onClose, onSave }: EditProposalModalProps) {
  const [coverLetter, setCoverLetter] = useState(proposal.coverLetter);
  const [bidAmount, setBidAmount] = useState(String(proposal.bidAmount));
  const [days, setDays] = useState(String(proposal.estimatedDeliveryDays));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (coverLetter.trim().length < 20) {
      setError('Cover letter must be at least 20 characters.');
      return;
    }
    const parsedBid = Number(bidAmount);
    const parsedDays = Number(days);
    if (!Number.isFinite(parsedBid) || parsedBid <= 0 || !Number.isInteger(parsedDays) || parsedDays < 1) {
      setError('Enter valid bid amount and delivery days.');
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await onSave(proposal.id, {
        coverLetter: coverLetter.trim(),
        bidAmount: parsedBid,
        estimatedDeliveryDays: parsedDays,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update proposal.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Edit Proposal</h2>
            <p className="text-xs text-slate-500">{proposal.jobTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <textarea
            rows={4}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="number"
              min={1}
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              placeholder="Bid amount"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="number"
              min={1}
              value={days}
              onChange={(e) => setDays(e.target.value)}
              placeholder="Delivery days"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
