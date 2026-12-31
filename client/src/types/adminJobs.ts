export type AdminJobStatus = 'Pending' | 'Published' | 'Rejected' | 'Closed' | 'Flagged';

export type AdminJobSortField = 'postedAt' | 'budgetMax' | 'title' | 'status';

export type SortDirection = 'asc' | 'desc';

export interface ModerationLogEntry {
  id: string;
  action: 'Approved' | 'Rejected' | 'Hidden' | 'Flagged';
  reason?: string;
  moderator: string;
  timestamp: string;
}

export interface AdminModeratedJob {
  id: string;
  title: string;
  clientName: string;
  clientEmail: string;
  category: string;
  budgetMin: number;
  budgetMax: number;
  budgetType: 'Fixed' | 'Hourly';
  postedAt: string;
  status: AdminJobStatus;
  hidden: boolean;
  description: string;
  skills: string[];
  proposalCount: number;
  flagReason?: string;
  rejectionReason?: string;
  moderationHistory: ModerationLogEntry[];
}

export interface AdminJobsQuery {
  search: string;
  status: 'All' | AdminJobStatus;
  category: string;
  sortBy: AdminJobSortField;
  sortDir: SortDirection;
  page: number;
  pageSize: number;
}

export interface AdminJobsResponse {
  items: AdminModeratedJob[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  categories: string[];
}
