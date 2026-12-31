import { FREELANCER_OVERVIEW_MOCK } from './mockData';
import type { FreelancerOverviewData, FreelancerViewMode } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export async function fetchFreelancerOverview(
  mode: FreelancerViewMode = 'default'
): Promise<FreelancerOverviewData> {
  if (mode === 'error') {
    throw new Error('Unable to load freelancer overview. Please try again.');
  }

  if (mode === 'empty') {
    return {
      freelancerName: 'Freelancer',
      summary: {
        profileCompleteness: 0,
        missingProfileFields: ['Headline', 'Bio', 'Skills', 'Hourly rate'],
        submittedProposals: 0,
        pendingProposals: 0,
        activeProjects: 0,
        completedProjects: 0,
        totalEarnings: 0,
        pendingPayout: 0,
        currency: 'USD',
      },
      updatedAt: new Date().toISOString(),
    };
  }

  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return FREELANCER_OVERVIEW_MOCK;
  }

  const response = await fetch(`${API_BASE_URL}/v1/freelancer/overview`, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error(`Failed to load overview (${response.status})`);
  }
  return response.json() as Promise<FreelancerOverviewData>;
}
