import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activitiesCsv, applyPreferences, filterActivities, initialFilters, statistics, updatePreferences,
} from './activity.ts';

const job = {
  id: 'j', category: 'Jobs', title: 'Job updated', description: 'New deadline',
  read: false, bookmarked: true, timestamp: new Date(2025, 2, 9, 23, 59).getTime(),
};
const payment = {
  ...job, id: 'p', category: 'Payments', title: 'Payment sent', description: 'Invoice paid',
  bookmarked: false, timestamp: new Date(2025, 2, 10).getTime(),
};
const rows = [payment, job];
const filter = overrides => filterActivities(rows, { ...initialFilters, ...overrides });

test('searches both fields, ignoring case and surrounding whitespace', () => {
  assert.deepEqual(filter({ query: ' DeADline ' }), [job]);
  assert.deepEqual(filter({ query: 'sent' }), [payment]);
  assert.deepEqual(filter({ query: '' }), rows);
});

test('combines category, bookmark and inclusive local calendar boundaries', () => {
  assert.deepEqual(filter({ from: '2025-03-09', to: '2025-03-09' }), [job]);
  assert.deepEqual(filter({ from: '2025-03-10' }), [payment]);
  assert.deepEqual(filter({ category: 'Jobs', bookmarked: true, query: 'new' }), [job]);
  assert.deepEqual(filter({ category: 'Payments', bookmarked: true }), []);
  assert.deepEqual(filter({ from: '2025-03-11', to: '2025-03-09' }), []);
});

test('read and bookmark changes persist independently without changing the source', () => {
  let flags = updatePreferences({}, rows, { type: 'bookmarked', item: payment });
  flags = updatePreferences(flags, rows, { type: 'all' });
  const restored = applyPreferences(rows, JSON.parse(JSON.stringify(flags)));
  assert.ok(restored.every(item => item.read && item.bookmarked));
  flags = updatePreferences(flags, restored, { type: 'read', item: restored[0] });
  flags = updatePreferences(flags, restored, { type: 'bookmarked', item: restored[0] });
  assert.deepEqual(applyPreferences(rows, flags)[0], payment);
  assert.equal(job.read, false);
  assert.deepEqual(applyPreferences(rows, {}), rows);
});

test('counts calendar days and excludes events older than the seven day window', () => {
  const old = { ...job, timestamp: new Date(2025, 2, 3, 23, 59).getTime() };
  assert.deepEqual(statistics([...rows, old], payment.timestamp), {
    Today: 1, 'Last 7 days': 2, Unread: 3, Bookmarked: 2,
  });
});

test('CSV exports every match, escapes quotes and neutralizes spreadsheet formulas', () => {
  const matches = filterActivities(Array(8).fill(job).concat(payment), { ...initialFilters, category: 'Jobs' });
  assert.equal(activitiesCsv(matches).split('\r\n').length, 9);
  assert.ok(!activitiesCsv(matches).includes('Payment sent'));
  for (const prefix of ['=', '+', '-', '@', '  =', '\t', '\r', '\n', '\u200b=']) {
    const csv = activitiesCsv([{ ...job, title: prefix + '1', description: 'x,"y"\nz' }]);
    assert.ok(csv.includes('"' + "'" + prefix + '1"'));
    assert.ok(csv.includes('"x,""y""\nz"'));
  }
});
