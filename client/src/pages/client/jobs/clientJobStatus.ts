import type { ClientJob, ClientJobClosure, ClientJobStatus } from './clientJobFilters.ts';

export type JobToggleStatus = 'Published' | 'Paused';
export type JobLifecycleTargetStatus = 'Published' | 'Paused' | 'Closed';

export const CLOSURE_REASONS = [
  'Hired a freelancer',
  'Project requirements changed',
  'Budget or timeline changed',
  'Filled outside WorkSphere',
  'Project cancelled',
  'Other',
] as const;

export type JobClosureReason = (typeof CLOSURE_REASONS)[number];

export const MAX_CLOSURE_REMARKS_LENGTH = 500;
export const MIN_OTHER_REMARKS_LENGTH = 10;

export interface JobClosureInput {
  reason: string;
  remarks?: string;
}

export type ClosureValidationErrors = Partial<Record<'reason' | 'remarks', string>>;

export type JobStatusChangeResult =
  | { status: 'updated'; job: ClientJob }
  | { status: 'rejected'; message: string };

export type JobCloseResult =
  | { status: 'closed'; job: ClientJob }
  | { status: 'rejected'; message: string };

export const ALLOWED_CLIENT_STATUS_TRANSITIONS: Readonly<Record<ClientJobStatus, readonly JobLifecycleTargetStatus[]>> = {
  Draft: [],
  Published: ['Paused', 'Closed'],
  Paused: ['Published', 'Closed'],
  Closed: [],
};

export function canAcceptProposals(status: ClientJobStatus): boolean {
  return status === 'Published';
}

export function canPauseJob(job: Pick<ClientJob, 'ownerId' | 'status'>, accountId: string): boolean {
  const owner = accountId.trim();
  return Boolean(owner) && job.ownerId === owner && job.status === 'Published';
}

export function canResumeJob(job: Pick<ClientJob, 'ownerId' | 'status'>, accountId: string): boolean {
  const owner = accountId.trim();
  return Boolean(owner) && job.ownerId === owner && job.status === 'Paused';
}

export function canCloseJob(job: Pick<ClientJob, 'ownerId' | 'status'>, accountId: string): boolean {
  const owner = accountId.trim();
  return Boolean(owner) && job.ownerId === owner && (job.status === 'Published' || job.status === 'Paused');
}

export function canTransitionJobStatus(
  job: Pick<ClientJob, 'ownerId' | 'status'>,
  accountId: string,
  targetStatus: JobLifecycleTargetStatus,
): { allowed: true } | { allowed: false; reason: string } {
  const owner = accountId.trim();
  if (!owner || job.ownerId !== owner) {
    return { allowed: false, reason: 'You can only update the status of your own jobs.' };
  }
  if (job.status === targetStatus) {
    return { allowed: false, reason: `This job is already ${targetStatus.toLowerCase()}.` };
  }
  const allowedTargets = ALLOWED_CLIENT_STATUS_TRANSITIONS[job.status] ?? [];
  if (!allowedTargets.includes(targetStatus)) {
    const action =
      targetStatus === 'Paused' ? 'paused' : targetStatus === 'Closed' ? 'closed' : 'resumed';
    return {
      allowed: false,
      reason: `${job.status} jobs cannot be ${action}.`,
    };
  }
  return { allowed: true };
}

export function validateClosureInput(input: JobClosureInput): ClosureValidationErrors {
  const errors: ClosureValidationErrors = {};
  const reason = input.reason.trim();
  const remarks = (input.remarks ?? '').trim();

  if (!CLOSURE_REASONS.includes(reason as JobClosureReason)) {
    errors.reason = 'Select a closure reason.';
  }
  if (remarks.length > MAX_CLOSURE_REMARKS_LENGTH) {
    errors.remarks = `Remarks must be ${MAX_CLOSURE_REMARKS_LENGTH} characters or fewer.`;
  } else if (reason === 'Other' && remarks.length < MIN_OTHER_REMARKS_LENGTH) {
    errors.remarks = `Provide at least ${MIN_OTHER_REMARKS_LENGTH} characters of remarks when selecting "Other".`;
  }

  return errors;
}

export function hasClosureErrors(errors: ClosureValidationErrors): boolean {
  return Boolean(errors.reason || errors.remarks);
}

/**
 * Updates status/updatedAt (and optional closure metadata) for an owned job
 * after a confirmed server response, preserving existing job details and proposal counts.
 */
export function applyJobStatusUpdate(
  jobs: readonly ClientJob[],
  updatedJob: Pick<ClientJob, 'id' | 'ownerId' | 'status'> &
    Partial<Pick<ClientJob, 'updatedAt' | 'proposalsCount' | 'closure'>>,
  accountId: string,
): ClientJob[] {
  const owner = accountId.trim();
  if (!owner || updatedJob.ownerId !== owner) {
    return [...jobs];
  }

  return jobs.map(existing => {
    if (existing.id !== updatedJob.id || existing.ownerId !== owner) {
      return existing;
    }
    const closure: ClientJobClosure | undefined = updatedJob.closure ?? existing.closure;
    return {
      ...existing,
      status: updatedJob.status,
      updatedAt: updatedJob.updatedAt ?? existing.updatedAt,
      proposalsCount: existing.proposalsCount ?? updatedJob.proposalsCount ?? 0,
      ...(closure ? { closure } : {}),
    };
  });
}

export function isValidStatusChangeResult(result: unknown): result is JobStatusChangeResult {
  if (!result || typeof result !== 'object') return false;
  const candidate = result as Record<string, unknown>;
  if (candidate.status === 'updated') {
    const job = candidate.job as Record<string, unknown> | undefined;
    return Boolean(
      job &&
      typeof job === 'object' &&
      typeof job.id === 'string' &&
      job.id.trim().length > 0 &&
      typeof job.ownerId === 'string' &&
      job.ownerId.trim().length > 0 &&
      (job.status === 'Published' || job.status === 'Paused'),
    );
  }
  if (candidate.status === 'rejected') {
    return typeof candidate.message === 'string';
  }
  return false;
}

export function isValidCloseResult(result: unknown): result is JobCloseResult {
  if (!result || typeof result !== 'object') return false;
  const candidate = result as Record<string, unknown>;
  if (candidate.status === 'closed') {
    const job = candidate.job as Record<string, unknown> | undefined;
    return Boolean(
      job &&
      typeof job === 'object' &&
      typeof job.id === 'string' &&
      job.id.trim().length > 0 &&
      typeof job.ownerId === 'string' &&
      job.ownerId.trim().length > 0 &&
      job.status === 'Closed',
    );
  }
  if (candidate.status === 'rejected') {
    return typeof candidate.message === 'string';
  }
  return false;
}
