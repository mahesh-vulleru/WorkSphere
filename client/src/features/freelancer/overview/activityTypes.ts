export type ActivityType = 'proposal' | 'project' | 'payment' | 'profile';

export interface DashboardActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
}
