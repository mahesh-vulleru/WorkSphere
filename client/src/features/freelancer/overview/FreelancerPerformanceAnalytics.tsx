import { Award, CheckCircle2, Clock, Target } from 'lucide-react';

export interface PerformanceMetric {
  label: string;
  value: string;
  target: string;
  percent: number;
  barClassName: string;
  icon: typeof Target;
}

const DEFAULT_METRICS: PerformanceMetric[] = [
  {
    label: 'Proposal Acceptance',
    value: '32%',
    target: 'Target: 30%',
    percent: 32,
    barClassName: 'bg-indigo-600',
    icon: Target,
  },
  {
    label: 'On-Time Delivery',
    value: '96%',
    target: 'Target: 95%',
    percent: 96,
    barClassName: 'bg-emerald-600',
    icon: Clock,
  },
  {
    label: 'Job Completion Rate',
    value: '100%',
    target: '19 / 19 jobs',
    percent: 100,
    barClassName: 'bg-sky-600',
    icon: CheckCircle2,
  },
  {
    label: 'Client Satisfaction',
    value: '4.9 / 5',
    target: '16 reviews',
    percent: 98,
    barClassName: 'bg-amber-500',
    icon: Award,
  },
];

interface FreelancerPerformanceAnalyticsProps {
  metrics?: PerformanceMetric[];
}

export function FreelancerPerformanceAnalytics({
  metrics = DEFAULT_METRICS,
}: FreelancerPerformanceAnalyticsProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Performance Analytics</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{metric.label}</span>
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 text-xl font-bold text-slate-900">{metric.value}</p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${metric.barClassName}`}
                  style={{ width: `${Math.min(100, Math.max(0, metric.percent))}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">{metric.target}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
