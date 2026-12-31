import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, Users } from 'lucide-react';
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
}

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
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<AdminUserDirectoryResponse>('/admin/users');
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setUsers([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch registered users. Ensure GET /api/admin/users is available.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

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
            All registered WorkSphere accounts ordered by the backend directory API.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </header>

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
            onClick={() => void loadUsers()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : users.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Users className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">No registered users yet</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Registered accounts will appear here once returned by the backend API.
          </p>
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
