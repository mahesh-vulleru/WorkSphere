import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { submitProposal } from './proposalsService';
import type { ProposalBidType } from './types';
import { validateProposalInput, type ProposalValidationErrors } from './validation';

interface SubmitProposalFormProps {
  jobId: string;
  jobTitle: string;
  defaultBidType?: ProposalBidType;
  onSubmitted?: () => void;
}

export function SubmitProposalForm({
  jobId,
  jobTitle,
  defaultBidType = 'fixed',
  onSubmitted,
}: SubmitProposalFormProps) {
  const [coverLetter, setCoverLetter] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [bidType, setBidType] = useState<ProposalBidType>(defaultBidType);
  const [estimatedDeliveryDays, setEstimatedDeliveryDays] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ProposalValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    const payload = {
      coverLetter: coverLetter.trim(),
      bidAmount: Number(bidAmount),
      bidType,
      estimatedDeliveryDays: Number(estimatedDeliveryDays),
      attachmentUrl: attachmentUrl.trim() || undefined,
    };
    const validationErrors = validateProposalInput(payload);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);
    try {
      await submitProposal(jobId, jobTitle, payload);
      setSuccess(true);
      setCoverLetter('');
      setBidAmount('');
      setEstimatedDeliveryDays('');
      setAttachmentUrl('');
      onSubmitted?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit proposal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Submit Proposal</h2>
        <p className="text-sm text-slate-500">{jobTitle}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          Proposal submitted successfully.
        </div>
      )}

      <div>
        <label htmlFor="coverLetter" className="block text-sm font-medium text-slate-700">
          Cover Letter
        </label>
        <textarea
          id="coverLetter"
          rows={4}
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Explain why you are a great fit for this project..."
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        {fieldErrors.coverLetter && (
          <p className="mt-1 text-xs text-rose-600">{fieldErrors.coverLetter}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="bidAmount" className="block text-sm font-medium text-slate-700">
            Bid Amount (USD)
          </label>
          <input
            id="bidAmount"
            type="number"
            min={1}
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {fieldErrors.bidAmount && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.bidAmount}</p>
          )}
        </div>
        <div>
          <label htmlFor="bidType" className="block text-sm font-medium text-slate-700">
            Bid Type
          </label>
          <select
            id="bidType"
            value={bidType}
            onChange={(e) => setBidType(e.target.value as ProposalBidType)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            <option value="fixed">Fixed</option>
            <option value="hourly">Hourly</option>
          </select>
          {fieldErrors.bidType && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.bidType}</p>
          )}
        </div>
        <div>
          <label htmlFor="estimatedDeliveryDays" className="block text-sm font-medium text-slate-700">
            Delivery (days)
          </label>
          <input
            id="estimatedDeliveryDays"
            type="number"
            min={1}
            value={estimatedDeliveryDays}
            onChange={(e) => setEstimatedDeliveryDays(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {fieldErrors.estimatedDeliveryDays && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.estimatedDeliveryDays}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="attachmentUrl" className="block text-sm font-medium text-slate-700">
          Attachment URL (optional)
        </label>
        <input
          id="attachmentUrl"
          type="url"
          value={attachmentUrl}
          onChange={(e) => setAttachmentUrl(e.target.value)}
          placeholder="https://..."
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        {fieldErrors.attachmentUrl && (
          <p className="mt-1 text-xs text-rose-600">{fieldErrors.attachmentUrl}</p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isSubmitting ? 'Submitting...' : 'Submit Proposal'}
        </button>
      </div>
    </form>
  );
}
