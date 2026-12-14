import assert from 'node:assert/strict';
import test from 'node:test';
import { languages, pages, parseRoute, routeContent, routePath, languageFromQuery } from '../src/utils/routes';

test('all localized pages round-trip with distinct URLs and content', () => {
  const paths = new Set<string>();
  for (const lang of languages) for (const page of pages) {
    const route = { lang, page };
    const path = routePath(route);
    assert.deepEqual(parseRoute(path), route);
    assert.ok(routeContent(route).title);
    assert.ok(routeContent(route).description);
    paths.add(path);
  }
  assert.equal(paths.size, languages.length * pages.length);
});

test('rejects unknown pages and supports legacy language parameters', () => {
  assert.equal(parseRoute('/en/solutions/unknown/'), null);
  assert.equal(parseRoute('/unknown/security/'), null);
  assert.equal(languageFromQuery('zh-TW'), 'zh-TW');
  assert.equal(languageFromQuery('zh'), 'zh-CN');
  assert.equal(languageFromQuery('en'), 'en');
});
