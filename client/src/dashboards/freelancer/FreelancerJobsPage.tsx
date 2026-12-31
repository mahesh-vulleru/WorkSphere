import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Clock, RefreshCw } from 'lucide-react';
import {
  JobBudgetFilter,
  type JobBudgetFilterValue,
} from '../../features/freelancer/jobs/JobBudgetFilter';
import { JobCategoryFilter } from '../../features/freelancer/jobs/JobCategoryFilter';
import { fetchFreelancerJobs } from '../../features/freelancer/jobs/jobsService';
import { JobSearchBar } from '../../features/freelancer/jobs/JobSearchBar';
import { JobSkillsFilter } from '../../features/freelancer/jobs/JobSkillsFilter';
import { SaveJobButton } from '../../features/freelancer/jobs/SaveJobButton';
import { fetchSavedJobIds, toggleSavedJob } from '../../features/freelancer/jobs/savedJobsService';
import type { FreelancerJobSummary } from '../../features/freelancer/jobs/types';

export function FreelancerJobsPage() {
  const [jobs, setJobs] = useState<FreelancerJobSummary[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [budgetFilter, setBudgetFilter] = useState<JobBudgetFilterValue>({
    budgetType: '',
    minBudget: '',
    maxBudget: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const minBudget = budgetFilter.minBudget ? Number(budgetFilter.minBudget) : undefined;
      const maxBudget = budgetFilter.maxBudget ? Number(budgetFilter.maxBudget) : undefined;
      const [res, saved] = await Promise.all([
        fetchFreelancerJobs(
          1,
          10,
          search,
          category,
          selectedSkills,
          budgetFilter.budgetType,
          minBudget,
          maxBudget
        ),
        fetchSavedJobIds(),
      ]);
      setJobs(res.items);
      setSavedIds(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load jobs.');
    } finally {
      setIsLoading(false);
    }
  }, [search, category, selectedSkills, budgetFilter]);

  const handleToggleSave = async (jobId: string) => {
    const isSaved = savedIds.includes(jobId);
    try {
      setSavedIds(await toggleSavedJob(jobId, !isSaved));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update saved job.');
    }
  };

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  const formatBudget = (job: FreelancerJobSummary) => {
    const suffix = job.budgetType === 'hourly' ? '/hr' : ' fixed';
    return `$${job.budgetMin.toLocaleString()} - $${job.budgetMax.toLocaleString()}${suffix}`;
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Job Discovery</h1>
          <p className="mt-1 text-sm text-slate-500">Browse published projects matching your skills.</p>
        </div>
        <button
          type="button"
          onClick={() => void loadJobs()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </header>

      <div className="mb-5 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <JobSearchBar value={search} onChange={setSearch} />
          </div>
          <JobCategoryFilter value={category} onChange={setCategory} />
        </div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <JobSkillsFilter selected={selectedSkills} onChange={setSelectedSkills} />
          <JobBudgetFilter value={budgetFilter} onChange={setBudgetFilter} />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
          <p className="text-sm font-medium text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadJobs()}
            className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm text-slate-500">No published jobs available right now.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">{job.title}</h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {job.clientName} · {job.category}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <Briefcase className="h-3.5 w-3.5" />
                    {formatBudget(job)}
                  </span>
                  <SaveJobButton
                    saved={savedIds.includes(job.id)}
                    onToggle={() => void handleToggleSave(job.id)}
                  />
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">{job.description}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(job.postedAt).toLocaleDateString()}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
