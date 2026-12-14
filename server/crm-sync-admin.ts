import { Router, type RequestHandler } from 'express';
import type { Pool } from 'pg';
import { adminPage, escapeHtml } from './admin-html';
import { isLeadId } from './crm-validation';
import { queueCurrentLead, retryCrmEvent } from './crm-outbox';
import { AdminDataError } from './admin-data';
import { listCrmEvents, validateSyncFilters } from './crm-sync-data';
import { syncStates as states } from '../src/shared/admin-contracts';
import type { CrmSyncConfig } from './crm-sync-config';

export function createCrmSyncRouter(db: Pool, requireSameOrigin: RequestHandler, config: CrmSyncConfig): Router {
  const router = Router();
  router.get('/crm', async (req, res, next) => {
    try {
      const filters = validateSyncFilters(req.query);
      const { status, lead, page } = filters;
      const { items, total, lastPage } = await listCrmEvents(db, filters, config.enabled);
      const rows = items.map(event => `<tr>
        <td>${escapeHtml(event.id)}<br>${escapeHtml(event.event_type)}</td>
        <td><a href="/admin/leads/${event.lead_id}">#${event.lead_id}</a> · v${event.revision}</td>
        <td>${states[event.status]}<br>${escapeHtml(event.last_error)}</td>
        <td>${event.cycle_attempts} / 5（本轮）<br>${event.attempts}（累计）</td>
        <td>${escapeHtml(event.delivered_at || event.available_at)}</td>
        <td>${config.enabled && event.status === 'failed' ? `<form method="post" action="/admin/crm/${event.id}/retry">
          <button type="submit">重试此事件</button></form>` : '—'}</td></tr>`).join('');
      const link = (number: number) => `/admin/crm?${new URLSearchParams({ status, lead, page: String(number) })}`;
      res.type('html').send(adminPage('CRM 同步状态',
        `<p>${config.enabled ? '同步已启用，目标和签名密钥由服务器环境变量配置。' :
          '同步未启用：不会发送客户数据，也不会为新线索自动创建同步事件。'}</p>
        <p>送达表示接收端返回 HTTP 2xx，并不证明第三方 CRM 已完成入库。同一线索按版本顺序发送；
          失败的较早版本会阻塞后续版本，请先处理失败事件。重复投递由接收端按事件 ID 去重。</p>
        <form method="get" action="/admin/crm" class="filters">
          <label>同步状态<select name="status"><option value="">全部</option>${Object.entries(states).map(([value, label]) =>
            `<option value="${value}" ${status === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
          <label>线索编号<input name="lead" value="${escapeHtml(lead)}" inputmode="numeric"></label>
          <button type="submit">筛选</button><a href="/admin/crm">重置</a></form>
        <p>共 ${total} 条 · 第 ${page} / ${lastPage} 页 · 每页 25 条</p>
        <div class="table-wrap"><table><tr><th>事件</th><th>线索 / 版本</th><th>状态 / 最近错误</th>
          <th>尝试次数</th><th>送达 / 下次尝试（UTC）</th><th>操作</th></tr>
          ${rows || '<tr><td colspan="6">暂无同步记录。</td></tr>'}</table></div>
        <div class="actions">${Number(page) > 1 ? `<a href="${escapeHtml(link(Number(page) - 1))}">上一页</a>` : ''}
          ${Number(page) < lastPage ? `<a href="${escapeHtml(link(Number(page) + 1))}">下一页</a>` : ''}</div>`));
    } catch (error) {
      if (error instanceof AdminDataError) res.status(error.status).type('html').send(adminPage('同步操作未完成', `<p role="alert">${escapeHtml(error.message)}</p>`));
      else next(error);
    }
  });

  router.post('/crm/:id/retry', requireSameOrigin, async (req, res, next) => {
    if (!config.enabled) { res.status(503).send('CRM synchronization is disabled.'); return; }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.id)) {
      res.status(400).send('Invalid CRM event ID.'); return;
    }
    try {
      if (!await retryCrmEvent(db, req.params.id)) { res.status(409).send('Event is missing or is not in a failed state.'); return; }
      res.redirect(303, '/admin/crm');
    } catch (error) { next(error); }
  });

  router.post('/leads/:id/crm-sync', requireSameOrigin, async (req, res, next) => {
    if (!config.enabled) { res.status(503).send('CRM synchronization is disabled.'); return; }
    if (!isLeadId(req.params.id) || req.body?.confirm !== 'yes') {
      res.status(400).send('Confirm sharing this lead with the configured CRM receiver.'); return;
    }
    try {
      const found = await queueCurrentLead(db, req.params.id);
      if (!found) { res.status(404).send('Lead not found.'); return; }
      res.redirect(303, `/admin/crm?lead=${req.params.id}`);
    } catch (error) { next(error); }
  });
  return router;
}
