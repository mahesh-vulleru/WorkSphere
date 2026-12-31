import { useState } from 'react';
import { BarChart3 } from 'lucide-react';

type ChartRange = 'weekly' | 'monthly';

interface EarningsPoint {
  label: string;
  amount: number;
}

const EARNINGS_DATA: Record<ChartRange, EarningsPoint[]> = {
  weekly: [
    { label: 'Mon', amount: 220 },
    { label: 'Tue', amount: 480 },
    { label: 'Wed', amount: 150 },
    { label: 'Thu', amount: 640 },
    { label: 'Fri', amount: 390 },
    { label: 'Sat', amount: 120 },
    { label: 'Sun', amount: 300 },
  ],
  monthly: [
    { label: 'Jul', amount: 1800 },
    { label: 'Aug', amount: 2450 },
    { label: 'Sep', amount: 1950 },
    { label: 'Oct', amount: 3100 },
    { label: 'Nov', amount: 2780 },
    { label: 'Dec', amount: 3420 },
  ],
};

export function EarningsTrendChart() {
  const [range, setRange] = useState<ChartRange>('weekly');
  const points = EARNINGS_DATA[range];
  const total = points.reduce((sum, p) => sum + p.amount, 0);
  const max = Math.max(...points.map((p) => p.amount), 1);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-slate-500">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            Earnings Trend
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            ${total.toLocaleString()}
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setRange('weekly')}
            className={`rounded-md px-3 py-1 transition-colors ${
              range === 'weekly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Weekly
          </button>
          <button
            type="button"
            onClick={() => setRange('monthly')}
            className={`rounded-md px-3 py-1 transition-colors ${
              range === 'monthly' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      <div className="mt-5 flex h-36 items-end gap-2">
        {points.map((point) => (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t-md bg-emerald-500/85 transition-all hover:bg-emerald-600"
                style={{ height: `${Math.round((point.amount / max) * 100)}%` }}
                title={`${point.label}: $${point.amount.toLocaleString()}`}
              />
            </div>
            <span className="text-[11px] font-medium text-slate-500">{point.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
