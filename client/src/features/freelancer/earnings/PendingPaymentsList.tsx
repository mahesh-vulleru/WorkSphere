import { Clock } from 'lucide-react';
import type { EarningRecord } from './types';

interface PendingPaymentsListProps {
  records: EarningRecord[];
}

export function PendingPaymentsList({ records }: PendingPaymentsListProps) {
  const pending = records.filter((r) => r.status === 'pending' || r.status === 'processing');
  const total = pending.reduce((sum, r) => sum + r.amount, 0);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <Clock className="h-4 w-4 text-amber-600" />
          Pending Payments
        </h2>
        <span className="text-sm font-bold text-amber-700">${total.toLocaleString()}</span>
      </div>
      {pending.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No pending payments.</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {pending.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{item.milestoneTitle}</p>
                <p className="text-xs text-slate-500">{item.projectTitle}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900">
                  ${item.amount.toLocaleString()}
                </p>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium capitalize text-amber-700">
                  {item.status}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
