import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  ShieldCheck,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import type { AdminManagedUser } from '../../../types/adminUsers';

interface UserDetailsModalProps {
  user: AdminManagedUser | null;
  onClose: () => void;
  onRequestStatusChange: (user: AdminManagedUser) => void;
}

export function UserDetailsModal({
  user,
  onClose,
  onRequestStatusChange,
}: UserDetailsModalProps) {
  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const isSuspended = user.status === 'Suspended';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-details-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="user-details-title" className="text-lg font-semibold text-slate-900">
                  {user.name}
                </h2>
                {user.verified && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-brand-700"
                    title="Verified account"
                  >
                    <ShieldCheck className="h-3 w-3" />
                    Verified
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-slate-500">{user.id}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close user details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              Role: {user.role}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isSuspended
                  ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
                  : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
              }`}
            >
              {user.status}
            </span>
          </div>

          {isSuspended && user.suspensionReason && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">Suspension reason</p>
                <p className="mt-0.5 text-rose-700">{user.suspensionReason}</p>
              </div>
            </div>
          )}

          <p className="text-sm leading-relaxed text-slate-600">{user.bio}</p>

          <dl className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{user.email}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{user.location}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <span>Joined {user.registeredAt}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Clock className="h-4 w-4 shrink-0 text-slate-400" />
              <span>Active {user.lastActiveAt}</span>
            </div>
          </dl>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 p-3 text-center">
              <p className="text-lg font-bold text-slate-900">{user.activeProjects}</p>
              <p className="text-[11px] font-medium text-slate-500">Active Projects</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 p-3 text-center">
              <p className="text-lg font-bold text-slate-900">{user.completedProjects}</p>
              <p className="text-[11px] font-medium text-slate-500">Completed</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 p-3 text-center">
              <p className="text-lg font-bold text-slate-900">{user.openDisputes}</p>
              <p className="text-[11px] font-medium text-slate-500">Open Disputes</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 p-3 text-center">
              <p className="text-lg font-bold text-slate-900">
                ${user.totalVolumeUsd.toLocaleString()}
              </p>
              <p className="text-[11px] font-medium text-slate-500">Total Volume</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onRequestStatusChange(user)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors ${
              isSuspended
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {isSuspended ? (
              <>
                <UserCheck className="h-4 w-4" />
                Reactivate Account
              </>
            ) : (
              <>
                <UserX className="h-4 w-4" />
                Suspend Account
              </>
            )}
          </button>
        </div>

        <div className="sr-only">
          <CheckCircle2 />
        </div>
      </div>
    </div>
  );
}
