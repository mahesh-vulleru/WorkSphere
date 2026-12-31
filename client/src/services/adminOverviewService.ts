import { MOCK_ADMIN_OVERVIEW_BY_TIMEFRAME } from '../data/adminOverviewMockData';
import type { AdminOverviewData, AdminTimeframe, AdminViewMode } from '../types/admin';

/**
 * Fetches admin overview metrics and analytics.
 *
 * Currently uses clearly separated temporary mock data because no
 * `/api/admin/overview` backend endpoint exists yet. When the backend API
 * is ready, replace the mock return with a `fetch` call to `VITE_API_URL`.
 */
export async function fetchAdminOverview(
  timeframe: AdminTimeframe,
  viewMode: AdminViewMode = 'default'
): Promise<AdminOverviewData> {
  // Simulate brief network latency so loading skeletons render cleanly.
  await new Promise((resolve) => setTimeout(resolve, 350));

  if (viewMode === 'error') {
    throw new Error('Unable to load admin analytics. Please verify your connection and try again.');
  }

  if (viewMode === 'empty') {
    return {
      timeframe,
      lastUpdated: 'Just now',
      kpis: {
        totalUsers: 0,
        totalUsersChange: 0,
        clients: 0,
        clientsChange: 0,
        freelancers: 0,
        freelancersChange: 0,
        activeJobs: 0,
        activeJobsChange: 0,
        activeProjects: 0,
        activeProjectsChange: 0,
        openDisputes: 0,
        openDisputesChange: 0,
      },
      userGrowth: [],
      projectActivity: [],
      recentActivity: [],
    };
  }

  return MOCK_ADMIN_OVERVIEW_BY_TIMEFRAME[timeframe];
}
