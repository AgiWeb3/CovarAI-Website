import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import test from 'node:test';
import express from 'express';
import { requireSameOriginJson } from '../server/admin-auth';

test('production JSON mutations require an explicit matching HTTPS origin', async () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const app = express();
  app.post('/change', requireSameOriginJson, (_req, res) => res.status(204).end());
  const server = await new Promise<Server>(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const url = `http://127.0.0.1:${address.port}/change`;
    for (const origin of [undefined, 'null', `http://127.0.0.1:${address.port}`, 'https://example.invalid']) {
      const response = await fetch(url, { method: 'POST', headers: origin ? { origin } : {} });
      assert.equal(response.status, 403);
      assert.equal(typeof (await response.json()).error, 'string');
    }
    assert.equal((await fetch(url, { method: 'POST', headers: { origin: `https://127.0.0.1:${address.port}` } })).status, 204);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    if (previous === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous;
  }
});
