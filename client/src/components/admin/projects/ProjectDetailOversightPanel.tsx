import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  FolderKanban,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { ApiError, apiRequest } from '../../../services/api';

export interface OversightMilestone {
  id: string;
  title: string;
  status: string;
  amount?: number;
  dueDate?: string;
}

export interface ProjectDetailOversightData {
  id: string;
  title: string;
  description?: string;
  clientName: string;
  clientEmail?: string;
  freelancerName?: string | null;
  freelancerEmail?: string;
  budget?: number;
  status: string;
  startDate?: string;
  deadline?: string;
  milestones?: OversightMilestone[];
}

interface ProjectDetailResponse {
  success: boolean;
  data: ProjectDetailOversightData;
}

interface ProjectDetailOversightPanelProps {
  projectId: string;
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

export function ProjectDetailOversightPanel({
  projectId,
  onBack,
}: ProjectDetailOversightPanelProps) {
  const [project, setProject] = useState<ProjectDetailOversightData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProject = useCallback(async () => {
    setIsLoading(true);
    setIsNotFound(false);
    setError(null);
    try {
      const response = await apiRequest<ProjectDetailResponse>(
        `/admin/projects/${encodeURIComponent(projectId)}`
      );
      if (!response?.data) {
        setProject(null);
        setIsNotFound(true);
      } else {
        setProject(response.data);
      }
    } catch (err) {
      setProject(null);
      if (err instanceof ApiError && err.status === 404) {
        setIsNotFound(true);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load project details. Ensure GET /api/admin/projects/:id is available.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  return (
    <section className="space-y-6" aria-label="Project detail oversight">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </button>
      </div>

      {isLoading ? (
        <div
          className="animate-pulse space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
          aria-busy="true"
          aria-label="Loading project details"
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
            <FolderKanban className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">Project not found</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            The requested project ({projectId}) could not be found.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Back to Projects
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
            Failed to load project details
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadProject()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : project ? (
        <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400">{project.id}</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                {project.title}
              </h2>
            </div>
            <span className="inline-flex w-fit rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-200/80">
              {project.status}
            </span>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">Client</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">{project.clientName}</dd>
              {project.clientEmail && (
                <dd className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <Mail className="h-3 w-3" />
                  {project.clientEmail}
                </dd>
              )}
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">Assigned Freelancer</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {project.freelancerName || 'Unassigned'}
              </dd>
              {project.freelancerEmail && (
                <dd className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                  <Mail className="h-3 w-3" />
                  {project.freelancerEmail}
                </dd>
              )}
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="text-xs font-medium text-slate-500">Budget</dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {typeof project.budget === 'number'
                  ? `$${project.budget.toLocaleString()}`
                  : '—'}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Start Date
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(project.startDate)}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <dt className="flex items-center gap-1 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Deadline
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {formatDate(project.deadline)}
              </dd>
            </div>
          </dl>

          {project.description && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Description
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {project.description}
              </p>
            </div>
          )}

          {project.milestones && project.milestones.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Milestones
              </h3>
              <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
                {project.milestones.map((m) => (
                  <li
                    key={m.id}
                    className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{m.title}</p>
                      {m.dueDate && (
                        <p className="text-xs text-slate-500">Due {formatDate(m.dueDate)}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {typeof m.amount === 'number' && (
                        <span className="text-xs font-semibold text-slate-900">
                          ${m.amount.toLocaleString()}
                        </span>
                      )}
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {m.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      ) : null}
    </section>
  );
}
