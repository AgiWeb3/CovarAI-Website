import 'dotenv/config';
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import express from 'express';
import { pool } from '../../server/db';
import { persistLead } from '../../server/lead-store';
import { saveLead, createCrmRouter } from '../../server/crm';
import { deliverNextCrmEvent, startCrmDelivery } from '../../server/crm-delivery';
import { readCrmSyncConfig } from '../../server/crm-sync-config';
import { createCrmSyncRouter } from '../../server/crm-sync-admin';
import { requireAdmin, requireSameOrigin } from '../../server/admin-auth';
import type { LeadInput } from '../../server/validation';
import { createAdminApi } from '../../server/admin-api';
import { isCrmEventList } from '../../src/shared/admin-contracts';

test('signed CRM outbox survives duplicates, failures, retries and worker restart without forwarding disabled leads', async () => {
  assert.notEqual(process.env.NODE_ENV, 'production');
  assert.equal(readCrmSyncConfig(process.env).enabled, false, 'Run local integration tests only with the real CRM connector disabled.');
  const ids: string[] = [];
  const servers: Server[] = [];
  const received: { body: string; signature: string | undefined; eventId: string | undefined }[] = [];
  let responseStatus = 503;
  let redirectRequests = 0;
  let hang = false;
  let replaceLease = false;
  let receiverError: unknown;
  const replacementToken = randomUUID();
  const secret = 'synthetic-local-receiver-secret-32-characters';
  const input = (): LeadInput => ({
    submissionId: randomUUID(), name: 'Synthetic CRM synchronization test', company: 'CovarAI test',
    email: 'crm-sync-test@example.invalid', requestType: 'POC', language: 'en', pagePath: '/en/',
    referrer: 'internal-referrer-not-forwarded', utmSource: 'crm-sync-integration',
    utmMedium: 'local', utmCampaign: null, consent: true, website: '',
  });
  const listen = async (server: Server): Promise<string> => {
    servers.push(server);
    await new Promise<void>((resolve, reject) => { server.listen(0, '127.0.0.1', resolve); server.once('error', reject); });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    return `http://127.0.0.1:${address.port}`;
  };
  try {
    assert.equal((await pool.query('SELECT count(*)::int AS total FROM website_crm_events')).rows[0].total, 0,
      'Do not drain an existing customer CRM queue in tests.');
    const receiver = createServer((req, res) => {
      if (req.url === '/redirected') { redirectRequests++; res.end(); return; }
      let body = '';
      req.setEncoding('utf8');
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        void (async () => {
          received.push({ body, signature: req.headers['x-covarai-signature']?.toString(),
            eventId: req.headers['x-covarai-event-id']?.toString() });
          if (hang) return;
          if (responseStatus === 0) { res.destroy(); return; }
          if (replaceLease) await pool.query('UPDATE website_crm_events SET lease_token=$1 WHERE id=$2',
            [replacementToken, req.headers['x-covarai-event-id']]);
          res.statusCode = responseStatus;
          if (responseStatus === 302) res.setHeader('Location', '/redirected');
          res.end();
        })().catch(error => { receiverError = error; res.statusCode = 500; res.end(); });
      });
    });
    const url = await listen(receiver);
    const config = readCrmSyncConfig({ CRM_SYNC_ENABLED: 'true', CRM_WEBHOOK_URL: `${url}/hook`,
      CRM_WEBHOOK_SECRET: secret, NODE_ENV: 'development' });
    const disabledInput = input();
    const disabled = await persistLead(pool, disabledInput, false);
    ids.push(disabled.id);
    assert.equal((await persistLead(pool, disabledInput, true)).duplicate, true);
    assert.equal((await pool.query('SELECT count(*)::int AS total FROM website_crm_events')).rows[0].total, 0);
    assert.equal(await deliverNextCrmEvent(pool, { enabled: false }), false);
    assert.equal(received.length, 0);
    const sharedInput = input();
    const first = await persistLead(pool, sharedInput, true);
    ids.push(first.id);
    const duplicate = await persistLead(pool, sharedInput, true);
    assert.equal(duplicate.id, first.id);
    assert.equal(duplicate.duplicate, true);
    assert.equal((await pool.query('SELECT count(*)::int AS total FROM website_crm_events WHERE lead_id=$1', [first.id])).rows[0].total, 1);
    assert.equal(await saveLead(pool, first.id, {
      status: 'qualified', owner: 'Private owner must not be forwarded', nextFollowUp: null,
      note: 'Private note must not be forwarded', revision: 0,
    }, 'integration-test', true), 'saved');
    assert.equal(await deliverNextCrmEvent(pool, config), true);
    let events = await pool.query<{ id: string; revision: number; status: string; attempts: number; cycle_attempts: number; last_error: string | null }>(
      'SELECT id, revision, status, attempts, cycle_attempts, last_error FROM website_crm_events WHERE lead_id=$1 ORDER BY revision', [first.id]);
    assert.equal(events.rows[0].status, 'pending');
    assert.equal(events.rows[0].last_error, 'HTTP 503');
    assert.equal(await deliverNextCrmEvent(pool, config), false, 'Do not send a later revision before the earlier one succeeds.');
    assert.equal(received[0].signature, `sha256=${createHmac('sha256', secret).update(received[0].body).digest('hex')}`);
    assert.equal(JSON.parse(received[0].body).eventId, received[0].eventId);
    assert.ok(!received[0].body.includes('Private') && !received[0].body.includes('internal-referrer') && !received[0].body.includes(secret));
    responseStatus = 204;
    await pool.query("UPDATE website_crm_events SET available_at=NOW() WHERE id=$1", [events.rows[0].id]);
    assert.equal(await deliverNextCrmEvent(pool, config), true);
    assert.equal(received[1].body, received[0].body);
    assert.equal(received[1].eventId, received[0].eventId);
    assert.equal(await deliverNextCrmEvent(pool, config), true);
    assert.equal(JSON.parse(received[2].body).lead.revision, 1);
    assert.ok(!received[2].body.includes('Private'));
    events = await pool.query('SELECT id, revision, status, attempts, cycle_attempts, last_error FROM website_crm_events WHERE lead_id=$1 ORDER BY revision', [first.id]);
    assert.deepEqual(events.rows.map(row => row.status), ['delivered', 'delivered']);

    const app = express();
    app.use(express.json({ limit: '16kb' }));
    app.use(express.urlencoded({ extended: false }));
    app.use('/admin', requireAdmin, createCrmRouter(pool, requireSameOrigin, true), createCrmSyncRouter(pool, requireSameOrigin, config));
    app.use('/api/admin', createAdminApi(pool, true));
    const adminUrl = await listen(createServer(app));
    assert.ok(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
    const authorization = `Basic ${Buffer.from(`${process.env.ADMIN_USERNAME}:${process.env.ADMIN_PASSWORD}`).toString('base64')}`;
    const post = (pathname: string, data: Record<string, string> = {}, origin = adminUrl) =>
      fetch(adminUrl + pathname, { method: 'POST', redirect: 'manual',
        headers: { authorization, origin }, body: new URLSearchParams(data) });
    assert.equal((await fetch(adminUrl + '/admin/crm')).status, 401);
    assert.equal((await post(`/admin/leads/${disabled.id}/crm-sync`)).status, 400);
    assert.equal((await post(`/admin/leads/${disabled.id}/crm-sync`, { confirm: 'yes' }, 'http://example.invalid')).status, 403);
    assert.equal((await post(`/admin/leads/${disabled.id}/crm-sync`, { confirm: 'yes' })).status, 303);
    assert.equal((await post(`/admin/leads/${disabled.id}/crm-sync`, { confirm: 'yes' })).status, 303);
    const manual = (await pool.query<{ id: string }>('SELECT id FROM website_crm_events WHERE lead_id=$1', [disabled.id])).rows;
    assert.equal(manual.length, 1);
    responseStatus = 302;
    await deliverNextCrmEvent(pool, config);
    assert.equal(redirectRequests, 0);
    assert.equal((await pool.query('SELECT status FROM website_crm_events WHERE id=$1', [manual[0].id])).rows[0].status, 'failed');
    assert.equal((await post(`/admin/crm/${manual[0].id}/retry`)).status, 303);
    responseStatus = 503;
    for (let attempt = 0; attempt < 5; attempt++) {
      await pool.query('UPDATE website_crm_events SET available_at=NOW() WHERE id=$1', [manual[0].id]);
      await deliverNextCrmEvent(pool, config);
    }
    const exhausted = (await pool.query('SELECT status, attempts, cycle_attempts FROM website_crm_events WHERE id=$1', [manual[0].id])).rows[0];
    assert.deepEqual(exhausted, { status: 'failed', attempts: 6, cycle_attempts: 5 });
    assert.equal((await post(`/admin/crm/${manual[0].id}/retry`)).status, 303);
    await pool.query("UPDATE website_crm_events SET status='sending',lease_until=NOW()-INTERVAL '1 second',lease_token=$2 WHERE id=$1",
      [manual[0].id, randomUUID()]);
    responseStatus = 200;
    await deliverNextCrmEvent(pool, config);
    assert.equal((await pool.query('SELECT status FROM website_crm_events WHERE id=$1', [manual[0].id])).rows[0].status, 'delivered');
    assert.equal((await post(`/admin/crm/${manual[0].id}/retry`)).status, 409);
    const page = await fetch(adminUrl + '/admin/crm', { headers: { authorization } });
    assert.equal(page.status, 200);
    assert.ok((await page.text()).includes('已送达'));

    const timeoutLead = await persistLead(pool, input(), true);
    ids.push(timeoutLead.id);
    hang = true;
    const started = Date.now();
    await deliverNextCrmEvent(pool, config);
    assert.ok(Date.now() - started < 15000, 'A stalled receiver must not hold the worker indefinitely.');
    assert.equal((await pool.query('SELECT last_error FROM website_crm_events WHERE lead_id=$1', [timeoutLead.id])).rows[0].last_error, 'Request timeout');
    hang = false;
    const concurrent = await persistLead(pool, input(), true);
    ids.push(concurrent.id);
    const before = received.length;
    const claims = await Promise.all([deliverNextCrmEvent(pool, config), deliverNextCrmEvent(pool, config)]);
    assert.deepEqual(claims.sort(), [false, true]);
    assert.equal(received.length, before + 1);

    const fenced = await persistLead(pool, input(), true);
    ids.push(fenced.id);
    replaceLease = true;
    await deliverNextCrmEvent(pool, config);
    const fencedEvent = (await pool.query<{ id: string; status: string; lease_token: string }>(
      'SELECT id, status, lease_token FROM website_crm_events WHERE lead_id=$1', [fenced.id])).rows[0];
    assert.equal(fencedEvent.status, 'sending', 'A stale worker must not acknowledge another lease.');
    assert.equal(fencedEvent.lease_token, replacementToken);
    replaceLease = false;
    await pool.query(`UPDATE website_crm_events SET lease_until=NOW()-INTERVAL '1 second',
      attempts=5,cycle_attempts=5 WHERE id=$1`, [fencedEvent.id]);
    const beforeExpiry = received.length;
    assert.equal(await deliverNextCrmEvent(pool, config), false);
    assert.equal(received.length, beforeExpiry);
    assert.equal((await pool.query('SELECT status FROM website_crm_events WHERE id=$1', [fencedEvent.id])).rows[0].status, 'failed');
    assert.equal(receiverError, undefined);
    const disconnected = await persistLead(pool, input(), true);
    ids.push(disconnected.id);
    responseStatus = 0;
    await deliverNextCrmEvent(pool, config);
    assert.match((await pool.query('SELECT last_error FROM website_crm_events WHERE lead_id=$1', [disconnected.id])).rows[0].last_error, /^Network error/);
    responseStatus = 200;
    const automatic = await persistLead(pool, input(), true);
    ids.push(automatic.id);
    const stopWorker = startCrmDelivery(pool, config);
    try {
      let state = '';
      const deadline = Date.now() + 5000;
      do {
        state = (await pool.query('SELECT status FROM website_crm_events WHERE lead_id=$1', [automatic.id])).rows[0].status;
        if (state === 'delivered') break;
        await delay(20);
      } while (Date.now() < deadline);
      assert.equal(state, 'delivered', 'The enabled worker must deliver without a manual trigger.');
    } finally { await stopWorker(); }
    const jsonPost = (pathname: string, body: object = {}) => fetch(adminUrl + pathname, {
      method: 'POST', headers: { authorization, origin: adminUrl, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    assert.equal((await jsonPost(`/api/admin/leads/${disabled.id}/crm-sync`)).status, 400);
    assert.equal((await jsonPost(`/api/admin/leads/${disabled.id}/crm-sync`, { confirm: true })).status, 200);
    assert.equal((await jsonPost(`/api/admin/leads/${disabled.id}/crm-sync`, { confirm: true })).status, 200);
    assert.equal((await pool.query('SELECT count(*)::int AS total FROM website_crm_events WHERE lead_id=$1', [disabled.id])).rows[0].total, 1);
    const jsonQueue: unknown = await (await fetch(`${adminUrl}/api/admin/crm?lead=${disabled.id}`, { headers: { authorization } })).json();
    assert.ok(isCrmEventList(jsonQueue));
    assert.equal(jsonQueue.enabled, true);
    assert.equal(jsonQueue.items[0].status, 'delivered');
    assert.equal((await jsonPost(`/api/admin/crm/${manual[0].id}/retry`)).status, 409);
    await pool.query("UPDATE website_crm_events SET status='failed' WHERE id=$1", [manual[0].id]);
    assert.equal((await jsonPost(`/api/admin/crm/${manual[0].id}/retry`)).status, 200);
    assert.equal((await pool.query('SELECT status,cycle_attempts FROM website_crm_events WHERE id=$1', [manual[0].id])).rows[0].status, 'pending');
    assert.equal((await jsonPost('/api/admin/crm/invalid/retry')).status, 400);
  } finally {
    for (const server of servers) {
      await new Promise<void>((resolve, reject) => { server.close(error => error ? reject(error) : resolve()); server.closeAllConnections(); });
    }
    if (ids.length) await pool.query('DELETE FROM website_leads WHERE id=ANY($1::bigint[])', [ids]);
    await pool.end();
  }
});
