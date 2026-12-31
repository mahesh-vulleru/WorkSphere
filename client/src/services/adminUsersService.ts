import { MOCK_ADMIN_USERS } from '../data/adminUsersMockData';
import type {
  AdminManagedUser,
  AdminUsersQuery,
  AdminUsersResponse,
  AdminUserStatus,
} from '../types/adminUsers';

/**
 * In-memory copy used solely for the temporary mock implementation.
 * IMPORTANT: When backend APIs are available, replace all methods below with
 * authenticated requests to `/api/admin/users` where role-based authorization
 * (`requireAdmin`) is strictly enforced on the server.
 */
let usersStore: AdminManagedUser[] = MOCK_ADMIN_USERS.map((user) => ({ ...user }));

export async function fetchAdminUsers(
  query: AdminUsersQuery,
  options?: { simulateError?: boolean }
): Promise<AdminUsersResponse> {
  await new Promise((resolve) => setTimeout(resolve, 250));

  if (options?.simulateError) {
    throw new Error('Unable to load registered users. Please try again.');
  }

  const normalizedSearch = query.search.trim().toLowerCase();

  const filtered = usersStore.filter((user) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      user.name.toLowerCase().includes(normalizedSearch) ||
      user.email.toLowerCase().includes(normalizedSearch);
    const matchesRole = query.role === 'All' || user.role === query.role;
    const matchesStatus = query.status === 'All' || user.status === query.status;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const safePage = Math.min(Math.max(1, query.page), totalPages);
  const start = (safePage - 1) * query.pageSize;
  const items = filtered.slice(start, start + query.pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize: query.pageSize,
    totalPages,
  };
}

export async function updateAdminUserStatus(
  userId: string,
  nextStatus: AdminUserStatus,
  reason?: string
): Promise<AdminManagedUser> {
  await new Promise((resolve) => setTimeout(resolve, 250));

  const index = usersStore.findIndex((user) => user.id === userId);
  if (index === -1) {
    throw new Error('User not found.');
  }

  const updated: AdminManagedUser = {
    ...usersStore[index],
    status: nextStatus,
    suspensionReason: nextStatus === 'Suspended' ? reason?.trim() || 'Suspended by admin.' : undefined,
  };

  usersStore = [...usersStore.slice(0, index), updated, ...usersStore.slice(index + 1)];
  return updated;
}
