import { emptyJob, type Job } from './ClientJobValidation';
import { ownJobs, type ClientJob, type ClientJobStatus, type JobFilters } from './clientJobFilters';
import type { JobDraftResult } from './clientJobDuplication';
import {
  canTransitionJobStatus,
  hasClosureErrors,
  validateClosureInput,
  type JobCloseResult,
  type JobClosureInput,
  type JobStatusChangeResult,
  type JobToggleStatus,
} from './clientJobStatus';

export {
  ownJobs,
  type ClientJob,
  type ClientJobStatus,
  type JobCloseResult,
  type JobClosureInput,
  type JobDraftResult,
  type JobStatusChangeResult,
  type JobToggleStatus,
};

// The authenticated adapter owns API field mapping. Never send client IDs from the wizard.
export interface JobPublisher {
  publish: (job: Readonly<Job>, signal: AbortSignal) => Promise<
    | { status: 'published'; jobId: string }
    | { status: 'rejected'; message: string }
  >;
  // Optional draft-creation endpoint used when duplicating an existing job as a Draft.
  saveDraft?: (job: Readonly<Job>, signal: AbortSignal) => Promise<JobDraftResult>;
}

// Implementations must scope results strictly to the authenticated client session.
// The optional query parameter lets a server-backed adapter apply filtering/sorting server-side.
export interface ClientJobsSource {
  accountKey: string;
  load: (signal: AbortSignal, query?: Readonly<JobFilters>) => Promise<ClientJob[]>;
  // Optional lifecycle endpoint for pausing/resuming owned jobs (PATCH /api/client/jobs/:id/pause|resume).
  updateStatus?: (
    jobId: string,
    nextStatus: JobToggleStatus,
    signal: AbortSignal,
  ) => Promise<JobStatusChangeResult>;
  // Optional lifecycle endpoint for closing owned jobs (PATCH /api/client/jobs/:id/close).
  closeJob?: (
    jobId: string,
    closure: Readonly<JobClosureInput>,
    signal: AbortSignal,
  ) => Promise<JobCloseResult>;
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

// Sample jobs are development-only and never used as a fallback for a failed authenticated request.
export const createDevelopmentJobsSource = import.meta.env.DEV
  ? (accountId: string): ClientJobsSource => {
      const ownerId = accountId.trim();
      let sampleJobs: ClientJob[] = [
          {
            ...emptyJob(),
            id: 'job-101',
            ownerId,
            status: 'Published',
            title: 'Build responsive SaaS analytics dashboard',
            description: 'Develop an interactive React and TypeScript dashboard with role-based views, charts, and CSV export support.',
            category: 'Development & IT',
            subcategory: 'Web development',
            projectType: 'One-time project',
            workplace: 'Remote',
            skills: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
            experience: 'Expert',
            budgetType: 'fixed',
            currency: 'USD',
            budgetMin: '4500',
            budgetMax: '6500',
            deadline: '2027-01-20',
            start: '2027-01-25',
            completion: '2027-03-10',
            createdAt: '2026-12-29T10:30:00Z',
            proposalsCount: 12,
          },
          {
            ...emptyJob(),
            id: 'job-102',
            ownerId,
            status: 'Published',
            title: 'Mobile app onboarding UX redesign',
            description: 'Redesign our iOS and Android onboarding flow in Figma with interactive prototypes and usability notes.',
            category: 'Design & Creative',
            subcategory: 'UI/UX design',
            projectType: 'One-time project',
            workplace: 'Remote',
            skills: ['Figma', 'Prototyping', 'UX Research'],
            experience: 'Intermediate',
            budgetType: 'fixed',
            currency: 'USD',
            budgetMin: '1800',
            budgetMax: '2400',
            deadline: '2027-01-15',
            start: '2027-01-18',
            completion: '2027-02-05',
            createdAt: '2026-12-26T09:00:00Z',
            proposalsCount: 7,
          },
          {
            ...emptyJob(),
            id: 'job-103',
            ownerId,
            status: 'Paused',
            title: 'Python ETL pipeline for billing data',
            description: 'Automate nightly invoice aggregation from PostgreSQL into warehouse reporting tables with monitoring alerts.',
            category: 'Data & Analytics',
            subcategory: 'Data engineering',
            projectType: 'Ongoing work',
            workplace: 'Remote',
            skills: ['Python', 'SQL', 'AWS'],
            experience: 'Expert',
            budgetType: 'hourly',
            currency: 'USD',
            budgetMin: '60',
            budgetMax: '85',
            hours: '80',
            deadline: '2027-02-01',
            start: '2027-02-05',
            completion: '2027-03-20',
            createdAt: '2026-12-20T14:15:00Z',
            proposalsCount: 4,
          },
          {
            ...emptyJob(),
            id: 'job-104',
            ownerId,
            status: 'Draft',
            title: 'Q1 technical documentation refresh',
            description: 'Audit API guides, add quickstart code examples, and improve navigation clarity for developer onboarding.',
            category: 'Writing & Content',
            subcategory: 'Technical writing',
            projectType: 'One-time project',
            workplace: 'Remote',
            skills: ['Technical writing', 'API Docs', 'Markdown'],
            experience: 'Intermediate',
            budgetType: 'fixed',
            currency: 'USD',
            budgetMin: '900',
            budgetMax: '1400',
            deadline: '2027-02-10',
            start: '2027-02-14',
            completion: '2027-03-01',
            createdAt: '2026-12-30T16:45:00Z',
            proposalsCount: 0,
          },
          {
            ...emptyJob(),
            id: 'job-105',
            ownerId,
            status: 'Closed',
            title: 'Brand identity kit and pitch deck',
            description: 'Create a refreshed color palette, typography guide, logo lockups, and a 12-slide investor deck.',
            category: 'Design & Creative',
            subcategory: 'Brand identity',
            projectType: 'One-time project',
            workplace: 'Hybrid',
            skills: ['Illustrator', 'Photoshop', 'Brand Strategy'],
            experience: 'Expert',
            budgetType: 'fixed',
            currency: 'USD',
            budgetMin: '3000',
            budgetMax: '3500',
            deadline: '2026-11-30',
            start: '2026-12-01',
            completion: '2026-12-18',
            createdAt: '2026-11-18T11:20:00Z',
            proposalsCount: 15,
            closure: {
              reason: 'Hired a freelancer',
              remarks: 'Selected a senior brand designer from the submitted proposals.',
              closedAt: '2026-12-01T09:15:00Z',
              closedBy: ownerId,
            },
          },
          {
            ...emptyJob(),
            id: 'job-106',
            ownerId,
            status: 'Published',
            title: 'SEO audit and landing page copy',
            description: 'Analyze search rankings, fix technical SEO issues, and rewrite three high-intent product landing pages.',
            category: 'Growth & Marketing',
            subcategory: 'SEO',
            projectType: 'One-time project',
            workplace: 'Remote',
            skills: ['SEO', 'Copywriting', 'Analytics'],
            experience: 'Intermediate',
            budgetType: 'fixed',
            currency: 'USD',
            budgetMin: '750',
            budgetMax: '1200',
            deadline: '2027-01-22',
            start: '2027-01-26',
            completion: '2027-02-12',
            createdAt: '2026-12-14T08:00:00Z',
            proposalsCount: 9,
          },
          {
            ...emptyJob(),
            id: 'job-107',
            ownerId,
            status: 'Paused',
            title: 'Customer support chatbot fine-tuning',
            description: 'Evaluate NLP intent classification accuracy and fine-tune our FAQ assistant for faster ticket resolution.',
            category: 'AI & Machine Learning',
            subcategory: 'Natural language processing',
            projectType: 'One-time project',
            workplace: 'Remote',
            skills: ['Python', 'NLP', 'PyTorch'],
            experience: 'Expert',
            budgetType: 'fixed',
            currency: 'USD',
            budgetMin: '8000',
            budgetMax: '12000',
            deadline: '2027-02-15',
            start: '2027-02-20',
            completion: '2027-04-05',
            createdAt: '2026-12-10T13:10:00Z',
            proposalsCount: 3,
          },
          {
            ...emptyJob(),
            id: 'job-108',
            ownerId,
            status: 'Draft',
            title: 'Product launch teaser animation',
            description: 'Short 30-second motion graphics teaser for our upcoming marketplace release on web and social channels.',
            category: 'Video & Animation',
            subcategory: 'Motion graphics',
            projectType: 'One-time project',
            workplace: 'Remote',
            skills: ['After Effects', 'Video editing'],
            experience: 'Entry level',
            budgetType: 'fixed',
            currency: 'USD',
            budgetMin: '',
            budgetMax: '',
            deadline: '2027-03-01',
            start: '2027-03-05',
            completion: '2027-03-19',
            createdAt: '2026-12-28T18:00:00Z',
            proposalsCount: 0,
          },
      ];
      return {
        accountKey: accountId,
        async load(signal) {
          await new Promise<void>(resolve => window.setTimeout(resolve, 250));
          signal.throwIfAborted();
          return ownJobs(sampleJobs, ownerId);
        },
        async updateStatus(jobId, nextStatus, signal) {
          await new Promise<void>(resolve => window.setTimeout(resolve, 250));
          signal.throwIfAborted();
          const target = sampleJobs.find(job => job.id === jobId);
          if (!target) {
            return { status: 'rejected', message: 'Job not found.' };
          }
          const check = canTransitionJobStatus(target, ownerId, nextStatus);
          if (!check.allowed) {
            return { status: 'rejected', message: check.reason };
          }
          const updated: ClientJob = {
            ...target,
            status: nextStatus,
            proposalsCount: target.proposalsCount,
            updatedAt: new Date().toISOString(),
          };
          sampleJobs = sampleJobs.map(job => (job.id === jobId ? updated : job));
          return { status: 'updated', job: updated };
        },
        async closeJob(jobId, closure, signal) {
          await new Promise<void>(resolve => window.setTimeout(resolve, 250));
          signal.throwIfAborted();
          const target = sampleJobs.find(job => job.id === jobId);
          if (!target) {
            return { status: 'rejected', message: 'Job not found.' };
          }
          const check = canTransitionJobStatus(target, ownerId, 'Closed');
          if (!check.allowed) {
            return { status: 'rejected', message: check.reason };
          }
          const errors = validateClosureInput(closure);
          if (hasClosureErrors(errors)) {
            return { status: 'rejected', message: errors.reason || errors.remarks || 'Invalid closure details.' };
          }
          const now = new Date().toISOString();
          const trimmedRemarks = closure.remarks?.trim();
          const closed: ClientJob = {
            ...target,
            status: 'Closed',
            proposalsCount: target.proposalsCount,
            updatedAt: now,
            closure: {
              reason: closure.reason.trim(),
              ...(trimmedRemarks ? { remarks: trimmedRemarks } : {}),
              closedAt: now,
              closedBy: ownerId,
            },
          };
          sampleJobs = sampleJobs.map(job => (job.id === jobId ? closed : job));
          return { status: 'closed', job: closed };
        },
      };
    }
  : undefined;
