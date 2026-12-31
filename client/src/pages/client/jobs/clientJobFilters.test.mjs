import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyJob } from './ClientJobValidation.ts';
import {
  filterAndSortJobs,
  getActiveFilters,
  hasActiveFilters,
  hasBudgetErrors,
  initialJobFilters,
  ownJobs,
  paginateJobs,
  removeFilter,
  validateBudgetFilters,
} from './clientJobFilters.ts';

function makeJob(overrides = {}) {
  return {
    ...emptyJob(),
    id: 'job-1',
    ownerId: 'client-a',
    status: 'Published',
    title: 'React Dashboard Build',
    description: 'Create an analytics web app with interactive charts.',
    skills: ['React', 'TypeScript'],
    budgetType: 'fixed',
    currency: 'USD',
    budgetMin: '2000',
    budgetMax: '4000',
    createdAt: '2026-12-20T10:00:00Z',
    proposalsCount: 3,
    ...overrides,
  };
}

const jobs = [
  makeJob({
    id: 'draft-low',
    status: 'Draft',
    title: 'API Docs Cleanup',
    description: 'Rewrite developer quickstart guides.',
    skills: ['Markdown', 'Swagger'],
    budgetMin: '500',
    budgetMax: '900',
    createdAt: '2026-12-28T10:00:00Z',
  }),
  makeJob({
    id: 'pub-mid',
    status: 'Published',
    title: 'React Dashboard Build',
    description: 'Create an analytics web app with interactive charts.',
    skills: ['React', 'TypeScript'],
    budgetMin: '2000',
    budgetMax: '4000',
    createdAt: '2026-12-20T10:00:00Z',
  }),
  makeJob({
    id: 'paused-hourly',
    status: 'Paused',
    title: 'Python ETL Pipeline',
    description: 'Automate nightly warehouse imports from Postgres.',
    skills: ['Python', 'SQL', 'AWS'],
    budgetType: 'hourly',
    budgetMin: '50',
    budgetMax: '75',
    hours: '100',
    createdAt: '2026-12-15T10:00:00Z',
  }),
  makeJob({
    id: 'closed-high',
    status: 'Closed',
    title: 'Enterprise Design System',
    description: 'Deliver Figma tokens and accessible React components.',
    skills: ['Figma', 'React', 'Storybook'],
    budgetMin: '9000',
    budgetMax: '12000',
    createdAt: '2026-11-30T10:00:00Z',
  }),
  makeJob({
    id: 'draft-nobudget',
    status: 'Draft',
    title: 'Motion Teaser Video',
    description: 'Short teaser clip for product launch.',
    skills: ['After Effects'],
    budgetMin: '',
    budgetMax: '',
    createdAt: '2026-12-29T10:00:00Z',
  }),
];

const run = (overrides = {}, source = jobs) => filterAndSortJobs(source, { ...initialJobFilters, ...overrides });

test('ownJobs strictly isolates jobs to the authenticated client account', () => {
  const mixed = [
    makeJob({ id: 'mine', ownerId: 'client-a' }),
    makeJob({ id: 'other', ownerId: 'client-b' }),
  ];
  assert.deepEqual(ownJobs(mixed, 'client-a').map(j => j.id), ['mine']);
  assert.deepEqual(ownJobs(mixed, ' client-a ').map(j => j.id), ['mine']);
  assert.deepEqual(ownJobs(mixed, ''), []);
  assert.deepEqual(ownJobs(mixed, '   '), []);
});

test('searches title, description, and skills case-insensitively with whitespace trimmed', () => {
  assert.deepEqual(run({ query: '  etl pipeline ' }).map(j => j.id), ['paused-hourly']);
  assert.deepEqual(run({ query: 'QUICKSTART' }).map(j => j.id), ['draft-low']);
  assert.deepEqual(run({ query: 'storybook' }).map(j => j.id), ['closed-high']);
  assert.deepEqual(run({ query: 'react' }).map(j => j.id), ['pub-mid', 'closed-high']);
  assert.deepEqual(run({ query: 'nonexistent-term' }), []);
});

test('filters by Draft, Published, Paused, Closed, and All statuses', () => {
  assert.deepEqual(run({ status: 'Draft' }).map(j => j.id), ['draft-nobudget', 'draft-low']);
  assert.deepEqual(run({ status: 'Published' }).map(j => j.id), ['pub-mid']);
  assert.deepEqual(run({ status: 'Paused' }).map(j => j.id), ['paused-hourly']);
  assert.deepEqual(run({ status: 'Closed' }).map(j => j.id), ['closed-high']);
  assert.equal(run({ status: 'All' }).length, jobs.length);
});

