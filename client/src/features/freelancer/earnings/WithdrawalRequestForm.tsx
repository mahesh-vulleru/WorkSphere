import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface WithdrawalRequestFormProps {
  availableBalance: number;
  currency?: string;
  onRequest?: (amount: number) => Promise<void>;
}

export function WithdrawalRequestForm({
  availableBalance,
  currency = 'USD',
  onRequest,
}: WithdrawalRequestFormProps) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }
    if (numeric > availableBalance) {
      setError('Amount exceeds your available balance.');
      return;
    }
    setError(null);
    setSubmitted(false);
    setIsSubmitting(true);
    try {
      await onRequest?.(numeric);
      setSubmitted(true);
      setAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit withdrawal request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Request Withdrawal</h2>
      <p className="mt-1 text-xs text-slate-500">
        Payouts are processed through the shared payment service. Available:{' '}
        {currency} {availableBalance.toLocaleString()}
      </p>

      {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}
      {submitted && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          Withdrawal request submitted for server confirmation.
        </p>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="number"
          min={1}
          max={availableBalance}
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSubmitting || availableBalance <= 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <ArrowUpRight className="h-4 w-4" />
          {isSubmitting ? 'Submitting...' : 'Request Payout'}
        </button>
      </form>
    </section>
  );
}
