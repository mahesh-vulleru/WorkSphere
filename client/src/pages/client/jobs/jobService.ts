import { emptyJob, type Job } from './ClientJobValidation';

// The authenticated adapter owns API field mapping. Never send client IDs from the wizard.
export interface JobPublisher {
  publish: (job: Readonly<Job>, signal: AbortSignal) => Promise<
    | { status: 'published'; jobId: string }
    | { status: 'rejected'; message: string }
  >;
}

export const developmentDrafts = import.meta.env.DEV ? {
  load(accountId: string): Job {
    const job = emptyJob();
    const raw = sessionStorage.getItem(`worksphere.client.job.v1.${accountId}`);
    if (!raw) return job;
    const data = JSON.parse(raw);
    for (const key of Object.keys(job) as (keyof Job)[]) {
      if (key === 'skills') {
        if (!Array.isArray(data.skills) || !data.skills.every((item: unknown) => typeof item === 'string')) {
          throw new Error('Invalid skills');
        }
        job.skills = data.skills;
      } else if (typeof data[key] === 'string') {
        job[key] = data[key];
      }
    }
    return job;
  },
  async save(accountId: string, job: Job, signal: AbortSignal) {
    signal.throwIfAborted();
    sessionStorage.setItem(`worksphere.client.job.v1.${accountId}`, JSON.stringify(job));
  },
  clear(accountId: string) {
    sessionStorage.removeItem(`worksphere.client.job.v1.${accountId}`);
  },
} : undefined;
