import type { FreelancerOverviewData } from './types';

export const FREELANCER_OVERVIEW_MOCK: FreelancerOverviewData = {
  freelancerName: 'Alex Morgan',
  summary: {
    profileCompleteness: 82,
    missingProfileFields: ['Portfolio item #3', 'Hourly rate confirmation'],
    submittedProposals: 14,
    pendingProposals: 5,
    activeProjects: 3,
    completedProjects: 19,
    totalEarnings: 18450,
    pendingPayout: 1200,
    currency: 'USD',
  },
  updatedAt: '2026-12-31T10:00:00.000Z',
};
