export type AdminTimeframe = '7d' | '30d' | '90d' | '12m';

export type ActivityCategory =
  | 'user_joined'
  | 'job_posted'
  | 'project_started'
  | 'project_completed'
  | 'dispute_opened'
  | 'dispute_resolved';

export interface AdminKpiSummary {
  totalUsers: number;
  totalUsersChange: number;
  clients: number;
  clientsChange: number;
  freelancers: number;
  freelancersChange: number;
  activeJobs: number;
  activeJobsChange: number;
  activeProjects: number;
  activeProjectsChange: number;
  openDisputes: number;
  openDisputesChange: number;
}

export interface UserGrowthPoint {
  label: string;
  totalUsers: number;
  clients: number;
  freelancers: number;
}

export interface ProjectActivityPoint {
  label: string;
  activeJobs: number;
  activeProjects: number;
  completedProjects: number;
}

export interface RecentActivityItem {
  id: string;
  category: ActivityCategory;
  title: string;
  description: string;
  actor: string;
  timestamp: string;
  statusLabel: string;
}

export interface AdminOverviewData {
  timeframe: AdminTimeframe;
  lastUpdated: string;
  kpis: AdminKpiSummary;
  userGrowth: UserGrowthPoint[];
  projectActivity: ProjectActivityPoint[];
  recentActivity: RecentActivityItem[];
}

export type AdminViewMode = 'default' | 'empty' | 'error';
