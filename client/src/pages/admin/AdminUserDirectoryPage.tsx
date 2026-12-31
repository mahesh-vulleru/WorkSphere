import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { ReactivateUserModal } from '../../components/admin/users/ReactivateUserModal';
import { SuspendUserModal } from '../../components/admin/users/SuspendUserModal';
import { UserDetailPanel } from '../../components/admin/users/UserDetailPanel';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';

export type DirectoryUserRole = 'Admin' | 'Client' | 'Freelancer' | 'Support';
export type DirectoryUserStatus = 'Active' | 'Suspended';

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  role: DirectoryUserRole;
  status: DirectoryUserStatus;
  createdAt: string;
}

interface AdminUserDirectoryResponse {
  success: boolean;
  data: DirectoryUser[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const PAGE_SIZE = 10;

const ROLE_BADGE_MAP: Record<DirectoryUserRole, string> = {
  Admin: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80',
  Client: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80',
  Freelancer: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/80',
  Support: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80',
};

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function formatJoinedDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return DATE_FORMATTER.format(parsed);
}

export function AdminUserDirectoryPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | DirectoryUserRole>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | DirectoryUserStatus>('All');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [isSuspending, setIsSuspending] = useState(false);
  const [isReactivating, setIsReactivating] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusOverrides, setStatusOverrides] = useState<Record<string, DirectoryUserStatus>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(
    async (
      query: string,
      role: 'All' | DirectoryUserRole,
      status: 'All' | DirectoryUserStatus,
      currentPage: number
    ) => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (query) params.set('search', query);
        if (role !== 'All') params.set('role', role);
        if (status !== 'All') params.set('status', status);
        params.set('page', String(currentPage));
        params.set('limit', String(PAGE_SIZE));
        const response = await apiRequest<AdminUserDirectoryResponse>(
          `/admin/users?${params.toString()}`
        );
        const list = Array.isArray(response.data) ? response.data : [];
        setUsers(list);
        setTotal(response.pagination?.total ?? list.length);
        setTotalPages(response.pagination?.totalPages ?? 1);
      } catch (err) {
        setUsers([]);
        setTotal(0);
        setTotalPages(1);
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to fetch registered users. Ensure GET /api/admin/users is available.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadUsers(debouncedSearch, roleFilter, statusFilter, page);
  }, [debouncedSearch, roleFilter, statusFilter, page, loadUsers]);

  const hasFilters =
    debouncedSearch.length > 0 || roleFilter !== 'All' || statusFilter !== 'All';

  const handleConfirmSuspend = async (reason?: string) => {
    if (!suspendTarget) return;
    if (currentUser?.id && suspendTarget.id === currentUser.id) {
      setActionError('You cannot suspend your own administrator account.');
      setSuspendTarget(null);
      return;
    }

    setIsSuspending(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await apiRequest(`/admin/users/${encodeURIComponent(suspendTarget.id)}/suspend`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Suspended', ...(reason ? { reason } : {}) }),
      });

      setUsers((prev) =>
        prev.map((u) => (u.id === suspendTarget.id ? { ...u, status: 'Suspended' } : u))
      );
      setStatusOverrides((prev) => ({ ...prev, [suspendTarget.id]: 'Suspended' }));
      setActionSuccess(`${suspendTarget.name} has been suspended.`);
      setSuspendTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to suspend user account. Please try again.'
      );
      setSuspendTarget(null);
    } finally {
      setIsSuspending(false);
    }
  };

  const handleConfirmReactivate = async () => {
    if (!reactivateTarget) return;
    if (currentUser?.id && reactivateTarget.id === currentUser.id) {
      setActionError('You cannot change the status of your own administrator account.');
      setReactivateTarget(null);
      return;
    }

    setIsReactivating(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await apiRequest(`/admin/users/${encodeURIComponent(reactivateTarget.id)}/reactivate`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Active' }),
      });

      setUsers((prev) =>
        prev.map((u) => (u.id === reactivateTarget.id ? { ...u, status: 'Active' } : u))
      );
      setStatusOverrides((prev) => ({ ...prev, [reactivateTarget.id]: 'Active' }));
      setActionSuccess(`${reactivateTarget.name} has been reactivated.`);
      setReactivateTarget(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to reactivate user account. Please try again.'
      );
      setReactivateTarget(null);
    } finally {
      setIsReactivating(false);
    }
  };

  if (selectedUserId) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {actionSuccess && (
          <div
            role="status"
            className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {actionSuccess}
          </div>
        )}
        {actionError && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
          >
            <AlertCircle className="h-4 w-4 text-rose-600" />
            {actionError}
          </div>
        )}
        <UserDetailPanel
          userId={selectedUserId}
          currentUserId={currentUser?.id}
          statusOverride={statusOverrides[selectedUserId]}
          onBack={() => setSelectedUserId(null)}
          onRequestSuspend={(target) => setSuspendTarget(target)}
          onRequestReactivate={(target) => setReactivateTarget(target)}
        />
        {suspendTarget && (
          <SuspendUserModal
            userName={suspendTarget.name}
            userEmail={suspendTarget.email}
            isSubmitting={isSuspending}
            onCancel={() => setSuspendTarget(null)}
            onConfirm={(reason) => void handleConfirmSuspend(reason)}
          />
        )}
        {reactivateTarget && (
          <ReactivateUserModal
            userName={reactivateTarget.name}
            userEmail={reactivateTarget.email}
            isSubmitting={isReactivating}
            onCancel={() => setReactivateTarget(null)}
            onConfirm={() => void handleConfirmReactivate()}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Admin Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            User Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search registered WorkSphere accounts by full name or email address.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers(debouncedSearch, roleFilter, statusFilter, page)}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </header>

      {/* Search & Role Filter Bar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by full name or email address..."
            aria-label="Search users by full name or email address"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'All' | DirectoryUserRole);
              setPage(1);
            }}
            aria-label="Filter users by role"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Client">Client</option>
            <option value="Freelancer">Freelancer</option>
            <option value="Support">Support</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | DirectoryUserStatus);
              setPage(1);
            }}
            aria-label="Filter users by status"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
          aria-busy="true"
          aria-label="Loading user directory"
        >
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex animate-pulse items-center justify-between gap-4 px-6 py-4">
                <div className="space-y-2">
                  <div className="h-3.5 w-32 rounded bg-slate-200" />
                  <div className="h-3 w-48 rounded bg-slate-100" />
                </div>
                <div className="hidden h-6 w-20 rounded-full bg-slate-200 sm:block" />
                <div className="hidden h-6 w-20 rounded-full bg-slate-200 md:block" />
                <div className="h-3.5 w-24 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        /* Error State */
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-14 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Failed to load user directory
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadUsers(debouncedSearch, roleFilter, statusFilter, page)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : users.length === 0 ? (
        /* Empty / No Results State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            {hasFilters ? 'No users match your filters' : 'No registered users yet'}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            {hasFilters
              ? 'No accounts match the current search, role, or status filter. Try adjusting them.'
              : 'Registered accounts will appear here once returned by the backend API.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setRoleFilter('All');
                setStatusFilter('All');
              }}
              className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        /* Directory Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Name
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Email
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Role
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Joined Date
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const isSuspended = user.status === 'Suspended';
                  return (
                    <tr key={user.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                        {user.name}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                        {user.email}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE_MAP[user.role]}`}
                        >
                          {user.role}
                        </span>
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
                      <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">
                        {formatJoinedDate(user.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUserId(user.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View Details
                          </button>
                          {!isSuspended && user.id !== currentUser?.id && (
                            <button
                              type="button"
                              onClick={() =>
                                setSuspendTarget({
                                  id: user.id,
                                  name: user.name,
                                  email: user.email,
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              Suspend
                            </button>
                          )}
                          {isSuspended && user.id !== currentUser?.id && (
                            <button
                              type="button"
                              onClick={() =>
                                setReactivateTarget({
                                  id: user.id,
                                  name: user.name,
                                  email: user.email,
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              Reactivate
                            </button>
                          )}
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
              Page <span className="font-semibold text-slate-900">{page}</span> of{' '}
              <span className="font-semibold text-slate-900">{totalPages}</span>
              {' · '}
              <span className="font-semibold text-slate-900">{total}</span> total users
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages || isLoading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {suspendTarget && (
        <SuspendUserModal
          userName={suspendTarget.name}
          userEmail={suspendTarget.email}
          isSubmitting={isSuspending}
          onCancel={() => setSuspendTarget(null)}
          onConfirm={(reason) => void handleConfirmSuspend(reason)}
        />
      )}
      {reactivateTarget && (
        <ReactivateUserModal
          userName={reactivateTarget.name}
          userEmail={reactivateTarget.email}
          isSubmitting={isReactivating}
          onCancel={() => setReactivateTarget(null)}
          onConfirm={() => void handleConfirmReactivate()}
        />
      )}
    </div>
  );
}
