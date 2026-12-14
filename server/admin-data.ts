import type { Pool } from 'pg';
import type { LeadRecord, LeadActivity, LeadList, SalesReport, LeadFilters, AnalyticsReport } from '../src/shared/admin-contracts';
import { buildLeadWhere, csvCell, validateFilters } from './crm-validation';

export class AdminDataError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}
export type LeadRow = Omit<LeadRecord, 'created_at' | 'updated_at'> & { created_at: Date; updated_at: Date };
export const leadColumns = `id, name, company, email, request_type, language, page_path, referrer,
  status, owner, next_follow_up::text, utm_source, utm_medium, utm_campaign, created_at, updated_at, revision`;
function serializeLead(row: LeadRow): LeadRecord {
  return { ...row, created_at: row.created_at.toISOString(), updated_at: row.updated_at.toISOString() };
}

export async function listLeads(db: Pool, filters: LeadFilters): Promise<LeadList> {
  const where = buildLeadWhere(filters);
  const count = await db.query<{ total: number }>(`SELECT count(*)::int AS total FROM website_leads ${where.sql}`, where.values);
  const total = count.rows[0].total;
  const lastPage = Math.max(1, Math.ceil(total / 25));
  if (filters.page > lastPage) throw new AdminDataError(400, '页码超出当前筛选结果，请重新筛选。');
  const rows = await db.query<LeadRow>(`SELECT ${leadColumns} FROM website_leads ${where.sql}
    ORDER BY created_at DESC,id DESC LIMIT 25 OFFSET $${where.values.length + 1}`, [...where.values, (filters.page - 1) * 25]);
  return { items: rows.rows.map(serializeLead), total, page: filters.page, pageSize: 25, lastPage, filters };
}

export async function readLead(db: Pool, id: string): Promise<{ lead: LeadRecord; activities: LeadActivity[] } | null> {
  const result = await db.query<LeadRow>(`SELECT ${leadColumns} FROM website_leads WHERE id=$1`, [id]);
  if (!result.rows[0]) return null;
  const history = await db.query<Omit<LeadActivity, 'created_at'> & { created_at: Date }>(
    `SELECT actor,previous_status,status,owner,next_follow_up::text,note,created_at
     FROM website_lead_activities WHERE lead_id=$1 ORDER BY created_at DESC,id DESC LIMIT 100`, [id]);
  return { lead: serializeLead(result.rows[0]),
    activities: history.rows.map(row => ({ ...row, created_at: row.created_at.toISOString() })) };
}

export async function exportLeadCsv(db: Pool, filters: LeadFilters): Promise<string> {
  const where = buildLeadWhere(filters);
  const result = await db.query<LeadRow>(`SELECT ${leadColumns} FROM website_leads ${where.sql}
    ORDER BY created_at DESC,id DESC LIMIT 5001`, where.values);
  if (result.rows.length > 5000) throw new AdminDataError(413, '筛选结果超过 5000 条，请缩小日期范围或其他筛选条件后重新导出。');
  const columns = ['id', 'created_at', 'name', 'company', 'email', 'request_type', 'language', 'status',
    'owner', 'next_follow_up', 'utm_source', 'utm_medium', 'utm_campaign', 'page_path', 'updated_at'] as const;
  return '\uFEFF' + [columns.map(csvCell).join(','),
    ...result.rows.map(row => columns.map(column => csvCell(row[column])).join(','))].join('\r\n') + '\r\n';
}

export function salesFilters(input: Record<string, unknown>) {
  const today = new Date().toISOString().slice(0, 10);
  const start = new Date(`${today}T00:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 29);
  return validateFilters({ ...input, from: input.from || start.toISOString().slice(0, 10), to: input.to || today });
}

export async function readSalesReport(db: Pool, filters: LeadFilters): Promise<SalesReport> {
  const where = buildLeadWhere(filters);
  const client = await db.connect();
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const totals = await client.query<SalesReport['summary']>(`SELECT count(*)::int AS total,
      count(*) FILTER (WHERE status='won')::int AS won,
      count(*) FILTER (WHERE status='lost')::int AS lost,
      count(*) FILTER (WHERE status='closed')::int AS closed,
      count(*) FILTER (WHERE status NOT IN ('won','lost','closed') AND next_follow_up < (NOW() AT TIME ZONE 'UTC')::date)::int AS overdue,
      count(*) FILTER (WHERE status NOT IN ('won','lost','closed') AND next_follow_up = (NOW() AT TIME ZONE 'UTC')::date)::int AS today
      FROM website_leads ${where.sql}`, where.values);
    const stages = await client.query<SalesReport['stages'][number]>(
      `SELECT status,count(*)::int AS total FROM website_leads ${where.sql} GROUP BY status`, where.values);
    const sources = await client.query<SalesReport['sources'][number]>(`SELECT utm_source AS source,count(*)::int AS total,
      count(*) FILTER (WHERE status='won')::int AS won,count(*) FILTER (WHERE status='lost')::int AS lost
      FROM website_leads ${where.sql} GROUP BY utm_source ORDER BY total DESC,utm_source NULLS LAST`, where.values);
    const pages = await client.query<SalesReport['pages'][number]>(
      `SELECT page_path,count(*)::int AS total FROM website_leads ${where.sql} GROUP BY page_path ORDER BY total DESC,page_path`, where.values);
    await client.query('COMMIT');
    const summary = totals.rows[0];
    return { filters, summary, stages: stages.rows, sources: sources.rows, pages: pages.rows,
      winRate: summary.won + summary.lost ? 100 * summary.won / (summary.won + summary.lost) : null };
  } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
}

export async function readAnalytics(db: Pool): Promise<AnalyticsReport> {
  const result = await db.query<AnalyticsReport['items'][number]>(`SELECT event_name,page_path,count(*)::int AS total
    FROM website_events WHERE created_at>=NOW()-INTERVAL '30 days' GROUP BY event_name,page_path ORDER BY event_name,page_path`);
  return { items: result.rows, periodDays: 30 };
}
