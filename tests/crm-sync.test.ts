import assert from 'node:assert/strict';
import test from 'node:test';
import { readCrmSyncConfig } from '../server/crm-sync-config';
import { deliveryFailure } from '../server/crm-delivery';

const secret = 'synthetic-local-receiver-secret-32-characters';

test('CRM requires explicit opt-in and complete signing configuration', () => {
  assert.deepEqual(readCrmSyncConfig({ CRM_WEBHOOK_URL: 'https://example.invalid/hook' }), { enabled: false });
  assert.throws(() => readCrmSyncConfig({ CRM_SYNC_ENABLED: 'yes' }), /true or false/);
  assert.throws(() => readCrmSyncConfig({ CRM_SYNC_ENABLED: 'true' }), /requires/);
  assert.throws(() => readCrmSyncConfig({
    CRM_SYNC_ENABLED: 'true', CRM_WEBHOOK_URL: 'https://example.invalid/hook', CRM_WEBHOOK_SECRET: 'short',
  }), /32 characters/);
});

test('CRM permits insecure receivers only on local development loopback', () => {
  const env = { CRM_SYNC_ENABLED: 'true', CRM_WEBHOOK_SECRET: secret };
  assert.equal(readCrmSyncConfig({ ...env, CRM_WEBHOOK_URL: 'http://127.0.0.1:8080/hook' }).enabled, true);
  for (const url of ['http://192.0.2.1/hook', 'ftp://example.invalid/hook',
    'https://user:password@example.invalid/hook', 'https://example.invalid/hook#token']) {
    assert.throws(() => readCrmSyncConfig({ ...env, CRM_WEBHOOK_URL: url }), /HTTPS/);
  }
  assert.throws(() => readCrmSyncConfig({
    ...env, NODE_ENV: 'production', CRM_WEBHOOK_URL: 'http://127.0.0.1/hook',
  }), /HTTPS/);
});

test('CRM retries transient errors but not redirects, rejection or exhausted attempts', () => {
  for (const status of [0, 408, 429, 500, 503]) {
    assert.deepEqual(deliveryFailure(status, 1), { terminal: false, delaySeconds: 60 });
    assert.equal(deliveryFailure(status, 5).terminal, true);
  }
  for (const status of [301, 302, 400, 401, 403, 404, 422]) {
    assert.equal(deliveryFailure(status, 1).terminal, true);
  }
  assert.equal(deliveryFailure(503, 4).delaySeconds, 3600);
});
