import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAcceptProposals,
  checkProposalSubmissionAllowed,
  closeJobRecord,
  MAX_CLOSURE_REMARKS_LENGTH,
  transitionJobRecord,
  validateClosureInput,
  validateStatusTransition,
} from './clientJobLifecycle.ts';

const baseJob = {
  id: 'job-101',
  ownerId: 'client-1',
  status: 'Published',
  proposalsCount: 9,
  title: 'SaaS Dashboard Build',
  updatedAt: '2026-12-20T00:00:00.000Z',
};

test('allows Published -> Paused and Paused -> Published while preserving proposals and job data', () => {
  const paused = transitionJobRecord(baseJob, 'client-1', 'Paused', '2026-12-31T08:00:00.000Z');
  assert.equal(paused.ok, true);
  assert.equal(paused.job.status, 'Paused');
  assert.equal(paused.job.proposalsCount, 9);
  assert.equal(paused.job.title, baseJob.title);
  assert.equal(paused.job.updatedAt, '2026-12-31T08:00:00.000Z');
  assert.equal(baseJob.status, 'Published');

  const resumed = transitionJobRecord(paused.job, 'client-1', 'Published', '2026-12-31T09:00:00.000Z');
  assert.equal(resumed.ok, true);
  assert.equal(resumed.job.status, 'Published');
  assert.equal(resumed.job.proposalsCount, 9);
  assert.equal(resumed.job.updatedAt, '2026-12-31T09:00:00.000Z');
});

test('returns 403 when a different client or unauthenticated requester attempts status change', () => {
  assert.deepEqual(validateStatusTransition(baseJob, 'client-2', 'Paused'), {
    ok: false,
    statusCode: 403,
    message: 'Forbidden. You can only change the status of your own jobs.',
  });
  assert.equal(validateStatusTransition(baseJob, '   ', 'Paused').statusCode, 403);
});

test('returns 409 for invalid lifecycle transitions', () => {
  assert.equal(validateStatusTransition(baseJob, 'client-1', 'Published').statusCode, 409);
  assert.equal(validateStatusTransition({ ...baseJob, status: 'Paused' }, 'client-1', 'Paused').statusCode, 409);
  assert.equal(validateStatusTransition({ ...baseJob, status: 'Draft' }, 'client-1', 'Paused').statusCode, 409);
  assert.equal(validateStatusTransition({ ...baseJob, status: 'Draft' }, 'client-1', 'Published').statusCode, 409);
  assert.equal(validateStatusTransition({ ...baseJob, status: 'Closed' }, 'client-1', 'Paused').statusCode, 409);
  assert.equal(validateStatusTransition({ ...baseJob, status: 'Closed' }, 'client-1', 'Published').statusCode, 409);
});

test('blocks new proposal submissions for Paused, Draft, and Closed jobs', () => {
  assert.equal(canAcceptProposals('Published'), true);
  assert.deepEqual(checkProposalSubmissionAllowed({ status: 'Published' }), { allowed: true });

  for (const status of ['Paused', 'Draft', 'Closed']) {
    assert.equal(canAcceptProposals(status), false);
    const check = checkProposalSubmissionAllowed({ status });
    assert.equal(check.allowed, false);
    assert.equal(check.statusCode, 409);
  }
  assert.match(checkProposalSubmissionAllowed({ status: 'Paused' }).message, /paused/i);
  assert.match(checkProposalSubmissionAllowed({ status: 'Closed' }).message, /closed/i);
});

test('closeJobRecord closes owned Published or Paused jobs, stores closure details, and preserves proposals', () => {
  const closed = closeJobRecord(
    baseJob,
    'client-1',
    { reason: 'Hired a freelancer', remarks: 'Accepted strongest proposal.' },
    '2026-12-31T12:00:00.000Z',
  );
  assert.equal(closed.ok, true);
  assert.equal(closed.job.status, 'Closed');
  assert.equal(closed.job.proposalsCount, 9);
  assert.equal(closed.job.title, baseJob.title);
  assert.deepEqual(closed.job.closure, {
    reason: 'Hired a freelancer',
    remarks: 'Accepted strongest proposal.',
    closedAt: '2026-12-31T12:00:00.000Z',
    closedBy: 'client-1',
  });

  const fromPaused = closeJobRecord(
    { ...baseJob, status: 'Paused' },
    'client-1',
    { reason: 'Project cancelled' },
    '2026-12-31T12:30:00.000Z',
  );
  assert.equal(fromPaused.ok, true);
  assert.equal(fromPaused.job.closure.reason, 'Project cancelled');
  assert.equal('remarks' in fromPaused.job.closure, false);
});

test('closeJobRecord blocks unauthorized ownership, invalid transitions, and invalid closure inputs', () => {
  assert.equal(
    closeJobRecord(baseJob, 'other-client', { reason: 'Hired a freelancer' }).statusCode,
    403,
  );
  assert.equal(
    closeJobRecord({ ...baseJob, status: 'Draft' }, 'client-1', { reason: 'Project cancelled' }).statusCode,
    409,
  );
  assert.equal(
    closeJobRecord({ ...baseJob, status: 'Closed' }, 'client-1', { reason: 'Project cancelled' }).statusCode,
    409,
  );

  assert.equal(validateClosureInput({ reason: 'Invalid' }).statusCode, 400);
  assert.equal(validateClosureInput({ reason: 'Other', remarks: 'too short' }).statusCode, 400);
  assert.equal(
    validateClosureInput({ reason: 'Project cancelled', remarks: 'a'.repeat(MAX_CLOSURE_REMARKS_LENGTH + 1) }).statusCode,
    400,
  );
  assert.equal(validateClosureInput({ reason: 'Project cancelled', remarks: 123 }).statusCode, 400);
});
