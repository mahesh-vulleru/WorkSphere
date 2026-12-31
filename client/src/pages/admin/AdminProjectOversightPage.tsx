import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, FolderKanban, RefreshCw } from 'lucide-react';
import { apiRequest } from '../../services/api';

export interface OversightProject {
  id: string;
  title: string;
  clientName: string;
  freelancerName?: string | null;
  budget?: number;
  status: string;
  startDate?: string;
  deadline?: string;
}

interface AdminProjectsResponse {
  success: boolean;
  data: OversightProject[];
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

function getStatusBadgeClass(status: string): string {
  const normalized = status.toLowerCase();
  if (normalized === 'completed') {
    return 'bg-emerald-50 text-emerald-700 ring-emerald-200/80';
  }
  if (normalized === 'active' || normalized === 'in progress') {
    return 'bg-sky-50 text-sky-700 ring-sky-200/80';
  }
  if (normalized === 'paused' || normalized === 'on hold') {
    return 'bg-amber-50 text-amber-700 ring-amber-200/80';
  }
  if (normalized === 'cancelled' || normalized === 'disputed') {
    return 'bg-rose-50 text-rose-700 ring-rose-200/80';
  }
  return 'bg-slate-100 text-slate-700 ring-slate-200/80';
}

export function AdminProjectOversightPage() {
  const [projects, setProjects] = useState<OversightProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<AdminProjectsResponse>('/admin/projects');
      setProjects(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setProjects([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load projects. Ensure GET /api/admin/projects is available.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Admin Oversight
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Project Oversight
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            All active, completed, and pending marketplace projects across WorkSphere.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadProjects()}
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
          aria-label="Loading projects"
        >
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="flex animate-pulse items-center justify-between gap-4 px-6 py-4">
                <div className="space-y-2">
                  <div className="h-3.5 w-48 rounded bg-slate-200" />
                  <div className="h-3 w-28 rounded bg-slate-100" />
                </div>
                <div className="hidden h-4 w-28 rounded bg-slate-100 md:block" />
                <div className="hidden h-4 w-20 rounded bg-slate-200 sm:block" />
                <div className="h-6 w-20 rounded-full bg-slate-200" />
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
            Failed to load projects
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadProjects()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : projects.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">No projects yet</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Marketplace projects will appear here once returned by the backend API.
          </p>
        </div>
      ) : (
        /* Projects Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Project Title
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Client
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Freelancer
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Budget
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Start Date
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Deadline
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((project) => (
                  <tr key={project.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-900">{project.title}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
                      {project.clientName}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {project.freelancerName || (
                        <span className="text-xs italic text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs font-semibold text-slate-900">
                      {typeof project.budget === 'number'
                        ? `$${project.budget.toLocaleString()}`
                        : '—'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getStatusBadgeClass(project.status)}`}
                      >
                        {project.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                      {formatDate(project.startDate)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-600">
                      {formatDate(project.deadline)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
