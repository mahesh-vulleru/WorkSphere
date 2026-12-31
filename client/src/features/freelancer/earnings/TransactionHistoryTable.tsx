import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export type TransactionType = 'credit' | 'withdrawal';
export type TransactionStatus = 'completed' | 'processing' | 'pending';

export interface TransactionItem {
  id: string;
  reference: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: string;
}

const DEFAULT_TRANSACTIONS: TransactionItem[] = [
  {
    id: 'tx-1',
    reference: 'Milestone: UI Wireframes & Layout',
    type: 'credit',
    amount: 800,
    status: 'completed',
    date: '2026-12-28T15:30:00.000Z',
  },
  {
    id: 'tx-2',
    reference: 'Payout to linked account',
    type: 'withdrawal',
    amount: 500,
    status: 'processing',
    date: '2026-12-29T10:00:00.000Z',
  },
  {
    id: 'tx-3',
    reference: 'Milestone: Auth Endpoints & Tests',
    type: 'credit',
    amount: 1500,
    status: 'completed',
    date: '2026-12-21T10:00:00.000Z',
  },
];

interface TransactionHistoryTableProps {
  items?: TransactionItem[];
}

export function TransactionHistoryTable({
  items = DEFAULT_TRANSACTIONS,
}: TransactionHistoryTableProps) {
  const [filter, setFilter] = useState<'all' | TransactionType>('all');
  const visible = filter === 'all' ? items : items.filter((item) => item.type === filter);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">Transaction History</h2>
        <div className="flex gap-1.5 text-xs font-medium">
          {(['all', 'credit', 'withdrawal'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilter(type)}
              className={`rounded-full px-3 py-1 capitalize ${
                filter === type
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-4 divide-y divide-slate-100">
        {visible.length === 0 ? (
          <li className="py-6 text-center text-sm text-slate-500">No transactions found.</li>
        ) : (
          visible.map((tx) => {
            const isCredit = tx.type === 'credit';
            return (
              <li key={tx.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                      isCredit
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isCredit ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-slate-900">{tx.reference}</p>
                    <p className="text-xs text-slate-500">
                      {new Date(tx.date).toLocaleDateString()} · {tx.status}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    isCredit ? 'text-emerald-700' : 'text-slate-900'
                  }`}
                >
                  {isCredit ? '+' : '-'}${tx.amount.toLocaleString()}
                </span>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
