import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLeadWhere, csvCell, isLeadId, validateFilters, validateLeadUpdate } from '../server/crm-validation';

test('rejects invalid, repeated and impossible CRM filters', () => {
  for (const input of [
    { status: 'unknown' }, { q: ['one', 'two'] }, { from: '2026-02-30' },
    { from: '2026-12-02', to: '2026-12-01' }, { page: '0' }, { page: '1.5' }, { due: 'all' },
  ]) assert.equal(validateFilters(input).success, false);
});

test('parameterizes search text, escapes LIKE wildcards and uses inclusive UTC dates', () => {
  const parsed = validateFilters({ q: "O'Reilly_%!", source: "' OR 1=1 --",
    from: '2026-12-01', to: '2026-12-14', due: 'overdue' });
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  const where = buildLeadWhere(parsed.data);
  assert.deepEqual(where.values, ["' OR 1=1 --", "%O'Reilly!_!%!!%", '2026-12-01', '2026-12-14']);
  assert.ok(!where.sql.includes("O'Reilly") && !where.sql.includes('OR 1=1'));
  assert.match(where.sql, /created_at < \(\(\$4::date \+ 1\)::timestamp AT TIME ZONE 'UTC'\)/);
  assert.match(where.sql, /status NOT IN \('won', 'lost', 'closed'\)/);
});

test('requires a revision and a cleared follow-up when closing a lead', () => {
  const update = { status: 'qualified', owner: ' Sales ', next_follow_up: '2026-12-20',
    note: ' New note ', revision: '2' };
  const parsed = validateLeadUpdate(update);
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.owner, 'Sales');
  assert.equal(parsed.data.note, 'New note');
  assert.equal(validateLeadUpdate({ ...update, revision: undefined }).success, false);
  assert.equal(validateLeadUpdate({ ...update, status: 'won' }).success, false);
  assert.equal(validateLeadUpdate({ ...update, status: 'lost', next_follow_up: '' }).success, true);
  assert.equal(validateLeadUpdate({ ...update, status: 'closed', next_follow_up: '' }).success, true);
  assert.equal(validateLeadUpdate({ ...update, note: 'x'.repeat(2001) }).success, false);
  assert.equal(validateLeadUpdate({ ...update, next_follow_up: '2026-02-30' }).success, false);
  assert.equal(validateLeadUpdate({ ...update, revision: 2 }).success, true);
  for (const revision of [-1, 1.5, Infinity, 2147483647]) {
    assert.equal(validateLeadUpdate({ ...update, revision }).success, false);
  }
});

test('rejects lead IDs outside the PostgreSQL bigint range', () => {
  assert.equal(isLeadId('9223372036854775807'), true);
  assert.equal(isLeadId('9223372036854775808'), false);
  assert.equal(isLeadId('0'), false);
  assert.equal(isLeadId('1 OR 1=1'), false);
});

test('quotes CSV delimiters and prevents spreadsheet formula execution', () => {
  assert.equal(csvCell('Company "A", Ltd\nSecond line'), '"Company ""A"", Ltd\nSecond line"');
  for (const value of ['=1+1', '+SUM(1,2)', '-1+1', '@SUM(A1)', ' \t=HYPERLINK("url")', '\tplain']) {
    assert.equal(csvCell(value), `"\'${value.replace(/"/g, '""')}"`);
  }
  assert.equal(csvCell('normal@example.invalid'), '"normal@example.invalid"');
});
