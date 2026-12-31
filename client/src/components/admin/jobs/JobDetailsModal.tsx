import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  EyeOff,
  Mail,
  Tag,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type { AdminModeratedJob } from '../../../types/adminJobs';

interface JobDetailsModalProps {
  job: AdminModeratedJob | null;
  onClose: () => void;
  onApprove: (job: AdminModeratedJob) => void;
  onRequestReject: (job: AdminModeratedJob) => void;
  onRequestRemove: (job: AdminModeratedJob) => void;
}

function formatBudget(job: AdminModeratedJob): string {
  const min = `$${job.budgetMin.toLocaleString()}`;
  const max = `$${job.budgetMax.toLocaleString()}`;
  return job.budgetType === 'Hourly' ? `${min}–${max}/hr` : `${min}–${max}`;
}

export function JobDetailsModal({
  job,
  onClose,
  onApprove,
  onRequestReject,
  onRequestRemove,
}: JobDetailsModalProps) {
  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-details-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">{job.id}</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {job.status}
              </span>
              {job.hidden && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                  <EyeOff className="h-3 w-3" />
                  Hidden
                </span>
              )}
            </div>
            <h2 id="job-details-title" className="mt-1.5 text-lg font-semibold text-slate-900">
              {job.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close job details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[68vh] space-y-5 overflow-y-auto px-6 py-5">
          {job.flagReason && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Flagged reason</p>
                <p className="mt-0.5">{job.flagReason}</p>
              </div>
            </div>
          )}

          {job.rejectionReason && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-xs text-rose-900">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">Rejection reason</p>
                <p className="mt-0.5">{job.rejectionReason}</p>
              </div>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-slate-500">Client</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{job.clientName}</dd>
              <dd className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                {job.clientEmail}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Budget ({job.budgetType})</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">{formatBudget(job)}</dd>
              <dd className="mt-0.5 text-xs text-slate-500">{job.proposalCount} proposals</dd>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Tag className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{job.category}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <span>Posted {job.postedAt}</span>
            </div>
          </dl>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{job.description}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Required Skills
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Moderation History
            </h3>
            {job.moderationHistory.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">No moderation actions recorded yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
                {job.moderationHistory.map((entry) => (
                  <li key={entry.id} className="px-4 py-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {entry.action} · {entry.moderator}
                      </span>
                      <span className="text-slate-400">{entry.timestamp}</span>
                    </div>
                    {entry.reason && <p className="mt-1 text-slate-600">{entry.reason}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={() => onRequestRemove(job)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Hide / Remove
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRequestReject(job)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              <XCircle className="h-3.5 w-3.5" />
              Reject
            </button>
            <button
              type="button"
              onClick={() => onApprove(job)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
