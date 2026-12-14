export const leadStatuses = ['new', 'contacted', 'qualified', 'won', 'lost', 'closed'] as const;
export type LeadStatus = typeof leadStatuses[number];
export const statusLabels: Record<LeadStatus, string> = {
  new: '新线索', contacted: '已联系', qualified: '已确认商机',
  won: '已成交', lost: '已流失', closed: '已关闭（未分类）',
};
export const terminalStatuses: LeadStatus[] = ['won', 'lost', 'closed'];
export const syncStates = { pending: '等待发送', sending: '发送中', delivered: '已送达', failed: '失败（需手动重试）' };
export type SyncState = keyof typeof syncStates;

export interface LeadFilters {
  status: string; q: string; owner: string; source: string; from: string; to: string; due: string; page: number;
}
export interface LeadRecord {
  id: string; name: string; company: string; email: string; request_type: string;
  language: string; page_path: string; referrer: string | null; status: LeadStatus;
  owner: string; next_follow_up: string | null; utm_source: string | null;
  utm_medium: string | null; utm_campaign: string | null;
  created_at: string; updated_at: string; revision: number;
}
export interface LeadActivity {
  actor: string; previous_status: LeadStatus; status: LeadStatus; owner: string;
  next_follow_up: string | null; note: string; created_at: string;
}
export interface LeadList {
  items: LeadRecord[]; total: number; page: number; pageSize: number; lastPage: number; filters: LeadFilters;
}
export interface LeadDetail { lead: LeadRecord; activities: LeadActivity[]; syncEnabled: boolean }
export interface SalesReport {
  filters: LeadFilters;
  summary: { total: number; won: number; lost: number; closed: number; overdue: number; today: number };
  stages: { status: LeadStatus; total: number }[];
  sources: { source: string | null; total: number; won: number; lost: number }[];
  pages: { page_path: string; total: number }[];
  winRate: number | null;
}
export interface CrmEvent {
  id: string; lead_id: string; revision: number; event_type: string; status: SyncState;
  attempts: number; cycle_attempts: number; last_error: string | null;
  available_at: string; delivered_at: string | null; created_at: string;
}
export interface CrmEventList {
  items: CrmEvent[]; total: number; page: number; pageSize: number; lastPage: number;
  filters: { status: string; lead: string; page: number }; enabled: boolean;
}
export interface AnalyticsReport { items: { event_name: string; page_path: string; total: number }[]; periodDays: number }
export interface AdminSession { username: string; crmEnabled: boolean }

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}
function count(value: unknown): value is number { return typeof value === 'number' && Number.isInteger(value) && value >= 0; }
function nullableText(value: unknown): boolean { return value === null || typeof value === 'string'; }
function status(value: unknown): value is LeadStatus { return leadStatuses.some(item => item === value); }
function filters(value: unknown): value is LeadFilters {
  return record(value) && ['status', 'q', 'owner', 'source', 'from', 'to', 'due'].every(key => typeof value[key] === 'string') &&
    count(value.page) && value.page > 0;
}
function lead(value: unknown): value is LeadRecord {
  return record(value) && ['id', 'name', 'company', 'email', 'request_type', 'language', 'page_path',
    'owner', 'created_at', 'updated_at'].every(key => typeof value[key] === 'string') &&
    ['referrer', 'next_follow_up', 'utm_source', 'utm_medium', 'utm_campaign'].every(key => nullableText(value[key])) &&
    status(value.status) && count(value.revision);
}
function activity(value: unknown): value is LeadActivity {
  return record(value) && ['actor', 'owner', 'note', 'created_at'].every(key => typeof value[key] === 'string') &&
    status(value.status) && status(value.previous_status) && nullableText(value.next_follow_up);
}
function pagination(value: Record<string, unknown>): boolean {
  return count(value.total) && count(value.page) && value.page > 0 &&
    count(value.pageSize) && value.pageSize > 0 && count(value.lastPage) && value.lastPage > 0;
}
export function isAdminSession(value: unknown): value is AdminSession {
  return record(value) && typeof value.username === 'string' && typeof value.crmEnabled === 'boolean';
}
export function isLeadList(value: unknown): value is LeadList {
  return record(value) && pagination(value) && filters(value.filters) && Array.isArray(value.items) && value.items.every(lead);
}
export function isLeadDetail(value: unknown): value is LeadDetail {
  return record(value) && lead(value.lead) && typeof value.syncEnabled === 'boolean' &&
    Array.isArray(value.activities) && value.activities.every(activity);
}
export function isSalesReport(value: unknown): value is SalesReport {
  return record(value) && filters(value.filters) && record(value.summary) &&
    ['total', 'won', 'lost', 'closed', 'overdue', 'today'].every(key => record(value.summary) && count(value.summary[key])) &&
    (value.winRate === null || (typeof value.winRate === 'number' && Number.isFinite(value.winRate) && value.winRate >= 0 && value.winRate <= 100)) &&
    Array.isArray(value.stages) && value.stages.every(row => record(row) && status(row.status) && count(row.total)) &&
    Array.isArray(value.sources) && value.sources.every(row => record(row) && nullableText(row.source) && count(row.total) && count(row.won) && count(row.lost)) &&
    Array.isArray(value.pages) && value.pages.every(row => record(row) && typeof row.page_path === 'string' && count(row.total));
}
export function isCrmEventList(value: unknown): value is CrmEventList {
  return record(value) && pagination(value) && typeof value.enabled === 'boolean' && record(value.filters) &&
    typeof value.filters.status === 'string' && typeof value.filters.lead === 'string' && count(value.filters.page) &&
    Array.isArray(value.items) && value.items.every(row => record(row) &&
      ['id', 'lead_id', 'event_type', 'available_at', 'created_at'].every(key => typeof row[key] === 'string') &&
      typeof row.status === 'string' && Object.hasOwn(syncStates, row.status) &&
      count(row.revision) && count(row.attempts) && count(row.cycle_attempts) &&
      nullableText(row.last_error) && nullableText(row.delivered_at));
}
export function isAnalyticsReport(value: unknown): value is AnalyticsReport {
  return record(value) && count(value.periodDays) && Array.isArray(value.items) &&
    value.items.every(row => record(row) && typeof row.event_name === 'string' && typeof row.page_path === 'string' && count(row.total));
}
export function isMutationResult(value: unknown): value is { ok: true } { return record(value) && value.ok === true; }
