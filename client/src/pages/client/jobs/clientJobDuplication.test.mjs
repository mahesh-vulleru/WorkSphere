import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyJob } from './ClientJobValidation.ts';
import {
  buildDraftClientJob,
  buildDuplicateDraft,
  duplicateTitle,
  getDraftFieldChecks,
  isValidDraftSaveResult,
  MAX_TITLE_LENGTH,
  TITLE_COPY_SUFFIX,
} from './clientJobDuplication.ts';

function makePublishedJob(overrides = {}) {
  return {
    ...emptyJob(),
    id: 'job-999',
    ownerId: 'client-owner',
    status: 'Published',
    title: 'Build responsive SaaS analytics dashboard',
    description: 'Develop an interactive React and TypeScript dashboard with role-based views, charts, and CSV export support.',
    category: 'Development & IT',
    subcategory: 'Web development',
    projectType: 'One-time project',
    workplace: 'Remote',
    skills: ['React', 'TypeScript', 'Node.js'],
    experience: 'Expert',
    budgetType: 'fixed',
    currency: 'USD',
    budgetMin: '4500',
    budgetMax: '6500',
    deadline: '2027-01-20',
    start: '2027-01-25',
    completion: '2027-03-10',
    createdAt: '2026-12-29T10:30:00Z',
    updatedAt: '2026-12-30T10:30:00Z',
    proposalsCount: 14,
    ...overrides,
  };
}

test('duplicateTitle appends (Copy) and safely enforces the 120-character limit', () => {
  assert.equal(duplicateTitle('API Audit'), 'API Audit (Copy)');
  assert.equal(duplicateTitle('   '), 'Untitled job (Copy)');
  const long = 'A'.repeat(MAX_TITLE_LENGTH);
  const duplicated = duplicateTitle(long);
  assert.ok(duplicated.endsWith(TITLE_COPY_SUFFIX));
  assert.ok(duplicated.length <= MAX_TITLE_LENGTH);
});

test('buildDuplicateDraft copies job details and resets dates, identifiers, and proposals without mutating source', () => {
  const source = makePublishedJob({
    budgetType: 'hourly',
    budgetMin: '60',
    budgetMax: '85',
    hours: '40',
  });
  const skillsSnapshot = [...source.skills];
  const draft = buildDuplicateDraft(source, 'client-owner');

  assert.equal(draft.title, `${source.title} (Copy)`);
  assert.equal(draft.description, source.description);
  assert.equal(draft.category, source.category);
  assert.equal(draft.subcategory, source.subcategory);
  assert.equal(draft.projectType, source.projectType);
  assert.equal(draft.workplace, source.workplace);
  assert.deepEqual(draft.skills, source.skills);
  assert.equal(draft.experience, source.experience);
  assert.equal(draft.budgetType, 'hourly');
  assert.equal(draft.currency, 'USD');
  assert.equal(draft.budgetMin, '60');
  assert.equal(draft.budgetMax, '85');
  assert.equal(draft.hours, '40');

  // Resets timeline and strips identifiers/status/proposal fields
  assert.equal(draft.deadline, '');
  assert.equal(draft.start, '');
  assert.equal(draft.completion, '');
  assert.equal('id' in draft, false);
  assert.equal('status' in draft, false);
  assert.equal('proposalsCount' in draft, false);
  assert.equal('ownerId' in draft, false);

  // Mutating the duplicated skills array does not mutate the original job
  draft.skills.push('GraphQL');
  assert.deepEqual(source.skills, skillsSnapshot);
});

test('buildDuplicateDraft strips hours for fixed-price jobs and enforces client ownership', () => {
  const fixedSource = makePublishedJob({ budgetType: 'fixed', hours: '25' });
  const draft = buildDuplicateDraft(fixedSource, ' client-owner ');
  assert.equal(draft.hours, '');

  assert.throws(() => buildDuplicateDraft(fixedSource, 'other-client'), /own jobs/i);
  assert.throws(() => buildDuplicateDraft(fixedSource, '   '), /own jobs/i);
});

test('buildDraftClientJob creates a fresh Draft record with zero proposals and reset dates', () => {
  const source = makePublishedJob();
  const draft = buildDuplicateDraft(source, 'client-owner');
  const created = buildDraftClientJob(draft, 'client-owner', 'draft-42', '2026-12-31T12:00:00Z');

  assert.equal(created.id, 'draft-42');
  assert.equal(created.ownerId, 'client-owner');
  assert.equal(created.status, 'Draft');
  assert.equal(created.proposalsCount, 0);
  assert.equal(created.deadline, '');
  assert.equal(created.start, '');
  assert.equal(created.completion, '');
  assert.equal(created.createdAt, '2026-12-31T12:00:00Z');

  assert.throws(() => buildDraftClientJob(draft, 'client-owner', '  '), /ID is required/i);
  assert.throws(() => buildDraftClientJob(draft, '', 'draft-42'), /Account ID is required/i);
});

test('getDraftFieldChecks reports completion percentage and highlights missing required fields with validation messages', () => {
  const source = makePublishedJob();
  const draft = buildDuplicateDraft(source, 'client-owner');
  const checks = getDraftFieldChecks(draft, '2026-12-31');

  // 12 of 15 fixed-price required fields populated (3 timeline dates reset)
  assert.equal(checks.completion, 80);
  assert.equal(checks.isReadyToPublish, false);
  assert.deepEqual(
    checks.missingFields.map(field => field.key),
    ['deadline', 'start', 'completion'],
  );
  assert.ok(checks.missingFields.every(field => field.step === 2 && field.message.length > 0));

  const complete = {
    ...draft,
    deadline: '2027-01-10',
    start: '2027-01-12',
    completion: '2027-02-01',
  };
  const completeChecks = getDraftFieldChecks(complete, '2026-12-31');
  assert.equal(completeChecks.completion, 100);
  assert.equal(completeChecks.isReadyToPublish, true);
  assert.deepEqual(completeChecks.missingFields, []);
});

test('isValidDraftSaveResult rejects malformed API responses', () => {
  assert.equal(isValidDraftSaveResult({ status: 'saved', jobId: 'draft-1' }), true);
  assert.equal(isValidDraftSaveResult({ status: 'rejected', message: 'Quota reached' }), true);
  assert.equal(isValidDraftSaveResult({ status: 'saved', jobId: '   ' }), false);
  assert.equal(isValidDraftSaveResult({ status: 'saved' }), false);
  assert.equal(isValidDraftSaveResult({ status: 'rejected' }), false);
  assert.equal(isValidDraftSaveResult({ status: 'unknown' }), false);
  assert.equal(isValidDraftSaveResult(null), false);
});
