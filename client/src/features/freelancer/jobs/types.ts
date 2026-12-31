export type JobBudgetType = 'fixed' | 'hourly';

export interface FreelancerJobSummary {
  id: string;
  title: string;
  clientName: string;
  category: string;
  skills: string[];
  budgetType: JobBudgetType;
  budgetMin: number;
  budgetMax: number;
  currency: string;
  postedAt: string;
  description: string;
}

export interface JobClientSummary {
  name: string;
  location: string;
  rating: number;
  jobsPosted: number;
}

export interface FreelancerJobDetail extends FreelancerJobSummary {
  requirements: string[];
  estimatedDuration: string;
  client: JobClientSummary;
}

export interface JobListResponse {
  items: FreelancerJobSummary[];
  page: number;
  totalPages: number;
  total: number;
}
