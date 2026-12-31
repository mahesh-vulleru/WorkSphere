import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Briefcase, Clock, MapPin, Star } from 'lucide-react';
import { fetchFreelancerJobDetail } from '../../features/freelancer/jobs/jobsService';
import type { FreelancerJobDetail } from '../../features/freelancer/jobs/types';

export interface FreelancerJobDetailPageProps {
  jobId: string;
  onBack?: () => void;
}

export function FreelancerJobDetailPage({ jobId, onBack }: FreelancerJobDetailPageProps) {
  const [job, setJob] = useState<FreelancerJobDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJob = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setJob(await fetchFreelancerJobDetail(jobId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load job details.');
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    void loadJob();
  }, [loadJob]);

  if (isLoading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </section>
    );
  }

  if (error || !job) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
          <p className="text-sm font-medium text-rose-700">{error || 'Job not found.'}</p>
          <button
            type="button"
            onClick={() => void loadJob()}
            className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  const budgetLabel = `$${job.budgetMin.toLocaleString()} - $${job.budgetMax.toLocaleString()}${
    job.budgetType === 'hourly' ? '/hr' : ' fixed'
  }`;

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to jobs
        </button>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
              {job.category}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{job.title}</h1>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" />
                {budgetLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {job.estimatedDuration}
              </span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Description</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{job.description}</p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Requirements</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              {job.requirements.map((req) => (
                <li key={req}>{req}</li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900">Skills</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {job.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </article>

        <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Client Summary</h2>
          <p className="mt-3 text-base font-semibold text-slate-900">{job.client.name}</p>
          <div className="mt-2 space-y-1.5 text-sm text-slate-600">
            <p className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              {job.client.location}
            </p>
            <p className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {job.client.rating.toFixed(1)} rating
            </p>
            <p className="text-xs text-slate-500">{job.client.jobsPosted} jobs posted</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
