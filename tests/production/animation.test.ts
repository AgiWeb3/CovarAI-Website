import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import express from 'express';
import type { Server } from 'node:http';
import path from 'node:path';
import { createFrontendRouter } from '../../server/frontend';
import { createServer } from 'vite';
import { languages, pages, routePath } from '../../src/utils/routes';

test('built localized pages load the animation script and a visibility fallback', async () => {
  for (const lang of languages) {
    for (const page of pages) {
      const html = await readFile(`dist${routePath({ lang, page })}index.html`, 'utf8');
      assert.match(html, /<script src="https:\/\/unpkg\.com\/aos@[^"]+\/dist\/aos\.js"><\/script>/);
      assert.match(html, /<html lang="[^"]+" class="dark scroll-smooth">/);
    }
  }
  const homepage = await readFile('dist/zh-cn/index.html', 'utf8');
  const cssPaths = [...homepage.matchAll(/href="(\/assets\/[^"]+\.css)"/g)].map(match => match[1]);
  const styles = await Promise.all(cssPaths.map(cssPath => readFile(`dist${cssPath}`, 'utf8')));
  const css = styles.join('\n');
  assert.ok(cssPaths.length, 'built homepage must include the application stylesheet');
  assert.match(css, /html:not\(\.aos-ready\)\s*\[data-aos\]\{opacity:1!important;transform:none!important\}/);
});

test('console has an independent self-hosted entry without public-site scripts or SEO routes', async () => {
  const consoleHtml = await readFile('dist/console/index.html', 'utf8');
  const homepage = await readFile('dist/index.html', 'utf8');
  assert.match(consoleHtml, /id="admin-root"/);
  assert.match(consoleHtml, /noindex, nofollow/);
  assert.ok(!consoleHtml.includes('unpkg.com') && !consoleHtml.includes('fonts.googleapis.com'));
  const consoleScript = consoleHtml.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
  const publicScript = homepage.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
  assert.ok(consoleScript && publicScript && consoleScript !== publicScript);
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  assert.ok(!sitemap.includes('/console/'));
});

test('console HTTP entry redirects only the slashless path and deep links serve the isolated app', async () => {
  const app = express();
  app.use(createFrontendRouter(path.resolve('dist')));
  const server = await new Promise<Server>((resolve, reject) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
    listener.once('error', reject);
  });

  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    const redirect = await fetch(`${origin}/console`, { redirect: 'manual' });
    assert.equal(redirect.status, 308);
    assert.equal(redirect.headers.get('location'), '/console/');
    for (const route of ['/console/', '/console/leads', '/console/leads/4', '/console/sales', '/console/analytics', '/console/crm', '/console/index.html']) {
      const response = await fetch(origin + route, { redirect: 'manual' });
      assert.equal(response.status, 200, route);
      assert.equal(response.headers.get('cache-control'), 'no-cache');
      assert.match(response.headers.get('content-security-policy') || '', /connect-src 'self'/);
      assert.match(await response.text(), /id="admin-root"/);
    }
    assert.equal((await fetch(`${origin}/console/not-a-page`)).status, 404);
    assert.match(await (await fetch(`${origin}/en/products/`)).text(), /id="root"/);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

test('Vite isolates console deep links while preserving localized public routes', async () => {
  const vite = await createServer({
    configFile: path.resolve('vite.config.ts'), logLevel: 'silent',
    server: { port: 0, host: '127.0.0.1', hmr: false, watch: null },
  });
  try {
    await vite.listen();
    const address = vite.httpServer?.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    for (const route of ['/console', '/console/', '/console/leads', '/console/leads/4', '/console/sales', '/console/analytics', '/console/crm']) {
      const response = await fetch(origin + route);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /id="admin-root"/);
    }
    assert.equal((await fetch(`${origin}/console/not-a-page`)).status, 404);
    for (const lang of languages) for (const page of pages) {
      const response = await fetch(origin + routePath({ lang, page }));
      assert.equal(response.status, 200);
      assert.match(await response.text(), /id="root"/);
    }
  } finally { await vite.close(); }
});
