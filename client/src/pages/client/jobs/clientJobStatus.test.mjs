import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyJob } from './ClientJobValidation.ts';
import {
  applyJobStatusUpdate,
  canAcceptProposals,
  canCloseJob,
  canPauseJob,
  canResumeJob,
  canTransitionJobStatus,
  hasClosureErrors,
  isValidCloseResult,
  isValidStatusChangeResult,
  MAX_CLOSURE_REMARKS_LENGTH,
  validateClosureInput,
} from './clientJobStatus.ts';

function makeJob(overrides = {}) {
  return {
    ...emptyJob(),
    id: 'job-1',
    ownerId: 'client-owner',
    status: 'Published',
    title: 'React Dashboard Build',
    description: 'Build an interactive analytics dashboard.',
    skills: ['React', 'TypeScript'],
    budgetMin: '2000',
    budgetMax: '4000',
    createdAt: '2026-12-20T10:00:00Z',
    updatedAt: '2026-12-20T10:00:00Z',
    proposalsCount: 7,
    ...overrides,
  };
}

test('canPauseJob and canResumeJob enforce ownership and valid current status', () => {
  const published = makeJob({ status: 'Published' });
  const paused = makeJob({ status: 'Paused' });
  const draft = makeJob({ status: 'Draft' });
  const closed = makeJob({ status: 'Closed' });

  assert.equal(canPauseJob(published, 'client-owner'), true);
  assert.equal(canPauseJob(published, 'other-client'), false);
  assert.equal(canPauseJob(paused, 'client-owner'), false);
  assert.equal(canPauseJob(draft, 'client-owner'), false);
  assert.equal(canPauseJob(closed, 'client-owner'), false);

  assert.equal(canResumeJob(paused, 'client-owner'), true);
  assert.equal(canResumeJob(paused, 'other-client'), false);
  assert.equal(canResumeJob(published, 'client-owner'), false);
  assert.equal(canResumeJob(draft, 'client-owner'), false);
  assert.equal(canResumeJob(closed, 'client-owner'), false);
});

test('canTransitionJobStatus validates allowed transitions and rejects unauthorized changes', () => {
  assert.deepEqual(canTransitionJobStatus(makeJob({ status: 'Published' }), 'client-owner', 'Paused'), { allowed: true });
  assert.deepEqual(canTransitionJobStatus(makeJob({ status: 'Paused' }), 'client-owner', 'Published'), { allowed: true });

  assert.equal(canTransitionJobStatus(makeJob({ status: 'Published' }), 'attacker', 'Paused').allowed, false);
  assert.equal(canTransitionJobStatus(makeJob({ status: 'Published' }), '', 'Paused').allowed, false);
  assert.equal(canTransitionJobStatus(makeJob({ status: 'Draft' }), 'client-owner', 'Paused').allowed, false);
  assert.equal(canTransitionJobStatus(makeJob({ status: 'Closed' }), 'client-owner', 'Published').allowed, false);
  assert.equal(canTransitionJobStatus(makeJob({ status: 'Published' }), 'client-owner', 'Published').allowed, false);
});

test('canAcceptProposals allows only Published jobs', () => {
  assert.equal(canAcceptProposals('Published'), true);
  assert.equal(canAcceptProposals('Paused'), false);
  assert.equal(canAcceptProposals('Draft'), false);
  assert.equal(canAcceptProposals('Closed'), false);
});

test('applyJobStatusUpdate updates only status/updatedAt and preserves proposals and job details', () => {
  const original = makeJob({ id: 'j-1', status: 'Published', proposalsCount: 11 });
  const other = makeJob({ id: 'j-2', status: 'Draft', proposalsCount: 0 });
  const list = [original, other];

  const paused = applyJobStatusUpdate(
    list,
    { id: 'j-1', ownerId: 'client-owner', status: 'Paused', updatedAt: '2026-12-31T10:00:00Z' },
    'client-owner',
  );
  assert.equal(paused[0].status, 'Paused');
  assert.equal(paused[0].proposalsCount, 11);
  assert.equal(paused[0].title, original.title);
  assert.equal(paused[0].updatedAt, '2026-12-31T10:00:00Z');
  assert.equal(original.status, 'Published');
  assert.equal(paused[1].status, 'Draft');

  // Cross-account update is ignored
  const blocked = applyJobStatusUpdate(
    list,
    { id: 'j-1', ownerId: 'other-client', status: 'Paused' },
    'client-owner',
  );
  assert.equal(blocked[0].status, 'Published');
});

