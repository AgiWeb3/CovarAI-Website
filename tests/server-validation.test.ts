import assert from 'node:assert/strict';
import test from 'node:test';
import { validateLead } from '../server/validation';

const validLead = {
  submissionId: '4c4a4b16-c137-4ee5-888f-7e3797a27830',
  name: 'Taylor Chen',
  company: 'Example Company',
  email: 'TAYLOR@example.com',
  requestType: 'POC',
  language: 'en',
  pagePath: '/en/security',
  referrer: null,
  utmSource: 'newsletter',
  utmMedium: 'email',
  utmCampaign: 'launch',
  consent: true,
  website: '',
};

test('validates and normalizes a lead submission', () => {
  const result = validateLead(validLead);
  assert.equal(result.success, true);
  if (!result.success) return;
  assert.equal(result.data.email, 'taylor@example.com');
  assert.equal(result.data.consent, true);
});

test('rejects submissions without explicit contact consent', () => {
  const result = validateLead({ ...validLead, consent: false });
  assert.equal(result.success, false);
});

test('rejects invalid email addresses and external page URLs', () => {
  assert.equal(validateLead({ ...validLead, email: 'not-an-email' }).success, false);
  assert.equal(validateLead({ ...validLead, pagePath: 'https://example.com' }).success, false);
});

test('rejects unknown languages and malformed idempotency keys', () => {
  assert.equal(validateLead({ ...validLead, language: 'fr' }).success, false);
  assert.equal(validateLead({ ...validLead, submissionId: 'not-a-uuid' }).success, false);
});
