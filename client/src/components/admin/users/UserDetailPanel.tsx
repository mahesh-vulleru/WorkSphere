import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import { ApiError, apiRequest } from '../../../services/api';
import type { DirectoryUserRole, DirectoryUserStatus } from '../../../pages/admin/AdminUserDirectoryPage';

export interface UserDetailData {
  id: string;
  name: string;
  email: string;
  role: DirectoryUserRole;
  status: DirectoryUserStatus;
  createdAt: string;
  updatedAt?: string;
  location?: string;
  bio?: string;
  verified?: boolean;
  lastActiveAt?: string;
}

interface UserDetailApiResponse {
  success: boolean;
  data: UserDetailData;
}

interface UserDetailPanelProps {
  userId: string;
  currentUserId?: string;
  onBack: () => void;
  onRequestSuspend?: (user: { id: string; name: string; email: string }) => void;
  onRequestReactivate?: (user: { id: string; name: string; email: string }) => void;
  statusOverride?: DirectoryUserStatus;
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function formatDate(value?: string): string {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : DATE_FORMATTER.format(parsed);
}

const ROLE_BADGE_MAP: Record<DirectoryUserRole, string> = {
  Admin: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80',
  Client: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200/80',
  Freelancer: 'bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200/80',
  Support: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/80',
};

export function UserDetailPanel({
  userId,
  currentUserId,
  onBack,
  onRequestSuspend,
  onRequestReactivate,
  statusOverride,
}: UserDetailPanelProps) {
  const [user, setUser] = useState<UserDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setIsNotFound(false);
    setError(null);
    try {
      const response = await apiRequest<UserDetailApiResponse>(
        `/admin/users/${encodeURIComponent(userId)}`
      );
      if (!response?.data) {
        setUser(null);
        setIsNotFound(true);
      } else {
        setUser(response.data);
      }
    } catch (err) {
      setUser(null);
      if (err instanceof ApiError && err.status === 404) {
        setIsNotFound(true);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load user details. Ensure GET /api/admin/users/:id is available.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const effectiveStatus = statusOverride ?? user?.status;
  const isSuspended = effectiveStatus === 'Suspended';
  const isSelf = Boolean(currentUserId && user?.id === currentUserId);

  return (
    <section className="space-y-6" aria-label="User details">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Users
        </button>
      </div>

      {isLoading ? (
        <div
          className="animate-pulse space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
          aria-busy="true"
          aria-label="Loading user details"
        >
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-slate-200" />
            <div className="space-y-2">
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-3.5 w-56 rounded bg-slate-100" />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-14 rounded-xl bg-slate-100" />
          </div>
        </div>
      ) : isNotFound ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <UserX className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">User not found</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            The requested user account ({userId}) could not be found.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Back to Users
          </button>
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-14 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Failed to load user details
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadDetail()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : user ? (
        <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white">
                {user.name
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
                  {user.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs font-medium text-slate-500">{user.id}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${ROLE_BADGE_MAP[user.role]}`}
              >
                {user.role}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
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
                {effectiveStatus}
              </span>
              {!isSuspended && !isSelf && onRequestSuspend && user && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestSuspend({ id: user.id, name: user.name, email: user.email })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                >
                  <UserX className="h-3.5 w-3.5" />
                  Suspend
                </button>
              )}
              {isSuspended && !isSelf && onRequestReactivate && user && (
                <button
                  type="button"
                  onClick={() =>
                    onRequestReactivate({ id: user.id, name: user.name, email: user.email })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Reactivate
                </button>
              )}
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                Email Address
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{user.email}</dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Registration Date
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(user.createdAt)}
              </dd>
            </div>

            {user.location && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  Location
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">{user.location}</dd>
              </div>
            )}

            {user.lastActiveAt && (
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <dt className="text-xs font-medium text-slate-500">Last Active</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {formatDate(user.lastActiveAt)}
                </dd>
              </div>
            )}
          </dl>

          {user.bio && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Profile Bio
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{user.bio}</p>
            </div>
          )}
        </article>
      ) : null}
    </section>
  );
}
