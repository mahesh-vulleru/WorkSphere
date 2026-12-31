import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  Mail,
  RefreshCw,
  Tag,
} from 'lucide-react';
import { ApiError, apiRequest } from '../../../services/api';

export interface JobDetailReviewData {
  id: string;
  title: string;
  description: string;
  clientName: string;
  clientEmail?: string;
  category: string;
  skills?: string[];
  budgetMin?: number;
  budgetMax?: number;
  budget?: number;
  budgetType?: 'Fixed' | 'Hourly';
  deadline?: string;
  submittedAt?: string;
  createdAt?: string;
  status: string;
}

interface JobDetailReviewResponse {
  success: boolean;
  data: JobDetailReviewData;
}

interface JobDetailReviewPanelProps {
  jobId: string;
  onBack: () => void;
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

function formatBudget(job: JobDetailReviewData): string {
  const suffix = job.budgetType === 'Hourly' ? '/hr' : '';
  if (typeof job.budgetMin === 'number' && typeof job.budgetMax === 'number') {
    return `$${job.budgetMin.toLocaleString()}–$${job.budgetMax.toLocaleString()}${suffix}`;
  }
  if (typeof job.budget === 'number') {
    return `$${job.budget.toLocaleString()}${suffix}`;
  }
  return '—';
}

export function JobDetailReviewPanel({ jobId, onBack }: JobDetailReviewPanelProps) {
  const [job, setJob] = useState<JobDetailReviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadJob = useCallback(async () => {
    setIsLoading(true);
    setIsNotFound(false);
    setError(null);
    try {
      const response = await apiRequest<JobDetailReviewResponse>(
        `/admin/jobs/${encodeURIComponent(jobId)}`
      );
      if (!response?.data) {
        setJob(null);
        setIsNotFound(true);
      } else {
        setJob(response.data);
      }
    } catch (err) {
      setJob(null);
      if (err instanceof ApiError && err.status === 404) {
        setIsNotFound(true);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load job details. Ensure GET /api/admin/jobs/:id is available.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    void loadJob();
  }, [loadJob]);

  return (
    <section className="space-y-6" aria-label="Job detail review">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Moderation Queue
        </button>
      </div>

      {isLoading ? (
        <div
          className="animate-pulse space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
          aria-busy="true"
          aria-label="Loading job details"
        >
          <div className="h-6 w-2/3 rounded bg-slate-200" />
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
            <Briefcase className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">Job not found</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            The requested job posting ({jobId}) could not be found.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Back to Moderation Queue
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
            Failed to load job details
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadJob()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : job ? (
        <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">{job.id}</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{job.title}</h2>
            </div>
            <span className="inline-flex w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200/80">
              {job.status}
            </span>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">Client</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{job.clientName}</dd>
              {job.clientEmail && (
                <dd className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <Mail className="h-3 w-3" />
                  {job.clientEmail}
                </dd>
              )}
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <Tag className="h-3.5 w-3.5" />
                Category
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{job.category}</dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">
                Budget {job.budgetType ? `(${job.budgetType})` : ''}
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{formatBudget(job)}</dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Submitted Date
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(job.submittedAt ?? job.createdAt)}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Deadline
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(job.deadline)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Description
            </h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {job.description}
            </p>
          </div>

          {job.skills && job.skills.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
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
          )}
        </article>
      ) : null}
    </section>
  );
}