test('isValidStatusChangeResult validates API payload shapes', () => {
  assert.equal(isValidStatusChangeResult({ status: 'updated', job: makeJob({ status: 'Paused' }) }), true);
  assert.equal(isValidStatusChangeResult({ status: 'updated', job: makeJob({ status: 'Published' }) }), true);
  assert.equal(isValidStatusChangeResult({ status: 'rejected', message: 'Forbidden' }), true);
  assert.equal(isValidStatusChangeResult({ status: 'updated', job: makeJob({ status: 'Closed' }) }), false);
  assert.equal(isValidStatusChangeResult({ status: 'updated', job: null }), false);
  assert.equal(isValidStatusChangeResult({ status: 'rejected' }), false);
  assert.equal(isValidStatusChangeResult(null), false);
});

test('canCloseJob and transition checks restrict closure to owned Published or Paused jobs', () => {
  assert.equal(canCloseJob(makeJob({ status: 'Published' }), 'client-owner'), true);
  assert.equal(canCloseJob(makeJob({ status: 'Paused' }), 'client-owner'), true);
  assert.equal(canCloseJob(makeJob({ status: 'Draft' }), 'client-owner'), false);
  assert.equal(canCloseJob(makeJob({ status: 'Closed' }), 'client-owner'), false);
  assert.equal(canCloseJob(makeJob({ status: 'Published' }), 'other-client'), false);
  assert.equal(canCloseJob(makeJob({ status: 'Published' }), ' '), false);

  assert.deepEqual(canTransitionJobStatus(makeJob({ status: 'Published' }), 'client-owner', 'Closed'), { allowed: true });
  assert.deepEqual(canTransitionJobStatus(makeJob({ status: 'Paused' }), 'client-owner', 'Closed'), { allowed: true });
  assert.equal(canTransitionJobStatus(makeJob({ status: 'Draft' }), 'client-owner', 'Closed').allowed, false);
  assert.equal(canTransitionJobStatus(makeJob({ status: 'Closed' }), 'client-owner', 'Closed').allowed, false);
});

test('validateClosureInput checks reason, optional remarks, Other requirement, and max length', () => {
  assert.equal(hasClosureErrors(validateClosureInput({ reason: 'Hired a freelancer' })), false);
  assert.equal(hasClosureErrors(validateClosureInput({ reason: 'Project cancelled', remarks: 'Scope deferred' })), false);
  assert.ok(validateClosureInput({ reason: '' }).reason);
  assert.ok(validateClosureInput({ reason: 'Not a reason' }).reason);
  assert.ok(validateClosureInput({ reason: 'Other', remarks: 'short' }).remarks);
  assert.equal(
    hasClosureErrors(validateClosureInput({ reason: 'Other', remarks: 'Moved internally to staff team' })),
    false,
  );
  assert.ok(
    validateClosureInput({ reason: 'Project cancelled', remarks: 'x'.repeat(MAX_CLOSURE_REMARKS_LENGTH + 1) }).remarks,
  );
});

test('applyJobStatusUpdate attaches closure metadata while preserving proposals and rejects malformed close responses', () => {
  const original = makeJob({ id: 'j-close', status: 'Paused', proposalsCount: 15 });
  const closure = { reason: 'Hired a freelancer', remarks: 'Great fit', closedAt: '2026-12-31T11:00:00Z' };
  const updated = applyJobStatusUpdate(
    [original],
    { id: 'j-close', ownerId: 'client-owner', status: 'Closed', updatedAt: closure.closedAt, closure },
    'client-owner',
  );
  assert.equal(updated[0].status, 'Closed');
  assert.equal(updated[0].proposalsCount, 15);
  assert.deepEqual(updated[0].closure, closure);

  assert.equal(isValidCloseResult({ status: 'closed', job: makeJob({ status: 'Closed' }) }), true);
  assert.equal(isValidCloseResult({ status: 'rejected', message: 'Denied' }), true);
  assert.equal(isValidCloseResult({ status: 'closed', job: makeJob({ status: 'Paused' }) }), false);
  assert.equal(isValidCloseResult({ status: 'closed', job: null }), false);
  assert.equal(isValidCloseResult(null), false);
});
