export type ProjectStatus = 'active' | 'completed' | 'paused';
export type MilestoneStatus = 'pending' | 'in_progress' | 'submitted' | 'approved';

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  amount: number;
  status: MilestoneStatus;
  deliverableNote?: string;
  deliverableUrl?: string;
}

export interface FreelancerProject {
  id: string;
  title: string;
  clientName: string;
  brief: string;
  status: ProjectStatus;
  dueDate: string;
  budget: number;
  milestones: ProjectMilestone[];
}
