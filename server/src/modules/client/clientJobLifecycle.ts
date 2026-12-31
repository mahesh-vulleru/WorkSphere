export const CLIENT_JOB_STATUSES = ['Draft', 'Published', 'Paused', 'Closed'] as const;
export type ClientJobLifecycleStatus = (typeof CLIENT_JOB_STATUSES)[number];
export type ClientJobToggleStatus = 'Published' | 'Paused';
export type ClientJobActionStatus = 'Published' | 'Paused' | 'Closed';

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

export interface JobClosureDetails {
  reason: JobClosureReason;
  remarks?: string;
  closedAt: string;
  closedBy?: string;
}

export interface ClientJobLifecycleRecord {
  id: string;
  ownerId: string;
  status: ClientJobLifecycleStatus;
  proposalsCount: number;
  updatedAt: string;
  closure?: JobClosureDetails;
}

export const ALLOWED_STATUS_TRANSITIONS: Readonly<Record<ClientJobLifecycleStatus, readonly ClientJobLifecycleStatus[]>> = {
  Draft: [],
  Published: ['Paused', 'Closed'],
  Paused: ['Published', 'Closed'],
  Closed: [],
};

export type TransitionCheckResult =
  | { ok: true }
  | { ok: false; statusCode: 400 | 403 | 409; message: string };

export type ClosureValidationResult =
  | { ok: true; value: { reason: JobClosureReason; remarks?: string } }
  | { ok: false; statusCode: 400; message: string; errors: string[] };

export type ProposalEligibilityResult =
  | { allowed: true }
  | { allowed: false; statusCode: 409; message: string };

export type JobTransitionResult<T extends ClientJobLifecycleRecord> =
  | { ok: true; job: T }
  | { ok: false; statusCode: 400 | 403 | 409; message: string };

export function canAcceptProposals(status: ClientJobLifecycleStatus): boolean {
  return status === 'Published';
}

export function checkProposalSubmissionAllowed(
  job: Pick<ClientJobLifecycleRecord, 'status'>,
): ProposalEligibilityResult {
  if (job.status === 'Published') {
    return { allowed: true };
  }
  if (job.status === 'Paused') {
    return {
      allowed: false,
      statusCode: 409,
      message: 'This job is currently paused and not accepting new proposals.',
    };
  }
  if (job.status === 'Closed') {
    return {
      allowed: false,
      statusCode: 409,
      message: 'This job is closed and no longer accepting proposals.',
    };
  }
  return {
    allowed: false,
    statusCode: 409,
    message: 'Proposals cannot be submitted for draft jobs.',
  };
}

export function validateStatusTransition(
  job: Pick<ClientJobLifecycleRecord, 'ownerId' | 'status'>,
  requesterId: string,
  targetStatus: ClientJobActionStatus,
): TransitionCheckResult {
  const normalizedRequester = requesterId.trim();
  if (!normalizedRequester || job.ownerId !== normalizedRequester) {
    return {
      ok: false,
      statusCode: 403,
      message: 'Forbidden. You can only change the status of your own jobs.',
    };
  }

  if (job.status === targetStatus) {
    return {
      ok: false,
      statusCode: 409,
      message: `Job is already ${targetStatus.toLowerCase()}.`,
    };
  }

  const allowed = ALLOWED_STATUS_TRANSITIONS[job.status] ?? [];
  if (!allowed.includes(targetStatus)) {
    const action =
      targetStatus === 'Paused' ? 'paused' : targetStatus === 'Closed' ? 'closed' : 'resumed';
    return {
      ok: false,
      statusCode: 409,
      message: `${job.status} jobs cannot be ${action}.`,
    };
  }

  return { ok: true };
}

export function validateClosureInput(input: unknown): ClosureValidationResult {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const reason = typeof raw.reason === 'string' ? raw.reason.trim() : '';
  const remarksRaw = raw.remarks === undefined || raw.remarks === null ? '' : raw.remarks;
  const errors: string[] = [];

  if (!CLOSURE_REASONS.includes(reason as JobClosureReason)) {
    errors.push('Please select a valid closure reason.');
  }

  if (typeof remarksRaw !== 'string') {
    errors.push('Closure remarks must be text.');
  }

  const remarks = typeof remarksRaw === 'string' ? remarksRaw.trim() : '';
  if (remarks.length > MAX_CLOSURE_REMARKS_LENGTH) {
    errors.push(`Remarks must be ${MAX_CLOSURE_REMARKS_LENGTH} characters or fewer.`);
  }
  if (reason === 'Other' && remarks.length < MIN_OTHER_REMARKS_LENGTH) {
    errors.push(`Please provide at least ${MIN_OTHER_REMARKS_LENGTH} characters of remarks when selecting "Other".`);
  }

  if (errors.length > 0) {
    return {
      ok: false,
      statusCode: 400,
      message: errors[0],
      errors,
    };
  }

  return {
    ok: true,
    value: {
      reason: reason as JobClosureReason,
      ...(remarks ? { remarks } : {}),
    },
  };
}

/**
 * Applies a validated status transition while preserving all existing job data
 * and proposal associations.
 */
export function transitionJobRecord<T extends ClientJobLifecycleRecord>(
  job: T,
  requesterId: string,
  targetStatus: ClientJobToggleStatus,
  updatedAt = new Date().toISOString(),
): JobTransitionResult<T> {
  const check = validateStatusTransition(job, requesterId, targetStatus);
  if (!check.ok) return check;

  return {
    ok: true,
    job: {
      ...job,
      status: targetStatus,
      proposalsCount: job.proposalsCount,
      updatedAt,
    },
  };
}

/**
 * Closes an eligible client-owned job (Published or Paused) with validated
 * closure metadata while preserving existing proposals and project records.
 */
export function closeJobRecord<T extends ClientJobLifecycleRecord>(
  job: T,
  requesterId: string,
  input: unknown,
  closedAt = new Date().toISOString(),
): JobTransitionResult<T> {
  const normalizedRequester = requesterId.trim();
  const transition = validateStatusTransition(job, normalizedRequester, 'Closed');
  if (!transition.ok) return transition;

  const validated = validateClosureInput(input);
  if (!validated.ok) {
    return {
      ok: false,
      statusCode: validated.statusCode,
      message: validated.message,
    };
  }

  const closure: JobClosureDetails = {
    reason: validated.value.reason,
    ...(validated.value.remarks ? { remarks: validated.value.remarks } : {}),
    closedAt,
    closedBy: normalizedRequester,
  };

  return {
    ok: true,
    job: {
      ...job,
      status: 'Closed',
      proposalsCount: job.proposalsCount,
      updatedAt: closedAt,
      closure,
    },
  };
}
