import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  DollarSign,
  FileText,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { EarningsTrendChart } from '../../features/freelancer/earnings/EarningsTrendChart';
import { DashboardActivityTimeline } from '../../features/freelancer/overview/DashboardActivityTimeline';
import { FreelancerPerformanceAnalytics } from '../../features/freelancer/overview/FreelancerPerformanceAnalytics';
import { ProfileViewsAnalytics } from '../../features/freelancer/overview/ProfileViewsAnalytics';
import { QuickActionsPanel } from '../../features/freelancer/overview/QuickActionsPanel';
import {
  FreelancerOverviewEmpty,
  FreelancerOverviewError,
  FreelancerOverviewSkeleton,
} from '../../features/freelancer/overview/FreelancerOverviewStates';
import { FreelancerStatCard } from '../../features/freelancer/overview/FreelancerStatCard';
import { fetchFreelancerOverview } from '../../features/freelancer/overview/overviewService';
import type {
  FreelancerOverviewData,
  FreelancerViewMode,
} from '../../features/freelancer/overview/types';

export interface FreelancerOverviewPageProps {
  initialViewMode?: FreelancerViewMode;
}

export function FreelancerOverviewPage({
  initialViewMode = 'default',
}: FreelancerOverviewPageProps) {
  const [viewMode] = useState<FreelancerViewMode>(initialViewMode);
  const [data, setData] = useState<FreelancerOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchFreelancerOverview(viewMode);
      setData(response);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'Unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [viewMode]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const formatMoney = (amount: number, currency: string) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  const isEmpty =
    data &&
    data.summary.profileCompleteness === 0 &&
    data.summary.submittedProposals === 0 &&
    data.summary.activeProjects === 0 &&
    data.summary.completedProjects === 0 &&
    data.summary.totalEarnings === 0;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Freelancer Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {data
              ? `Welcome back, ${data.freelancerName}. Here is your current snapshot.`
              : 'Track your profile, proposals, projects, and earnings.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </header>

      {isLoading ? (
        <FreelancerOverviewSkeleton />
      ) : error ? (
        <FreelancerOverviewError message={error} onRetry={() => void loadOverview()} />
      ) : !data || isEmpty ? (
        <FreelancerOverviewEmpty />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <FreelancerStatCard
              title="Profile Completeness"
              value={`${data.summary.profileCompleteness}%`}
              subtitle={
                data.summary.missingProfileFields.length
                  ? `${data.summary.missingProfileFields.length} items left`
                  : 'Profile complete'
              }
              icon={UserCheck}
              iconClassName="bg-indigo-50 text-indigo-600"
              progress={data.summary.profileCompleteness}
            />
            <FreelancerStatCard
              title="Submitted Proposals"
              value={data.summary.submittedProposals.toLocaleString()}
              subtitle={`${data.summary.pendingProposals} pending review`}
              icon={FileText}
              iconClassName="bg-amber-50 text-amber-600"
            />
            <FreelancerStatCard
              title="Active Projects"
              value={data.summary.activeProjects.toLocaleString()}
              subtitle="Currently in progress"
              icon={Briefcase}
              iconClassName="bg-sky-50 text-sky-600"
            />
            <FreelancerStatCard
              title="Completed Projects"
              value={data.summary.completedProjects.toLocaleString()}
              subtitle="Delivered successfully"
              icon={CheckCircle2}
              iconClassName="bg-emerald-50 text-emerald-600"
            />
            <FreelancerStatCard
              title="Total Earnings"
              value={formatMoney(data.summary.totalEarnings, data.summary.currency)}
              subtitle={`${formatMoney(data.summary.pendingPayout, data.summary.currency)} pending payout`}
              icon={DollarSign}
              iconClassName="bg-violet-50 text-violet-600"
            />
          </div>

          {data.summary.missingProfileFields.length > 0 && (
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
              <p className="text-sm font-semibold text-indigo-900">Complete your profile</p>
              <p className="mt-1 text-sm text-indigo-700">
                Missing: {data.summary.missingProfileFields.join(', ')}.
              </p>
            </div>
          )}

          <QuickActionsPanel />

          <FreelancerPerformanceAnalytics />

          <EarningsTrendChart />

          <div className="grid gap-6 lg:grid-cols-2">
            <ProfileViewsAnalytics />
            <DashboardActivityTimeline />
          </div>
        </div>
      )}
    </section>
  );
}
