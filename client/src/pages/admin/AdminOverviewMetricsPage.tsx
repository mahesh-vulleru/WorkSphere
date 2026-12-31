import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Briefcase,
  Building2,
  FolderKanban,
  Inbox,
  RefreshCw,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

export interface AdminOverviewMetrics {
  totalUsers: number;
  totalClients: number;
  totalFreelancers: number;
  totalJobs: number;
  totalProjects: number;
  totalDisputes: number;
}

interface AdminMetricsApiResponse {
  success: boolean;
  data: AdminOverviewMetrics;
}

interface MetricCardConfig {
  key: keyof AdminOverviewMetrics;
  label: string;
  description: string;
  icon: LucideIcon;
  iconClassName: string;
}

const METRIC_CARDS: MetricCardConfig[] = [
  {
    key: 'totalUsers',
    label: 'Total Registered Users',
    description: 'All accounts across WorkSphere',
    icon: Users,
    iconClassName: 'bg-indigo-50 text-indigo-600',
  },
  {
    key: 'totalClients',
    label: 'Total Clients',
    description: 'Hiring client accounts',
    icon: Building2,
    iconClassName: 'bg-emerald-50 text-emerald-600',
  },
  {
    key: 'totalFreelancers',
    label: 'Total Freelancers',
    description: 'Registered independent talent',
    icon: UserCheck,
    iconClassName: 'bg-sky-50 text-sky-600',
  },
  {
    key: 'totalJobs',
    label: 'Total Job Postings',
    description: 'All posted jobs on the platform',
    icon: Briefcase,
    iconClassName: 'bg-amber-50 text-amber-600',
  },
  {
    key: 'totalProjects',
    label: 'Total Projects',
    description: 'Active and completed contracts',
    icon: FolderKanban,
    iconClassName: 'bg-violet-50 text-violet-600',
  },
  {
    key: 'totalDisputes',
    label: 'Total Disputes',
    description: 'Reported disputes requiring review',
    icon: AlertTriangle,
    iconClassName: 'bg-rose-50 text-rose-600',
  },
];

export function AdminOverviewMetricsPage() {
  const [metrics, setMetrics] = useState<AdminOverviewMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<AdminMetricsApiResponse>('/admin/metrics');
      setMetrics(response.data);
    } catch (err) {
      setMetrics(null);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch admin metrics. Ensure GET /api/admin/metrics is available.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMetrics();
  }, [loadMetrics]);

  const isEmpty =
    metrics !== null &&
    Object.values(metrics).every((value) => typeof value === 'number' && value === 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Admin Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Platform Metrics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live counts of registered users, jobs, projects, and disputes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadMetrics()}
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
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Loading platform metrics"
        >
          {METRIC_CARDS.map((card) => (
            <div
              key={card.key}
              className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <div className="h-3.5 w-32 rounded bg-slate-200" />
                  <div className="h-8 w-20 rounded bg-slate-200" />
                </div>
                <div className="h-11 w-11 rounded-xl bg-slate-200" />
              </div>
              <div className="mt-4 h-3 w-40 rounded bg-slate-100" />
            </div>
          ))}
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
            Failed to load platform metrics
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadMetrics()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : !metrics || isEmpty ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Inbox className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">No metrics recorded yet</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Platform metrics will appear here once users, jobs, projects, or disputes are created.
          </p>
        </div>
      ) : (
        /* Metric Cards Grid */
        <section
          aria-label="Admin overview metric cards"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {METRIC_CARDS.map((card) => {
            const Icon = card.icon;
            const value = metrics[card.key];
            return (
              <article
                key={card.key}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{card.label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                      {value.toLocaleString()}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconClassName}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  {card.description}
                </p>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
