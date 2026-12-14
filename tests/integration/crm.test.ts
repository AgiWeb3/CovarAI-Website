import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import test from 'node:test';
import express, { type NextFunction, type Request, type Response } from 'express';
import { pool } from '../../server/db';
import { requireAdmin, requireSameOrigin } from '../../server/admin-auth';
import { createCrmRouter, saveLead } from '../../server/crm';
import { createAdminApi } from '../../server/admin-api';
import { isLeadList, isLeadDetail, isSalesReport, isAnalyticsReport, isCrmEventList } from '../../src/shared/admin-contracts';

test('CRM authenticates, persists audited updates, exports and reports real PostgreSQL rows', async () => {
  assert.notEqual(process.env.NODE_ENV, 'production', 'Never run database integration tests in production.');
  assert.ok(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD, 'Configure local admin credentials before integration tests.');
  const authorization = `Basic ${Buffer.from(`${process.env.ADMIN_USERNAME}:${process.env.ADMIN_PASSWORD}`).toString('base64')}`;
  const marker = `crm-test-${randomUUID()}`;
  const ids: string[] = [];
  let server: Server | undefined;
  try {
    const stages = ['new', 'contacted', 'qualified', 'closed', 'won', 'lost', ...Array<string>(20).fill('new')];
    for (const [index, status] of stages.entries()) {
      const inserted = await pool.query<{ id: string }>(
        `INSERT INTO website_leads
          (submission_id,name,company,email,request_type,language,page_path,consent,consent_version,
           status,owner,utm_source,next_follow_up)
         VALUES ($1,$2,$3,$4,'POC','en','/en/',true,'contact-v1',$5::varchar,$6,$6,
           CASE WHEN $5::varchar='contacted' THEN (NOW() AT TIME ZONE 'UTC')::date-1
                WHEN $5::varchar='qualified' THEN (NOW() AT TIME ZONE 'UTC')::date ELSE NULL END) RETURNING id`,
        [randomUUID(), index === 0 ? '@SUM(1,1)' : `CRM test ${index}`,
          `${marker} <script>alert("test")</script>`, 'crm-test@example.invalid', status, marker],
      );
      ids.push(inserted.rows[0].id);
    }
    const app = express();
    app.use(express.urlencoded({ extended: false, limit: '32kb' }));
    app.use(express.json({ limit: '16kb' }));
    app.use('/admin', requireAdmin, createCrmRouter(pool, requireSameOrigin));
    app.use('/api/admin', createAdminApi(pool, false));
    app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
      console.error('CRM integration request failed:', error);
      res.status(500).send('Request failed.');
    });
    server = await new Promise<Server>((resolve, reject) => {
      const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
      listener.once('error', reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    const get = (pathname: string) => fetch(`${origin}${pathname}`, { headers: { authorization } });
    const post = (pathname: string, data: Record<string, string>, requestOrigin = origin) =>
      fetch(`${origin}${pathname}`, { method: 'POST', redirect: 'manual',
        headers: { authorization, origin: requestOrigin }, body: new URLSearchParams(data) });
    const filter = new URLSearchParams({ source: marker }).toString();
    const putJson = (pathname: string, data: object, requestOrigin: string | undefined = origin) =>
      fetch(`${origin}${pathname}`, { method: 'PUT',
        headers: { authorization, 'Content-Type': 'application/json', ...(requestOrigin ? { origin: requestOrigin } : {}) },
        body: JSON.stringify(data) });

    const unauthenticated = await fetch(`${origin}/api/admin/session`);
    assert.equal(unauthenticated.status, 401);
    assert.equal(unauthenticated.headers.get('www-authenticate'), null, 'JSON login must not trigger a native browser prompt.');
    assert.equal(typeof (await unauthenticated.json()).error, 'string');
    assert.equal((await fetch(`${origin}/api/admin/leads/export.csv`)).status, 401);
    const sessionResponse = await get('/api/admin/session');
    assert.equal(sessionResponse.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await sessionResponse.json(), { username: process.env.ADMIN_USERNAME, crmEnabled: false });
    const jsonList: unknown = await (await get(`/api/admin/leads?${filter}`)).json();
    assert.ok(isLeadList(jsonList));
    assert.equal(jsonList.total, 26);
    assert.equal(jsonList.items.length, 25);
    assert.equal(jsonList.lastPage, 2);
    assert.equal((await get(`/api/admin/leads?${filter}&page=3`)).status, 400);
    assert.equal((await get('/api/admin/leads?q=x&q=y')).status, 400);
    assert.equal((await get('/api/admin/leads/9223372036854775808')).status, 400);
    assert.equal((await get('/api/admin/leads/9223372036854775807')).status, 404);
    assert.equal((await get('/api/admin/unknown')).status, 404);
    assert.ok(isAnalyticsReport(await (await get('/api/admin/analytics')).json()));
    assert.ok(isCrmEventList(await (await get(`/api/admin/crm?lead=${ids[0]}`)).json()));
    assert.equal((await get('/api/admin/crm?status=unknown')).status, 400);

    assert.equal((await fetch(`${origin}/admin/leads`)).status, 401);
    assert.equal((await fetch(`${origin}/admin/leads/export.csv`)).status, 401);
    assert.equal((await fetch(`${origin}/admin/sales`)).status, 401);
    const list = await get(`/admin/leads?${filter}`);
    assert.equal(list.status, 200);
    assert.equal(list.headers.get('cache-control'), 'no-store');
    assert.equal(list.headers.get('referrer-policy'), 'same-origin');
    const listHtml = await list.text();
    assert.match(listHtml, /共 26 条/);
    assert.equal((listHtml.match(/href="\/admin\/leads\/\d+"/g) || []).length, 25);
    assert.ok(!listHtml.includes('<script>alert("test")</script>'));
    const second = await (await get(`/admin/leads?${filter}&page=2`)).text();
    assert.equal((second.match(/href="\/admin\/leads\/\d+"/g) || []).length, 1);
    assert.equal((await get(`/admin/leads?${filter}&page=3`)).status, 400);
    assert.equal((await get('/admin/leads?q=x&q=y')).status, 400);
    assert.match(await (await get(`/admin/leads?${filter}&q=%25`)).text(), /共 0 条/);
    const report = await (await get(`/admin/sales?${filter}`)).text();
    assert.match(report, /<strong>50\.0%<\/strong>/);
    assert.match(report, /已关闭（未分类）<strong>1<\/strong>/);
    assert.match(report, /逾期跟进<strong>1<\/strong>/);
    assert.match(report, /今天需跟进<strong>1<\/strong>/);
    const due = await (await get(`/admin/leads?${filter}&due=overdue`)).text();
    assert.match(due, /共 1 条/);
    const csvResponse = await get(`/admin/leads/export.csv?${filter}`);
    assert.match(csvResponse.headers.get('content-type') || '', /text\/csv/);
    const csv = await csvResponse.text();
    assert.ok(csv.includes(`"'@SUM(1,1)"`));
    assert.equal(csv.trimEnd().split('\r\n').length, 27);

    const id = ids[0];
    assert.equal((await get('/admin/leads/9223372036854775808')).status, 400);
    assert.equal((await get('/admin/leads/9223372036854775807')).status, 404);
    const change = { status: 'qualified', owner: marker, next_follow_up: '2027-01-01',
      note: '首次跟进 <script>alert("note")</script>', revision: '0' };
    assert.equal((await post(`/admin/leads/${id}`, change, 'http://example.invalid')).status, 403);
    assert.equal((await fetch(`${origin}/admin/leads/${id}`, {
      method: 'POST', headers: { authorization }, body: new URLSearchParams(change),
    })).status, 403);
    assert.equal((await post(`/admin/leads/${id}`, { ...change, next_follow_up: '2026-02-30' })).status, 400);
    assert.equal((await post(`/admin/leads/${id}`, change)).status, 303);
    assert.equal((await post(`/admin/leads/${id}`, change)).status, 409);
    const detail = await (await get(`/admin/leads/${id}`)).text();
    assert.ok(detail.includes('&lt;script&gt;alert(&quot;note&quot;)&lt;/script&gt;'));
    assert.ok(!detail.includes('<script>'));
    const longNote = '跟'.repeat(2000);
    assert.equal((await post(`/admin/leads/${id}`, { ...change, note: longNote, revision: '1' })).status, 303);
    assert.equal((await post(`/admin/leads/${id}`, { ...change, status: 'won', revision: '2' })).status, 400);
    assert.equal((await post(`/admin/leads/${id}`,
      { ...change, status: 'won', next_follow_up: '', note: '已成交', revision: '2' })).status, 303);
    const stored = await pool.query<{ status: string; revision: number; next_follow_up: null }>(
      'SELECT status, revision, next_follow_up FROM website_leads WHERE id=$1', [id]);
    assert.deepEqual(stored.rows[0], { status: 'won', revision: 3, next_follow_up: null });
    const activities = await pool.query<{ note: string; previous_status: string; status: string }>(
      'SELECT note, previous_status, status FROM website_lead_activities WHERE lead_id=$1 ORDER BY id', [id]);
    assert.equal(activities.rows.length, 3);
    assert.equal(activities.rows[1].note, longNote);
    assert.equal(activities.rows[0].previous_status, 'new');
    assert.equal(activities.rows[2].status, 'won');
    await assert.rejects(saveLead(pool, id, {
      status: 'qualified', owner: marker, nextFollowUp: null, note: 'x'.repeat(2001), revision: 3,
    }, 'integration-test'), /check constraint/);
    assert.deepEqual((await pool.query('SELECT status, revision FROM website_leads WHERE id=$1', [id])).rows[0],
      { status: 'won', revision: 3 });
    assert.equal((await pool.query('SELECT count(*)::int AS total FROM website_lead_activities WHERE lead_id=$1', [id])).rows[0].total, 3);
    assert.equal((await post(`/admin/leads/${ids[2]}/status`, { status: 'closed' })).status, 303);
    const legacy = await pool.query('SELECT status, owner, next_follow_up FROM website_leads WHERE id=$1', [ids[2]]);
    assert.deepEqual(legacy.rows[0], { status: 'closed', owner: marker, next_follow_up: null });
    const revisedReport = await (await get(`/admin/sales?${filter}`)).text();
    assert.match(revisedReport, /<strong>66\.7%<\/strong>/);
    const emptyReport = await (await get(`/admin/sales?source=${marker}-empty`)).text();
    assert.match(emptyReport, /已分类结案成交率<strong>暂无已分类结果<\/strong>/);
    const jsonReport: unknown = await (await get(`/api/admin/sales?${filter}`)).json();
    assert.ok(isSalesReport(jsonReport));
    assert.equal(jsonReport.summary.total, 26);
    assert.equal(jsonReport.summary.won, 2);
    assert.equal(jsonReport.summary.lost, 1);
    assert.equal(jsonReport.winRate?.toFixed(1), '66.7');
    const jsonExport = await get(`/api/admin/leads/export.csv?${filter}`);
    assert.equal(jsonExport.status, 200);
    assert.equal(jsonExport.headers.get('content-disposition'), 'attachment; filename="covarai-leads.csv"');
    assert.equal(await jsonExport.text(), await (await get(`/admin/leads/export.csv?${filter}`)).text());
    const jsonChange = { status: 'won', owner: marker, next_follow_up: '', note: 'JSON API 审计记录', revision: 3 };
    assert.equal((await putJson(`/api/admin/leads/${id}`, jsonChange, 'null')).status, 403);
    assert.equal((await putJson(`/api/admin/leads/${id}`, jsonChange, 'https://example.invalid')).status, 403);
    assert.equal((await putJson(`/api/admin/leads/${id}`, { ...jsonChange, revision: 3.5 })).status, 400);
    assert.equal((await putJson(`/api/admin/leads/${id}`, jsonChange)).status, 200);
    const conflict = await putJson(`/api/admin/leads/${id}`, jsonChange);
    assert.equal(conflict.status, 409);
    assert.equal(typeof (await conflict.json()).error, 'string');
    const jsonDetail: unknown = await (await get(`/api/admin/leads/${id}`)).json();
    assert.ok(isLeadDetail(jsonDetail));
    assert.equal(jsonDetail.lead.revision, 4);
    assert.equal(jsonDetail.activities[0].note, jsonChange.note);
    assert.equal(jsonDetail.activities[0].actor, process.env.ADMIN_USERNAME);
    assert.equal(jsonDetail.syncEnabled, false);
    const disabled = await fetch(`${origin}/api/admin/leads/${id}/crm-sync`, { method: 'POST',
      headers: { authorization, origin, 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: true }) });
    assert.equal(disabled.status, 503);
    assert.equal((await pool.query('SELECT count(*)::int AS total FROM website_crm_events WHERE lead_id=$1', [id])).rows[0].total, 0);
    assert.match(await (await get(`/admin/leads/${id}`)).text(), /JSON API 审计记录/);
    const cap = await pool.query<{ id: string }>(
      `INSERT INTO website_leads (submission_id,name,company,email,request_type,language,page_path,
        consent,consent_version,utm_source)
       SELECT submission_id, 'CRM export boundary', 'Synthetic test', 'crm-test@example.invalid',
         'POC','en','/en/',true,'contact-v1',$2
       FROM unnest($1::uuid[]) AS fixture(submission_id) RETURNING id`,
      [Array.from({ length: 5001 }, () => randomUUID()), `${marker}-cap`],
    );
    ids.push(...cap.rows.map(row => row.id));
    assert.equal((await get(`/admin/leads/export.csv?source=${marker}-cap`)).status, 413);
    assert.equal((await get(`/api/admin/leads/export.csv?source=${marker}-cap`)).status, 413);
    const excess = cap.rows.at(-1);
    assert.ok(excess);
    await pool.query('DELETE FROM website_leads WHERE id=$1', [excess.id]);
    const boundaryResponse = await get(`/admin/leads/export.csv?source=${marker}-cap`);
    assert.equal(boundaryResponse.status, 200);
    assert.equal((await boundaryResponse.text()).trimEnd().split('\r\n').length, 5001);
    const jsonBoundary = await get(`/api/admin/leads/export.csv?source=${marker}-cap`);
    assert.equal(jsonBoundary.status, 200);
    assert.equal((await jsonBoundary.text()).trimEnd().split('\r\n').length, 5001);
  } finally {
    const listener = server;
    if (listener) await new Promise<void>((resolve, reject) => listener.close(error => error ? reject(error) : resolve()));
    if (ids.length) await pool.query('DELETE FROM website_leads WHERE id=ANY($1::bigint[])', [ids]);
    await pool.end();
  }
});
