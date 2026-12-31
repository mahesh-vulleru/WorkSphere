import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  FolderKanban,
  RefreshCw,
  UserCheck,
  Users,
} from 'lucide-react';
import { AdminStatCard } from '../../components/admin/AdminStatCard';
import {
  AdminOverviewEmpty,
  AdminOverviewError,
  AdminOverviewSkeleton,
} from '../../components/admin/AdminOverviewStates';
import { ProjectActivityChart } from '../../components/admin/ProjectActivityChart';
import { RecentActivityFeed } from '../../components/admin/RecentActivityFeed';
import { UserGrowthChart } from '../../components/admin/UserGrowthChart';
import { fetchAdminOverview } from '../../services/adminOverviewService';
import type { AdminOverviewData, AdminTimeframe, AdminViewMode } from '../../types/admin';

const TIMEFRAME_OPTIONS: { value: AdminTimeframe; label: string }[] = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
  { value: '12m', label: '12M' },
];

export interface AdminOverviewPageProps {
  /**
   * Optional override for testing empty or error states during development.
   */
  initialViewMode?: AdminViewMode;
}

export function AdminOverviewPage({ initialViewMode = 'default' }: AdminOverviewPageProps) {
  const [timeframe, setTimeframe] = useState<AdminTimeframe>('7d');
  const [viewMode, setViewMode] = useState<AdminViewMode>(initialViewMode);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async (selectedTimeframe: AdminTimeframe, mode: AdminViewMode) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchAdminOverview(selectedTimeframe, mode);
      setData(response);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview(timeframe, viewMode);
  }, [timeframe, viewMode, loadOverview]);

  const isEmpty =
    data !== null &&
    data.kpis.totalUsers === 0 &&
    data.userGrowth.length === 0 &&
    data.projectActivity.length === 0 &&
    data.recentActivity.length === 0;

  return (
    <div className="min-h-screen bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-brand-700">
              Admin Overview
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Platform Analytics
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Monitor user growth, active marketplace work, and recent operational events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timeframe Selector */}
            <div
              className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
              role="group"
              aria-label="Select analytics timeframe"
            >
              {TIMEFRAME_OPTIONS.map((option) => {
                const isActive = timeframe === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setTimeframe(option.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setViewMode('default');
                void loadOverview(timeframe, 'default');
              }}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </header>

        {/* Subtle mock-data indicator */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-800">
          <span>
            Displaying temporary mock analytics data until the <code>/api/admin/overview</code>{' '}
            endpoint is connected.
          </span>
          {data && <span className="font-medium">Updated: {data.lastUpdated}</span>}
        </div>

        {/* Content states */}
        {isLoading ? (
          <AdminOverviewSkeleton />
        ) : error ? (
          <AdminOverviewError
            message={error}
            onRetry={() => {
              setViewMode('default');
              void loadOverview(timeframe, 'default');
            }}
          />
        ) : isEmpty || !data ? (
          <AdminOverviewEmpty
            onReload={() => {
              setViewMode('default');
              void loadOverview(timeframe, 'default');
            }}
          />
        ) : (
          <main className="space-y-6">
            {/* KPI Grid */}
            <section
              aria-label="Key platform metrics"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AdminStatCard
                title="Total Users"
                value={data.kpis.totalUsers}
                changePercent={data.kpis.totalUsersChange}
                icon={Users}
                iconClassName="bg-indigo-50 text-indigo-600"
                subtitle={`vs previous ${timeframe}`}
              />
              <AdminStatCard
                title="Clients"
                value={data.kpis.clients}
                changePercent={data.kpis.clientsChange}
                icon={Building2}
                iconClassName="bg-emerald-50 text-emerald-600"
                subtitle="Registered hiring accounts"
              />
              <AdminStatCard
                title="Freelancers"
                value={data.kpis.freelancers}
                changePercent={data.kpis.freelancersChange}
                icon={UserCheck}
                iconClassName="bg-sky-50 text-sky-600"
                subtitle="Verified independent talent"
              />
              <AdminStatCard
                title="Active Jobs"
                value={data.kpis.activeJobs}
                changePercent={data.kpis.activeJobsChange}
                icon={Briefcase}
                iconClassName="bg-amber-50 text-amber-600"
                subtitle="Open for proposals"
              />
              <AdminStatCard
                title="Active Projects"
                value={data.kpis.activeProjects}
                changePercent={data.kpis.activeProjectsChange}
                icon={FolderKanban}
                iconClassName="bg-violet-50 text-violet-600"
                subtitle="In-progress contracts"
              />
              <AdminStatCard
                title="Open Disputes"
                value={data.kpis.openDisputes}
                changePercent={data.kpis.openDisputesChange}
                icon={AlertTriangle}
                iconClassName="bg-rose-50 text-rose-600"
                invertTrendColor
                subtitle="Pending resolution"
              />
            </section>

            {/* Analytics Charts */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <UserGrowthChart data={data.userGrowth} />
              <ProjectActivityChart data={data.projectActivity} />
            </div>

            {/* Recent Activity */}
            <RecentActivityFeed items={data.recentActivity} />
          </main>
        )}
      </div>
    </div>
  );
}
