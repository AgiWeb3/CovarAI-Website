import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import test from 'node:test';
import { integrationExamples, integrationLanguages, type IntegrationLanguage } from '../src/utils/quickstart';

function execute(language: IntegrationLanguage, baseUrl: string) {
  const commands = {
    python: ['python3', ['-c', integrationExamples.python]],
    typescript: [process.execPath, ['--input-type=module', '--eval', integrationExamples.typescript]],
    curl: ['bash', ['-c', integrationExamples.curl]],
  } satisfies Record<IntegrationLanguage, [string, string[]]>;
  const [command, args] = commands[language];
  return new Promise<{ code: number | null; stdout: string; stderr: string }>((resolve, reject) => {
    const child = spawn(command, args, {
      env: { ...process.env, COVARGATE_BASE_URL: baseUrl, COVARGATE_API_TOKEN: 'synthetic-test-token', MODEL_ID: 'model "quoted"\\path\nline' },
      timeout: 10000,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', data => { stdout += data; });
    child.stderr.on('data', data => { stderr += data; });
    child.once('error', reject);
    child.once('close', code => resolve({ code, stdout, stderr }));
  });
}

test('published integration examples execute correct JSON requests and surface errors without following redirects', async () => {
  const requests: { path: string; authorization?: string; contentType?: string; body: string }[] = [];
  const server = createServer((request, response) => {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', chunk => { body += chunk; });
    request.on('end', () => {
      requests.push({ path: request.url || '', authorization: request.headers.authorization, contentType: request.headers['content-type'], body });
      if (request.url?.startsWith('/redirect/')) {
        response.writeHead(307, { Location: '/unexpected-forward' }).end();
      } else if (request.url?.startsWith('/error/')) {
        response.writeHead(401, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Synthetic unauthorized request' }));
      } else {
        response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ result: 'synthetic-fixture-result' }));
      }
    });
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  try {
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const origin = `http://127.0.0.1:${address.port}`;
    await Promise.all(integrationLanguages.map(async language => {
      const success = await execute(language, `${origin}/ok/v1/`);
      assert.equal(success.code, 0, `${language}: ${success.stderr}`);
      assert.match(success.stdout, /synthetic-fixture-result/);
      const failure = await execute(language, `${origin}/error/v1`);
      assert.notEqual(failure.code, 0, `${language}: HTTP errors must not look successful`);
      assert.match(failure.stderr, /401/);
      assert.notEqual((await execute(language, `${origin}/redirect/v1`)).code, 0, `${language}: redirects must fail`);
      assert.notEqual((await execute(language, '')).code, 0, `${language}: missing configuration must fail`);
    }));
    assert.equal(requests.length, 9, 'Only three deliberate requests per language may reach the fixture');
    assert.ok(requests.every(request => ['/ok/v1/chat/completions', '/error/v1/chat/completions', '/redirect/v1/chat/completions'].includes(request.path)));
    for (const request of requests) {
      assert.equal(request.authorization, 'Bearer synthetic-test-token');
      assert.equal(request.contentType, 'application/json');
      const payload = JSON.parse(request.body);
      assert.equal(payload.model, 'model "quoted"\\path\nline');
      assert.equal(payload.messages.length, 1);
      assert.equal(payload.messages[0].role, 'user');
      assert.match(payload.messages[0].content, /synthetic note/);
    }
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
