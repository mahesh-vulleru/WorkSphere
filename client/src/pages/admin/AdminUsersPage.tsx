import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  AdminUsersEmpty,
  AdminUsersError,
  AdminUsersTableSkeleton,
} from '../../components/admin/users/AdminUsersStates';
import { ConfirmStatusChangeModal } from '../../components/admin/users/ConfirmStatusChangeModal';
import { UserDetailsModal } from '../../components/admin/users/UserDetailsModal';
import { fetchAdminUsers, updateAdminUserStatus } from '../../services/adminUsersService';
import type {
  AdminManagedUser,
  AdminUserRole,
  AdminUserStatus,
  AdminUsersResponse,
} from '../../types/adminUsers';

const PAGE_SIZE = 6;

const ROLE_BADGE_MAP: Record<AdminUserRole, string> = {
  Admin: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80',
  Client: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80',
  Freelancer: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/80',
};

export interface AdminUsersPageProps {
  /**
   * Optional flag to verify error state rendering during development.
   */
  simulateError?: boolean;
}

export function AdminUsersPage({ simulateError = false }: AdminUsersPageProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | AdminUserRole>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | AdminUserStatus>('All');
  const [page, setPage] = useState(1);

  const [response, setResponse] = useState<AdminUsersResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<AdminManagedUser | null>(null);
  const [pendingStatusUser, setPendingStatusUser] = useState<AdminManagedUser | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminUsers(
        {
          search,
          role: roleFilter,
          status: statusFilter,
          page,
          pageSize: PAGE_SIZE,
        },
        { simulateError }
      );
      setResponse(data);
      if (data.page !== page) {
        setPage(data.page);
      }
    } catch (err) {
      setResponse(null);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [search, roleFilter, statusFilter, page, simulateError]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleResetFilters = () => {
    setSearch('');
    setRoleFilter('All');
    setStatusFilter('All');
    setPage(1);
  };

  const handleConfirmStatusChange = async (reason?: string) => {
    if (!pendingStatusUser) return;

    const nextStatus: AdminUserStatus =
      pendingStatusUser.status === 'Active' ? 'Suspended' : 'Active';

    setIsUpdatingStatus(true);
    try {
      const updated = await updateAdminUserStatus(pendingStatusUser.id, nextStatus, reason);
      if (selectedUser?.id === updated.id) {
        setSelectedUser(updated);
      }
      setPendingStatusUser(null);
      setFeedback(`${updated.name} has been ${nextStatus === 'Suspended' ? 'suspended' : 'reactivated'}.`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user status.');
      setPendingStatusUser(null);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const hasFilters = search.trim().length > 0 || roleFilter !== 'All' || statusFilter !== 'All';
  const startEntry = response && response.total > 0 ? (response.page - 1) * response.pageSize + 1 : 0;
  const endEntry =
    response && response.total > 0
      ? Math.min(response.page * response.pageSize, response.total)
      : 0;

  return (
    <div className="min-h-screen bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-medium text-brand-700">
              Admin User Management
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Registered Users
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Search, filter, inspect details, and manage account status for platform members.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadUsers()}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </header>

        {/* Mock data & auth notice */}
        <div className="mb-5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-800">
          Using temporary mock user data. Connect <code>/api/admin/users</code> with server-side
          admin authorization before enabling production mutations.
        </div>

        {/* Action feedback banner */}
        {feedback && (
          <div
            role="status"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {feedback}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Toolbar: Search & Filters */}
        <section
          aria-label="User search and filters"
          className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              aria-label="Search users by name or email"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as 'All' | AdminUserRole);
                setPage(1);
              }}
              aria-label="Filter by role"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="All">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Client">Client</option>
              <option value="Freelancer">Freelancer</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'All' | AdminUserStatus);
                setPage(1);
              }}
              aria-label="Filter by account status"
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl px-3 py-2 text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-50"
              >
                Reset
              </button>
            )}
          </div>
        </section>

        {/* Table / States */}
        {isLoading ? (
          <AdminUsersTableSkeleton />
        ) : error ? (
          <AdminUsersError message={error} onRetry={() => void loadUsers()} />
        ) : !response || response.items.length === 0 ? (
          <AdminUsersEmpty hasFilters={hasFilters} onResetFilters={handleResetFilters} />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-6 py-3.5">
                      User
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Registered
                    </th>
                    <th scope="col" className="px-6 py-3.5">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {response.items.map((user) => {
                    const isSuspended = user.status === 'Suspended';
                    const initials = user.name
                      .split(' ')
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join('')
                      .toUpperCase();

                    return (
                      <tr key={user.id} className="transition-colors hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">{user.name}</p>
                              <p className="text-xs text-slate-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE_MAP[user.role]}`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">
                          {user.registeredAt}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isSuspended
                                ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200/80'
                                : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isSuspended ? 'bg-rose-500' : 'bg-emerald-500'
                              }`}
                            />
                            {user.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedUser(user)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingStatusUser(user)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                isSuspended
                                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              }`}
                            >
                              {isSuspended ? (
                                <>
                                  <UserCheck className="h-3.5 w-3.5" />
                                  Reactivate
                                </>
                              ) : (
                                <>
                                  <UserX className="h-3.5 w-3.5" />
                                  Suspend
                                </>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-6 py-3.5 sm:flex-row">
              <p className="text-xs text-slate-600">
                Showing <span className="font-semibold text-slate-900">{startEntry}</span>–
                <span className="font-semibold text-slate-900">{endEntry}</span> of{' '}
                <span className="font-semibold text-slate-900">{response.total}</span> users
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={response.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>

                {Array.from({ length: response.totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors ${
                      pageNum === response.page
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                    aria-current={pageNum === response.page ? 'page' : undefined}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={response.page >= response.totalPages}
                  onClick={() => setPage((p) => Math.min(response.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <UserDetailsModal
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onRequestStatusChange={(user) => setPendingStatusUser(user)}
      />
      <ConfirmStatusChangeModal
        user={pendingStatusUser}
        isSubmitting={isUpdatingStatus}
        onCancel={() => setPendingStatusUser(null)}
        onConfirm={(reason) => void handleConfirmStatusChange(reason)}
      />
    </div>
  );
}