test('validates min/max budget inputs and rejects negative, malformed, or inverted ranges', () => {
  assert.equal(hasBudgetErrors(validateBudgetFilters({ minBudget: '', maxBudget: '' })), false);
  assert.equal(hasBudgetErrors(validateBudgetFilters({ minBudget: '0', maxBudget: '1500.50' })), false);
  assert.equal(hasBudgetErrors(validateBudgetFilters({ minBudget: '1000', maxBudget: '1000' })), false);

  assert.ok(validateBudgetFilters({ minBudget: '-10', maxBudget: '' }).minBudget);
  assert.ok(validateBudgetFilters({ minBudget: '', maxBudget: '-5' }).maxBudget);
  assert.ok(validateBudgetFilters({ minBudget: 'abc', maxBudget: '' }).minBudget);
  assert.ok(validateBudgetFilters({ minBudget: '10.123', maxBudget: '' }).minBudget);
  assert.ok(validateBudgetFilters({ minBudget: '5000', maxBudget: '1000' }).range);

  // Invalid budget filters return empty match list until fixed
  assert.deepEqual(run({ minBudget: '5000', maxBudget: '1000' }), []);
  assert.deepEqual(run({ minBudget: '-5' }), []);
});

test('filters fixed and hourly budgets using range overlap and excludes unpriced drafts when active', () => {
  // paused-hourly is 50–75 * 100 hrs = 5000–7500
  assert.deepEqual(run({ minBudget: '5000' }).map(j => j.id), ['paused-hourly', 'closed-high']);
  assert.deepEqual(run({ maxBudget: '2000' }).map(j => j.id), ['draft-low', 'pub-mid']);
  assert.deepEqual(run({ minBudget: '3000', maxBudget: '6000' }).map(j => j.id), ['pub-mid', 'paused-hourly']);
  // Jobs without a valid budget still appear when no budget filter is set
  assert.ok(run({}).some(j => j.id === 'draft-nobudget'));
});

test('sorts by newest, oldest, highest budget, and lowest budget with unpriced drafts last', () => {
  assert.deepEqual(run({ sortBy: 'newest' }).map(j => j.id), [
    'draft-nobudget', 'draft-low', 'pub-mid', 'paused-hourly', 'closed-high',
  ]);
  assert.deepEqual(run({ sortBy: 'oldest' }).map(j => j.id), [
    'closed-high', 'paused-hourly', 'pub-mid', 'draft-low', 'draft-nobudget',
  ]);
  assert.deepEqual(run({ sortBy: 'highest_budget' }).map(j => j.id), [
    'closed-high', 'paused-hourly', 'pub-mid', 'draft-low', 'draft-nobudget',
  ]);
  assert.deepEqual(run({ sortBy: 'lowest_budget' }).map(j => j.id), [
    'draft-low', 'pub-mid', 'paused-hourly', 'closed-high', 'draft-nobudget',
  ]);
});

test('tracks combined filters, active filter chips, single removal, and does not mutate input', () => {
  const snapshot = [...jobs];
  const combined = {
    query: 'react',
    status: 'Published',
    minBudget: '1000',
    maxBudget: '5000',
    sortBy: 'highest_budget',
  };
  assert.deepEqual(run(combined).map(j => j.id), ['pub-mid']);
  assert.deepEqual(jobs, snapshot);

  assert.equal(hasActiveFilters(initialJobFilters), false);
  const chips = getActiveFilters(combined);
  assert.deepEqual(chips.map(c => c.key), ['query', 'status', 'minBudget', 'maxBudget', 'sortBy']);

  const withoutStatus = removeFilter(combined, 'status');
  assert.equal(withoutStatus.status, 'All');
  assert.equal(withoutStatus.query, 'react');
});

test('paginates filtered results accurately and clamps out-of-range page numbers', () => {
  const page1 = paginateJobs(jobs, 1, 2);
  assert.equal(page1.totalItems, 5);
  assert.equal(page1.totalPages, 3);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 2);
  assert.equal(page1.items.length, 2);

  const clamped = paginateJobs(jobs, 99, 2);
  assert.equal(clamped.page, 3);
  assert.equal(clamped.startIndex, 5);
  assert.equal(clamped.endIndex, 5);
  assert.equal(clamped.items.length, 1);

  const empty = paginateJobs([], 2, 5);
  assert.equal(empty.page, 1);
  assert.equal(empty.totalPages, 1);
  assert.equal(empty.startIndex, 0);
  assert.equal(empty.endIndex, 0);
  assert.deepEqual(empty.items, []);
});
