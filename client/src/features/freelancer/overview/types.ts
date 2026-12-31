export type FreelancerViewMode = 'default' | 'empty' | 'error';

export interface FreelancerOverviewSummary {
  profileCompleteness: number;
  missingProfileFields: string[];
  submittedProposals: number;
  pendingProposals: number;
  activeProjects: number;
  completedProjects: number;
  totalEarnings: number;
  pendingPayout: number;
  currency: string;
}

export interface FreelancerOverviewData {
  freelancerName: string;
  summary: FreelancerOverviewSummary;
  updatedAt: string;
}
