import { Wallet } from 'lucide-react';

interface AvailableBalanceCardProps {
  amount: number;
  currency?: string;
  onRequestWithdrawal?: () => void;
}

export function AvailableBalanceCard({
  amount,
  currency = 'USD',
  onRequestWithdrawal,
}: AvailableBalanceCardProps) {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-emerald-800">Available Balance</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{formatted}</p>
          <p className="mt-1 text-xs text-slate-600">Confirmed and ready for payout</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Wallet className="h-5 w-5" />
        </div>
      </div>
      {onRequestWithdrawal && (
        <button
          type="button"
          onClick={onRequestWithdrawal}
          disabled={amount <= 0}
          className="mt-4 w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
        >
          Request Withdrawal
        </button>
      )}
    </article>
  );
}
