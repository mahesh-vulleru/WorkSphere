import {
  completionPercent,
  localDate,
  stepFields,
  validateJob,
  type Errors,
  type Job,
} from './ClientJobValidation.ts';
import type { ClientJob } from './clientJobFilters.ts';

export const TITLE_COPY_SUFFIX = ' (Copy)';
export const MAX_TITLE_LENGTH = 120;

export const FIELD_LABELS: Record<keyof Job, string> = {
  title: 'Job title',
  description: 'Job description',
  category: 'Category',
  subcategory: 'Subcategory',
  projectType: 'Project type',
  workplace: 'Work arrangement',
  experience: 'Experience level',
  skills: 'Skills',
  budgetType: 'Budget type',
  currency: 'Currency',
  budgetMin: 'Minimum budget',
  budgetMax: 'Maximum budget',
  hours: 'Estimated working hours',
  deadline: 'Application deadline',
  start: 'Project start date',
  completion: 'Expected completion date',
};

export interface MissingFieldCheck {
  key: keyof Job;
  label: string;
  step: number;
  message: string;
}

export interface DraftFieldChecks {
  completion: number;
  errors: Errors;
  missingFields: MissingFieldCheck[];
  isReadyToPublish: boolean;
}

export type JobDraftResult =
  | { status: 'saved'; jobId: string }
  | { status: 'rejected'; message: string };

export function duplicateTitle(originalTitle: string): string {
  const base = originalTitle.trim();
  if (!base) return `Untitled job${TITLE_COPY_SUFFIX}`;
  const maxBaseLength = MAX_TITLE_LENGTH - TITLE_COPY_SUFFIX.length;
  const trimmedBase = base.length > maxBaseLength ? base.slice(0, maxBaseLength).trimEnd() : base;
  return `${trimmedBase}${TITLE_COPY_SUFFIX}`;
}

export function extractEditableJob(job: Readonly<Job>): Job {
  return {
    title: job.title,
    description: job.description,
    category: job.category,
    subcategory: job.subcategory,
    projectType: job.projectType,
    workplace: job.workplace,
    skills: [...job.skills],
    experience: job.experience,
    budgetType: job.budgetType,
    currency: job.currency,
    budgetMin: job.budgetMin,
    budgetMax: job.budgetMax,
    hours: job.budgetType === 'hourly' ? job.hours : '',
    deadline: job.deadline,
    start: job.start,
    completion: job.completion,
  };
}

/**
 * Creates a clean editable Job draft from an existing client-owned job.
 * Copies content/category/skills/budget while resetting timeline dates and
 * excluding identifiers, status, and proposal associations.
 */
export function buildDuplicateDraft(source: Readonly<ClientJob>, accountId: string): Job {
  const owner = accountId.trim();
  if (!owner || source.ownerId !== owner) {
    throw new Error('You can only duplicate your own jobs.');
  }

  return {
    title: duplicateTitle(source.title),
    description: source.description,
    category: source.category,
    subcategory: source.subcategory,
    projectType: source.projectType,
    workplace: source.workplace,
    skills: [...source.skills],
    experience: source.experience,
    budgetType: source.budgetType,
    currency: source.currency,
    budgetMin: source.budgetMin,
    budgetMax: source.budgetMax,
    hours: source.budgetType === 'hourly' ? source.hours : '',
    deadline: '',
    start: '',
    completion: '',
  };
}

/**
 * Wraps a persisted draft Job with fresh server-confirmed identifier, Draft status,
 * zero proposals, and current creation timestamp.
 */
export function buildDraftClientJob(
  draft: Readonly<Job>,
  accountId: string,
  jobId: string,
  createdAt = new Date().toISOString(),
): ClientJob {
  const ownerId = accountId.trim();
  const id = jobId.trim();
  if (!ownerId) throw new Error('Account ID is required.');
  if (!id) throw new Error('Confirmed draft job ID is required.');

  return {
    ...extractEditableJob(draft),
    id,
    ownerId,
    status: 'Draft',
    deadline: '',
    start: '',
    completion: '',
    createdAt,
    updatedAt: createdAt,
    proposalsCount: 0,
  };
}

export function getDraftFieldChecks(job: Readonly<Job>, today = localDate()): DraftFieldChecks {
  const normalized = extractEditableJob(job);
  const errors = validateJob(normalized, today);
  const completion = completionPercent(normalized, errors);
  const missingFields: MissingFieldCheck[] = [];

  for (let step = 0; step < stepFields.length; step += 1) {
    for (const key of stepFields[step]) {
      const message = errors[key];
      if (message) {
        missingFields.push({ key, label: FIELD_LABELS[key], step, message });
      }
    }
  }

  return {
    completion,
    errors,
    missingFields,
    isReadyToPublish: missingFields.length === 0,
  };
}

export function isValidDraftSaveResult(result: unknown): result is JobDraftResult {
  if (!result || typeof result !== 'object') return false;
  const candidate = result as Record<string, unknown>;
  if (candidate.status === 'saved') {
    return typeof candidate.jobId === 'string' && candidate.jobId.trim().length > 0;
  }
  if (candidate.status === 'rejected') {
    return typeof candidate.message === 'string';
  }
  return false;
}
