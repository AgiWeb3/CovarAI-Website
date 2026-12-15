import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import test from 'node:test';

const smtpKeys = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASSWORD',
  'SMTP_FROM', 'LEAD_NOTIFICATION_EMAIL'] as const;
const lead = { id: 'synthetic-tls-test', name: 'Synthetic test', company: 'Example',
  email: 'synthetic@example.invalid', requestType: 'POC', language: 'en' };

test('disabled SMTP remains disabled without opening a connection', async () => {
  const previous = smtpKeys.map(key => process.env[key]);
  try {
    for (const key of smtpKeys) process.env[key] = '';
    const mailer: typeof import('../server/mailer') =
      await import(new URL('../server/mailer.ts?disabled', import.meta.url).href);
    assert.equal(await mailer.notifyNewLead(lead), 'not_configured');
  } finally {
    smtpKeys.forEach((key, index) => {
      if (previous[index] === undefined) delete process.env[key];
      else process.env[key] = previous[index];
    });
  }
});

test('SMTP rejects plaintext servers before sending credentials or customer data', { timeout: 10000 }, async t => {
  const commands: string[] = [];
  const sockets = new Set<import('node:net').Socket>();
  const server = createServer(socket => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    socket.setEncoding('utf8');
    socket.write('220 synthetic SMTP\r\n');
    let pending = '';
    socket.on('data', chunk => {
      pending += chunk;
      let boundary = pending.indexOf('\r\n');
      while (boundary >= 0) {
        const command = pending.slice(0, boundary).split(' ')[0].toUpperCase();
        pending = pending.slice(boundary + 2);
        commands.push(command);
        if (command === 'EHLO') socket.write('250-synthetic SMTP\r\n250 AUTH PLAIN LOGIN\r\n');
        else if (command === 'STARTTLS') socket.write('454 TLS unavailable\r\n');
        else if (command === 'QUIT') socket.end('221 bye\r\n');
        else socket.write('535 authentication rejected\r\n');
        boundary = pending.indexOf('\r\n');
      }
    });
  });
  const previous = smtpKeys.map(key => process.env[key]);
  const logger = t.mock.method(console, 'error', () => {});
  try {
    await new Promise<void>((resolve, reject) => {
      server.listen(0, '127.0.0.1', resolve);
      server.once('error', reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    Object.assign(process.env, { SMTP_HOST: '127.0.0.1', SMTP_PORT: String(address.port), SMTP_SECURE: 'false',
      SMTP_USER: 'synthetic-user', SMTP_PASSWORD: 'synthetic-password',
      SMTP_FROM: 'sender@example.invalid', LEAD_NOTIFICATION_EMAIL: 'receiver@example.invalid' });
    const mailer: typeof import('../server/mailer') =
      await import(new URL('../server/mailer.ts?plaintext', import.meta.url).href);
    assert.equal(await mailer.notifyNewLead(lead), 'failed');
    assert.ok(commands.includes('STARTTLS'));
    assert.ok(!commands.includes('AUTH'), 'Credentials must not be sent without TLS');
    assert.ok(!commands.includes('MAIL') && !commands.includes('DATA'), 'Customer data must not be sent without TLS');
    assert.equal(logger.mock.calls.length, 1, 'TLS rejection must be reported');
  } finally {
    for (const socket of sockets) socket.destroy();
    if (server.listening) await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    smtpKeys.forEach((key, index) => {
      if (previous[index] === undefined) delete process.env[key];
      else process.env[key] = previous[index];
    });
  }
});
