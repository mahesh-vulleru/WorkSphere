import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Gavel,
  Mail,
  Paperclip,
  RefreshCw,
} from 'lucide-react';
import { ApiError, apiRequest } from '../../../services/api';
import {
  RecordDecisionModal,
  type DisputeDecisionOutcome,
} from './RecordDecisionModal';

export interface DisputeAttachment {
  id: string;
  name: string;
  url: string;
}

export interface DisputeDetailData {
  id: string;
  projectTitle?: string;
  projectId?: string;
  clientName?: string;
  clientEmail?: string;
  freelancerName?: string;
  freelancerEmail?: string;
  reason?: string;
  description?: string;
  status: string;
  decisionOutcome?: string;
  decisionNotes?: string;
  decidedAt?: string;
  submittedAt?: string;
  createdAt?: string;
  attachments?: DisputeAttachment[];
}

interface DisputeDetailResponse {
  success: boolean;
  data: DisputeDetailData;
}

interface DisputeDetailPanelProps {
  disputeId: string;
  onBack: () => void;
  onDecisionRecorded?: () => void;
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

function getDisputeStatusBadge(status: string): string {
  const normalized = status.toLowerCase();
  if (normalized === 'resolved' || normalized === 'closed') {
    return 'bg-emerald-50 text-emerald-700 ring-emerald-200/80';
  }
  if (normalized === 'open' || normalized === 'pending' || normalized === 'escalated') {
    return 'bg-rose-50 text-rose-700 ring-rose-200/80';
  }
  if (normalized === 'under review' || normalized === 'in review') {
    return 'bg-amber-50 text-amber-700 ring-amber-200/80';
  }
  return 'bg-slate-100 text-slate-700 ring-slate-200/80';
}

export function DisputeDetailPanel({
  disputeId,
  onBack,
  onDecisionRecorded,
}: DisputeDetailPanelProps) {
  const [dispute, setDispute] = useState<DisputeDetailData | null>(null);
  const [isDecisionOpen, setIsDecisionOpen] = useState(false);
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);
  const [decisionSuccess, setDecisionSuccess] = useState<string | null>(null);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDispute = useCallback(async () => {
    setIsLoading(true);
    setIsNotFound(false);
    setError(null);
    try {
      const response = await apiRequest<DisputeDetailResponse>(
        `/admin/disputes/${encodeURIComponent(disputeId)}`
      );
      if (!response?.data) {
        setDispute(null);
        setIsNotFound(true);
      } else {
        setDispute(response.data);
      }
    } catch (err) {
      setDispute(null);
      if (err instanceof ApiError && err.status === 404) {
        setIsNotFound(true);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load dispute details. Ensure GET /api/admin/disputes/:id is available.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [disputeId]);

  useEffect(() => {
    void loadDispute();
  }, [loadDispute]);

  const handleRecordDecision = async (payload: {
    outcome: DisputeDecisionOutcome;
    notes: string;
  }) => {
    if (isSubmittingDecision) return;
    setIsSubmittingDecision(true);
    setDecisionError(null);
    setDecisionSuccess(null);
    try {
      await apiRequest(`/admin/disputes/${encodeURIComponent(disputeId)}/decision`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setIsDecisionOpen(false);
      setDecisionSuccess(`Decision recorded: "${payload.outcome}".`);
      await loadDispute();
      onDecisionRecorded?.();
    } catch (err) {
      setDecisionError(
        err instanceof Error ? err.message : 'Unable to record dispute decision.'
      );
      setIsDecisionOpen(false);
    } finally {
      setIsSubmittingDecision(false);
    }
  };

  const isResolved =
    dispute?.status.toLowerCase() === 'resolved' || dispute?.status.toLowerCase() === 'closed';

  return (
    <section className="space-y-6" aria-label="Dispute details">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Disputes
        </button>
      </div>

      {decisionSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {decisionSuccess}
        </div>
      )}
      {decisionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          <AlertCircle className="h-4 w-4 text-rose-600" />
          {decisionError}
        </div>
      )}

      {isLoading ? (
        <div
          className="animate-pulse space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
          aria-busy="true"
          aria-label="Loading dispute details"
        >
          <div className="h-6 w-1/2 rounded bg-slate-200" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-14 rounded-xl bg-slate-100" />
            <div className="h-14 rounded-xl bg-slate-100" />
          </div>
          <div className="h-24 rounded-xl bg-slate-100" />
        </div>
      ) : isNotFound ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">Dispute not found</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            The requested dispute ({disputeId}) could not be found.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Back to Disputes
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
            Failed to load dispute details
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadDispute()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : dispute ? (
        <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">{dispute.id}</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                {dispute.projectTitle || 'Dispute Details'}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getDisputeStatusBadge(dispute.status)}`}
              >
                {dispute.status}
              </span>
              {!isResolved && (
                <button
                  type="button"
                  onClick={() => {
                    setDecisionError(null);
                    setDecisionSuccess(null);
                    setIsDecisionOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Gavel className="h-3.5 w-3.5" />
                  Record Decision
                </button>
              )}
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">Client</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {dispute.clientName || '—'}
              </dd>
              {dispute.clientEmail && (
                <dd className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <Mail className="h-3 w-3" />
                  {dispute.clientEmail}
                </dd>
              )}
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">Freelancer</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {dispute.freelancerName || '—'}
              </dd>
              {dispute.freelancerEmail && (
                <dd className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <Mail className="h-3 w-3" />
                  {dispute.freelancerEmail}
                </dd>
              )}
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Submitted Date
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(dispute.submittedAt ?? dispute.createdAt)}
              </dd>
            </div>
          </dl>

          {dispute.reason && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Dispute Reason
              </h3>
              <p className="mt-2 text-sm font-medium text-slate-900">{dispute.reason}</p>
            </div>
          )}

          {dispute.description && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Description
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {dispute.description}
              </p>
            </div>
          )}

          {dispute.decisionOutcome && (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Recorded Decision
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">{dispute.decisionOutcome}</p>
              {dispute.decisionNotes && (
                <p className="mt-1.5 text-sm text-slate-700">{dispute.decisionNotes}</p>
              )}
              {dispute.decidedAt && (
                <p className="mt-1 text-xs text-slate-500">
                  Decided on {formatDate(dispute.decidedAt)}
                </p>
              )}
            </div>
          )}

          {dispute.attachments && dispute.attachments.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Evidence &amp; Attachments
              </h3>
              <ul className="mt-3 space-y-2">
                {dispute.attachments.map((file) => (
                  <li key={file.id}>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                      {file.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      ) : null}

      {isDecisionOpen && (
        <RecordDecisionModal
          disputeId={disputeId}
          isSubmitting={isSubmittingDecision}
          onCancel={() => setIsDecisionOpen(false)}
          onSubmit={(payload) => void handleRecordDecision(payload)}
        />
      )}
    </section>
  );
}
