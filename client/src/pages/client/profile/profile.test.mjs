import test from 'node:test';
import assert from 'node:assert/strict';
import { editableProfile, profileCompletion, validateProfile } from './ClientProfileValidation.ts';

const full = editableProfile({
  fullName: 'Test Client', companyName: 'Example', description: 'Design studio', industry: 'Design',
  companySize: '2–10', website: 'https://example.org', phone: '+1 (202) 555-0100',
  location: 'Seattle', country: 'United States', bio: 'I manage design projects.',
});

test('only a nonblank name is required and field limits are enforced', () => {
  assert.ok(validateProfile(editableProfile({ fullName: '  ' })).fullName);
  assert.deepEqual(validateProfile(editableProfile({ fullName: '李' })), {});
  assert.ok(validateProfile({ ...full, bio: 'a'.repeat(601) }).bio);
  assert.ok(validateProfile({ ...full, description: 'a'.repeat(1201) }).description);
});

test('rejects unsupported URL schemes, embedded credentials and malformed phones', () => {
  for (const website of ['javascript:alert(1)', 'https://u:p@example.org', 'example.org', 'https://', 'https://bad url']) {
    assert.ok(validateProfile({ ...full, website }).website);
  }
  for (const phone of ['123', '1-800-letters', '1234567890123456', '++12345678']) {
    assert.ok(validateProfile({ ...full, phone }).phone);
  }
  assert.deepEqual(validateProfile(full), {});
});

test('only editable fields survive normalization', () => {
  assert.deepEqual(editableProfile({ ...full, fullName: ' Test Client ', role: 'Admin', verified: true, ownerId: 'other' }), full);
});

test('completion ranges from zero to 100 and counts valid fields only', () => {
  assert.equal(profileCompletion(editableProfile({})).percentage, 0);
  assert.deepEqual(profileCompletion(full), { percentage: 100, missing: [] });
  assert.deepEqual(profileCompletion({ ...full, website: 'unsafe', country: '  ', industry: 'unknown', companySize: 'invalid' }),
    { percentage: 60, missing: ['country', 'industry', 'companySize', 'website'] });
});
