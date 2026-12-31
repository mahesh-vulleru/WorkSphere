import test from 'node:test';
import assert from 'node:assert/strict';
import {
  categoryKeys, defaultPreferences, preferenceError, quietNow, updateAlerts,
} from './clientPreferenceValidation.ts';

test('category edits are immutable and bulk disabling retains individual frequencies', () => {
  const original = defaultPreferences();
  const changed = updateAlerts(original, ['reviews'], { frequency: 'Weekly summary' });
  assert.equal(original.alerts.reviews.frequency, 'Instant');
  const off = updateAlerts(changed, categoryKeys, { enabled: false });
  assert.equal(categoryKeys.length, 8);
  assert.ok(categoryKeys.every(key => !off.alerts[key].enabled));
  assert.ok(!categoryKeys.includes('security'));
  assert.deepEqual(updateAlerts(off, categoryKeys, { enabled: true }), changed);
});

test('restoring defaults creates independent nested settings', () => {
  const edited = defaultPreferences();
  edited.alerts.jobs.enabled = false;
  edited.delivery.Email = false;
  edited.quiet.weekdays.start = '03:00';
  const reset = defaultPreferences();
  assert.equal(reset.alerts.jobs.enabled, true);
  assert.equal(reset.delivery.Email, true);
  assert.equal(reset.quiet.weekdays.start, '22:00');
});

test('unsupported SMS, unknown timezones and ambiguous hours fail validation', () => {
  const value = defaultPreferences();
  value.delivery.SMS = true;
  assert.ok(preferenceError(value, false));
  assert.equal(preferenceError(value, true), '');
  value.timezone = 'invalid';
  assert.ok(preferenceError(value, true));
  value.timezone = 'UTC';
  value.quiet.enabled = true;
  value.quiet.weekends.start = value.quiet.weekends.end;
  assert.ok(preferenceError(value, true));
});

test('Friday overnight interval includes start and excludes end even with weekends disabled', () => {
  const value = defaultPreferences();
  value.timezone = 'UTC';
  value.quiet.enabled = true;
  value.quiet.weekends.enabled = false;
  const active = time => quietNow(value, new Date(time + 'Z'));
  assert.equal(active('2025-03-07T21:59'), false);
  assert.equal(active('2025-03-07T22:00'), true);
  assert.equal(active('2025-03-08T00:00'), true);
  assert.equal(active('2025-03-08T06:59'), true);
  assert.equal(active('2025-03-08T07:00'), false);
  assert.equal(active('2025-03-10T06:00'), false);
  value.quiet.enabled = false;
  assert.equal(active('2025-03-07T22:00'), false);
});

test('daytime hours use the selected time zone across daylight saving transitions', () => {
  const value = defaultPreferences();
  value.timezone = 'America/New_York';
  value.quiet.enabled = true;
  value.quiet.weekends = { enabled: true, start: '09:00', end: '10:00' };
  assert.equal(quietNow(value, new Date('2025-03-08T13:30Z')), false);
  assert.equal(quietNow(value, new Date('2025-03-09T13:30Z')), true);
  assert.equal(quietNow(value, new Date('2025-03-09T14:00Z')), false);
});
