import type { Pool } from 'pg';
import { syncStates, type CrmEvent, type CrmEventList } from '../src/shared/admin-contracts';
import { isLeadId } from './crm-validation';
import { AdminDataError } from './admin-data';

export function validateSyncFilters(input: Record<string, unknown>): CrmEventList['filters'] {
  const status = input.status ?? '';
  const lead = input.lead ?? '';
  const page = input.page ?? '1';
  if (typeof status !== 'string' || (status !== '' && !Object.hasOwn(syncStates, status)) ||
      typeof lead !== 'string' || (lead !== '' && !isLeadId(lead)) ||
      typeof page !== 'string' || !/^[1-9]\d{0,5}$/.test(page)) {
    throw new AdminDataError(400, '请检查状态、线索编号和页码。');
  }
  return { status, lead, page: Number(page) };
}

export async function listCrmEvents(db: Pool, filters: CrmEventList['filters'], enabled: boolean): Promise<CrmEventList> {
  const clauses: string[] = [];
  const values: string[] = [];
  if (filters.status) { values.push(filters.status); clauses.push(`status=$${values.length}`); }
  if (filters.lead) { values.push(filters.lead); clauses.push(`lead_id=$${values.length}`); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const count = await db.query<{ total: number }>(`SELECT count(*)::int AS total FROM website_crm_events ${where}`, values);
  const total = count.rows[0].total;
  const lastPage = Math.max(1, Math.ceil(total / 25));
  if (filters.page > lastPage) throw new AdminDataError(400, '请重新筛选同步记录，页码超出范围。');
  type Row = Omit<CrmEvent, 'available_at' | 'delivered_at' | 'created_at'> & {
    available_at: Date; delivered_at: Date | null; created_at: Date;
  };
  const events = await db.query<Row>(`SELECT id,lead_id,revision,event_type,status,attempts,cycle_attempts,last_error,
    available_at,delivered_at,created_at FROM website_crm_events ${where}
    ORDER BY created_at DESC,id DESC LIMIT 25 OFFSET $${values.length + 1}`, [...values, (filters.page - 1) * 25]);
  return { items: events.rows.map(row => ({ ...row, available_at: row.available_at.toISOString(),
    delivered_at: row.delivered_at?.toISOString() ?? null, created_at: row.created_at.toISOString() })),
    total, page: filters.page, pageSize: 25, lastPage, filters, enabled };
}
