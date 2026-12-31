export type AdminUserRole = 'Admin' | 'Client' | 'Freelancer';

export type AdminUserStatus = 'Active' | 'Suspended';

export interface AdminManagedUser {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  registeredAt: string;
  lastActiveAt: string;
  location: string;
  verified: boolean;
  bio: string;
  completedProjects: number;
  activeProjects: number;
  openDisputes: number;
  totalVolumeUsd: number;
  suspensionReason?: string;
}

export interface AdminUsersQuery {
  search: string;
  role: 'All' | AdminUserRole;
  status: 'All' | AdminUserStatus;
  page: number;
  pageSize: number;
}

export interface AdminUsersResponse {
  items: AdminManagedUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
