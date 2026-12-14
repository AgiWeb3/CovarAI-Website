import { leadStatuses, terminalStatuses, type LeadStatus, type LeadFilters } from '../src/shared/admin-contracts';
export { leadStatuses, statusLabels, terminalStatuses } from '../src/shared/admin-contracts';
export type { LeadStatus, LeadFilters } from '../src/shared/admin-contracts';
type Validation<T> = { success: true; data: T } | { success: false; error: string };

export interface LeadUpdate {
  status: LeadStatus;
  owner: string;
  nextFollowUp: string | null;
  note: string;
  revision: number;
}

export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '2000-01-01' || value > '9999-12-31') return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isLeadId(value: string): boolean {
  return /^[1-9]\d{0,18}$/.test(value) && BigInt(value) <= 9223372036854775807n;
}

export function validateFilters(input: Record<string, unknown>): Validation<LeadFilters> {
  const fields = ['status', 'q', 'owner', 'source', 'from', 'to', 'due', 'page'] as const;
  const values: Record<string, string> = {};
  for (const field of fields) {
    const value = input[field];
    if (value !== undefined && typeof value !== 'string') {
      return { success: false, error: '筛选参数必须是单个文本值。' };
    }
    values[field] = typeof value === 'string' ? value.trim() : '';
  }
  if ((values.status && !leadStatuses.some(status => status === values.status)) ||
      values.q.length > 120 || values.owner.length > 120 || values.source.length > 255 ||
      (values.from && !isDate(values.from)) || (values.to && !isDate(values.to)) ||
      (values.from && values.to && values.from > values.to) ||
      (values.due && values.due !== 'overdue' && values.due !== 'today') ||
      (values.page && (!/^[1-9]\d{0,5}$/.test(values.page)))) {
    return { success: false, error: '筛选参数无效，请检查状态、日期范围或页码。' };
  }
  return { success: true, data: {
    status: values.status, q: values.q, owner: values.owner, source: values.source,
    from: values.from, to: values.to, due: values.due, page: Number(values.page || '1'),
  } };
}

export function validateLeadUpdate(input: unknown): Validation<LeadUpdate> {
  if (!input || typeof input !== 'object') return { success: false, error: '跟进信息无效。' };
  const value = input as Record<string, unknown>;
  const status = leadStatuses.find(status => status === value.status);
  const revision = typeof value.revision === 'number' && Number.isInteger(value.revision) ? String(value.revision) : value.revision;
  if (!status || typeof value.owner !== 'string' || value.owner.trim().length > 120 ||
      typeof value.next_follow_up !== 'string' ||
      (value.next_follow_up && !isDate(value.next_follow_up)) ||
      typeof value.note !== 'string' || value.note.trim().length > 2000 ||
      typeof revision !== 'string' || !/^\d{1,10}$/.test(revision) ||
      Number(revision) > 2147483646) {
    return { success: false, error: '跟进信息无效：负责人最多 120 字，记录最多 2000 字，日期和版本号必须有效。' };
  }
  if (terminalStatuses.includes(status) && value.next_follow_up) {
    return { success: false, error: '成交、流失或关闭线索前，请清空下次跟进日期。' };
  }
  return { success: true, data: {
    status, owner: value.owner.trim(), nextFollowUp: value.next_follow_up || null,
    note: value.note.trim(), revision: Number(revision),
  } };
}

export function buildLeadWhere(filters: LeadFilters): { sql: string; values: string[] } {
  const clauses: string[] = [];
  const values: string[] = [];
  const parameter = (value: string) => { values.push(value); return `$${values.length}`; };
  if (filters.status) clauses.push(`status = ${parameter(filters.status)}`);
  if (filters.owner) clauses.push(`owner = ${parameter(filters.owner)}`);
  if (filters.source) clauses.push(`utm_source = ${parameter(filters.source)}`);
  if (filters.q) {
    const search = parameter(`%${filters.q.replace(/[!%_]/g, '!$&')}%`);
    clauses.push(`(name ILIKE ${search} ESCAPE '!' OR company ILIKE ${search} ESCAPE '!' OR email ILIKE ${search} ESCAPE '!')`);
  }
  if (filters.from) clauses.push(`created_at >= (${parameter(filters.from)}::date::timestamp AT TIME ZONE 'UTC')`);
  if (filters.to) clauses.push(`created_at < ((${parameter(filters.to)}::date + 1)::timestamp AT TIME ZONE 'UTC')`);
  if (filters.due) {
    clauses.push(`status NOT IN ('won', 'lost', 'closed')`);
    clauses.push(`next_follow_up ${filters.due === 'today' ? '=' : '<'} (NOW() AT TIME ZONE 'UTC')::date`);
  }
  return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', values };
}

export function csvCell(value: unknown): string {
  let text = value instanceof Date ? value.toISOString() : String(value ?? '');
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
