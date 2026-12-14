import assert from 'node:assert/strict';
import test from 'node:test';
import { AdminApi, AdminApiError } from '../src/admin/api';
import { isAdminSession } from '../src/shared/admin-contracts';

test('console transport surfaces authentication, invalid JSON and mismatched contracts instead of fake success', async t => {
  let response = new Response(JSON.stringify({ error: '认证无效' }), { status: 401 });
  t.mock.method(globalThis, 'fetch', async () => response);
  const api = new AdminApi('Basic synthetic-credentials');
  await assert.rejects(api.get('/session', isAdminSession),
    error => error instanceof AdminApiError && error.status === 401 && error.message === '认证无效');
  response = new Response('<html>incorrect proxy</html>');
  await assert.rejects(api.get('/session', isAdminSession), error => error instanceof AdminApiError && error.status === 502);
  response = new Response(JSON.stringify({ username: 'synthetic' }));
  await assert.rejects(api.get('/session', isAdminSession), error => error instanceof AdminApiError && error.status === 502);
  response = new Response(JSON.stringify({ error: 'not a save confirmation' }));
  await assert.rejects(api.mutate('/leads/1', {}), /有效的保存确认/);
  response = new Response('not a CSV', { headers: { 'Content-Type': 'text/html' } });
  await assert.rejects(api.exportCsv(''), /未下载文件/);
});
