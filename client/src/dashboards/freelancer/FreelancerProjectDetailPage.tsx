import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2 } from 'lucide-react';
import { MilestoneDeliverableForm } from '../../features/freelancer/projects/MilestoneDeliverableForm';
import {
  fetchFreelancerProjectDetail,
  submitMilestoneDeliverable,
} from '../../features/freelancer/projects/projectsService';
import type { FreelancerProject, MilestoneStatus } from '../../features/freelancer/projects/types';

const MILESTONE_STYLE: Record<MilestoneStatus, string> = {
  pending: 'bg-slate-100 text-slate-600',
  in_progress: 'bg-sky-50 text-sky-700',
  submitted: 'bg-amber-50 text-amber-700',
  approved: 'bg-emerald-50 text-emerald-700',
};

export interface FreelancerProjectDetailPageProps {
  projectId: string;
  onBack?: () => void;
}

export function FreelancerProjectDetailPage({
  projectId,
  onBack,
}: FreelancerProjectDetailPageProps) {
  const [project, setProject] = useState<FreelancerProject | null>(null);
  const [activeMilestoneId, setActiveMilestoneId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProject = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setProject(await fetchFreelancerProjectDetail(projectId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load project.');
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  if (isLoading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </section>
    );
  }

  if (error || !project) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
          <p className="text-sm font-medium text-rose-700">{error || 'Project not found.'}</p>
          <button
            type="button"
            onClick={() => void loadProject()}
            className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to projects
        </button>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{project.title}</h1>
            <p className="text-sm text-slate-500">{project.clientName}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Calendar className="h-4 w-4" />
            Due {new Date(project.dueDate).toLocaleDateString()}
          </span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">{project.brief}</p>
      </div>

      <div className="mt-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Milestones</h2>
        {project.milestones.map((ms) => (
          <article
            key={ms.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  {ms.status === 'approved' && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  )}
                  <h3 className="text-sm font-semibold text-slate-900">{ms.title}</h3>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  ${ms.amount.toLocaleString()} · Due {new Date(ms.dueDate).toLocaleDateString()}
                </p>
                {ms.deliverableNote && (
                  <p className="mt-1 text-xs text-slate-600">Delivered: {ms.deliverableNote}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${MILESTONE_STYLE[ms.status]}`}
                >
                  {ms.status.replace('_', ' ')}
                </span>
                {(ms.status === 'pending' || ms.status === 'in_progress') && (
                  <button
                    type="button"
                    onClick={() => setActiveMilestoneId(activeMilestoneId === ms.id ? null : ms.id)}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                  >
                    Submit Deliverable
                  </button>
                )}
              </div>
            </div>
            {activeMilestoneId === ms.id && (
              <MilestoneDeliverableForm
                onCancel={() => setActiveMilestoneId(null)}
                onSubmit={async (note, url) => {
                  const updated = await submitMilestoneDeliverable(project.id, ms.id, note, url);
                  setProject(updated);
                  setActiveMilestoneId(null);
                }}
              />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
