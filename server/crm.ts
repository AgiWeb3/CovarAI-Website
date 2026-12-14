import { Router, type RequestHandler, type Response } from 'express';
import type { Pool } from 'pg';
import { adminPage, escapeHtml } from './admin-html';
import { enqueueLeadEvent } from './crm-outbox';
import {
  isLeadId, leadStatuses, statusLabels, terminalStatuses,
  validateFilters, validateLeadUpdate, type LeadFilters, type LeadStatus, type LeadUpdate,
} from './crm-validation';

import { AdminDataError, listLeads, readLead, exportLeadCsv, salesFilters,
  readSalesReport, leadColumns, type LeadRow } from './admin-data';
const pageSize = 25;

function sendError(res: Response, status: number, message: string): void {
  res.status(status).type('html').send(adminPage('操作未完成',
    `<p role="alert">${escapeHtml(message)}</p><p><a href="/admin/leads">返回线索管理</a></p>`));
}

function adminActor(): string {
  const actor = process.env.ADMIN_USERNAME;
  if (!actor) throw new Error('Lead administration is not configured.');
  return actor;
}

function filterQuery(filters: LeadFilters, page = filters.page): string {
  const params = new URLSearchParams();
  for (const key of ['status', 'q', 'owner', 'source', 'from', 'to', 'due'] as const) {
    if (filters[key]) params.set(key, filters[key]);
  }
  if (page > 1) params.set('page', String(page));
  return params.toString();
}

function filterForm(filters: LeadFilters, action: string): string {
  return `<form method="get" action="${action}" class="filters">
    <label>状态<select name="status"><option value="">全部状态</option>${leadStatuses.map(status =>
      `<option value="${status}" ${filters.status === status ? 'selected' : ''}>${statusLabels[status]}</option>`).join('')}</select></label>
    <label>姓名 / 公司 / 邮箱<input name="q" maxlength="120" value="${escapeHtml(filters.q)}"></label>
    <label>负责人<input name="owner" maxlength="120" value="${escapeHtml(filters.owner)}"></label>
    <label>UTM 来源<input name="source" maxlength="255" value="${escapeHtml(filters.source)}"></label>
    <label>创建日期从（UTC）<input type="date" name="from" value="${escapeHtml(filters.from)}"></label>
    <label>创建日期至（UTC）<input type="date" name="to" value="${escapeHtml(filters.to)}"></label>
    <label>跟进待办<select name="due"><option value="">全部</option>
      <option value="overdue" ${filters.due === 'overdue' ? 'selected' : ''}>已逾期</option>
      <option value="today" ${filters.due === 'today' ? 'selected' : ''}>今天到期</option></select></label>
    <button type="submit">筛选</button><a href="${action}">重置</a></form>`;
}

export async function saveLead(
  db: Pool, id: string, change: LeadUpdate | { status: LeadStatus }, actor: string, syncEnabled = false,
): Promise<'saved' | 'missing' | 'conflict'> {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query<LeadRow>(
      `SELECT ${leadColumns} FROM website_leads WHERE id = $1 FOR UPDATE`, [id],
    );
    const previous = found.rows[0];
    if (!previous) {
      await client.query('ROLLBACK');
      return 'missing';
    }
    if ('revision' in change && change.revision !== previous.revision) {
      await client.query('ROLLBACK');
      return 'conflict';
    }
    const owner = 'owner' in change ? change.owner : previous.owner;
    const nextFollowUp = 'nextFollowUp' in change ? change.nextFollowUp
      : terminalStatuses.includes(change.status) ? null : previous.next_follow_up;
    const note = 'note' in change ? change.note : '';
    await client.query(
      `UPDATE website_leads SET status=$1, owner=$2, next_follow_up=$3,
         updated_at=NOW(), revision=revision+1 WHERE id=$4`,
      [change.status, owner, nextFollowUp, id],
    );
    await client.query(
      `INSERT INTO website_lead_activities
         (lead_id, actor, previous_status, status, owner, next_follow_up, note)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [id, actor, previous.status, change.status, owner, nextFollowUp, note],
    );
    if (syncEnabled) await enqueueLeadEvent(client, id, 'lead.updated');
    await client.query('COMMIT');
    return 'saved';
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export function createCrmRouter(db: Pool, requireSameOrigin: RequestHandler, syncEnabled = false): Router {
  const router = Router();
  router.use((_req, res, next) => {
    res.set({
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
    });
    next();
  });

  router.get('/leads', async (req, res, next) => {
    const parsed = validateFilters(req.query);
    if (parsed.success === false) { sendError(res, 400, parsed.error); return; }
    const filters = parsed.data;
    try {
      const { items, total, lastPage } = await listLeads(db, filters);
      const rows = items.map(lead => `<tr>
        <td><a href="/admin/leads/${lead.id}">#${lead.id} 查看 / 跟进</a></td>
        <td>${escapeHtml(lead.created_at)}</td>
        <td>${escapeHtml(lead.name)}<br>${escapeHtml(lead.company)}<br>${escapeHtml(lead.email)}</td>
        <td>${escapeHtml(lead.request_type)}<br>${escapeHtml(lead.language)}</td>
        <td>${statusLabels[lead.status]}</td><td>${escapeHtml(lead.owner || '未分配')}</td>
        <td>${escapeHtml(lead.next_follow_up || '未安排')}</td>
        <td>${escapeHtml(lead.utm_source || '未标记')} / ${escapeHtml(lead.utm_medium)} /
          ${escapeHtml(lead.utm_campaign)}</td></tr>`).join('');
      const query = filterQuery(filters, 1);
      const previous = filters.page > 1
        ? `<a href="/admin/leads?${escapeHtml(filterQuery(filters, filters.page - 1))}">上一页</a>` : '';
      const following = filters.page < lastPage
        ? `<a href="/admin/leads?${escapeHtml(filterQuery(filters, filters.page + 1))}">下一页</a>` : '';
      res.type('html').send(adminPage('客户线索管理', `${filterForm(filters, '/admin/leads')}
        <p>共 ${total} 条 · 第 ${filters.page} / ${lastPage} 页 · 每页 ${pageSize} 条</p>
        <p><a href="/admin/leads/export.csv?${escapeHtml(query)}">导出当前筛选 CSV</a>
          · 最多 5000 条，超过时需缩小筛选范围。导出包含客户联系信息，请妥善保管。</p>
        <div class="table-wrap"><table><thead><tr><th>线索</th><th>创建时间（UTC）</th><th>客户</th>
          <th>需求 / 语言</th><th>状态</th><th>负责人</th><th>下次跟进</th><th>UTM 来源 / 媒介 / 活动</th>
          </tr></thead><tbody>${rows || '<tr><td colspan="8">暂无符合条件的线索。</td></tr>'}</tbody></table></div>
        <div class="actions">${previous}${following}</div>`));
    } catch (error) {
      if (error instanceof AdminDataError) sendError(res, error.status, error.message);
      else next(error);
    }
  });

  router.get('/leads/export.csv', async (req, res, next) => {
    const parsed = validateFilters(req.query);
    if (parsed.success === false) { sendError(res, 400, parsed.error); return; }
    try {
      const csv = await exportLeadCsv(db, parsed.data);
      res.set('Content-Disposition', 'attachment; filename="covarai-leads.csv"');
      res.type('text/csv').send(csv);
    } catch (error) {
      if (error instanceof AdminDataError) sendError(res, error.status, error.message);
      else next(error);
    }
  });

  router.get('/leads/:id', async (req, res, next) => {
    const { id } = req.params;
    if (!isLeadId(id)) { sendError(res, 400, '线索编号无效。'); return; }
    try {
      const detail = await readLead(db, id);
      if (!detail) { sendError(res, 404, '线索不存在。'); return; }
      const { lead } = detail;
      const activities = detail.activities.map(row => `<article>
        <p>${escapeHtml(row.created_at)} · ${escapeHtml(row.actor)}</p>
        <p>${statusLabels[row.previous_status]} → ${statusLabels[row.status]}
          · 负责人：${escapeHtml(row.owner || '未分配')} · 下次跟进：${escapeHtml(row.next_follow_up || '未安排')}</p>
        <p class="note">${escapeHtml(row.note || '未填写备注')}</p></article>`).join('');
      res.type('html').send(adminPage(`线索 #${id} · ${lead.name}`, `<dl>
        <dt>公司</dt><dd>${escapeHtml(lead.company)}</dd><dt>邮箱</dt><dd>${escapeHtml(lead.email)}</dd>
        <dt>需求 / 语言</dt><dd>${escapeHtml(lead.request_type)} / ${escapeHtml(lead.language)}</dd>
        <dt>页面 / 引荐来源</dt><dd>${escapeHtml(lead.page_path)} / ${escapeHtml(lead.referrer || '未记录')}</dd>
        <dt>UTM</dt><dd>${escapeHtml(lead.utm_source)} / ${escapeHtml(lead.utm_medium)} / ${escapeHtml(lead.utm_campaign)}</dd>
        <dt>创建 / 更新（UTC）</dt><dd>${escapeHtml(lead.created_at)} / ${escapeHtml(lead.updated_at)}</dd>
        </dl><h2>更新跟进</h2><p>填写新的跟进记录会追加到历史中，不会覆盖旧记录。
          成交、流失或关闭前请清空下次跟进日期；日期按 UTC 日历判断到期。</p>
        <form method="post" action="/admin/leads/${id}">
          <input type="hidden" name="revision" value="${lead.revision}">
          <div class="filters"><label>状态<select name="status">${leadStatuses.map(status =>
            `<option value="${status}" ${lead.status === status ? 'selected' : ''}>${statusLabels[status]}</option>`).join('')}</select></label>
          <label>负责人<input name="owner" maxlength="120" value="${escapeHtml(lead.owner)}"></label>
          <label>下次跟进日期<input type="date" name="next_follow_up" value="${escapeHtml(lead.next_follow_up)}"></label></div>
          <label>本次跟进记录<textarea name="note" maxlength="2000"></textarea></label>
          <p><button type="submit">保存跟进</button> <a href="/admin/leads">返回列表</a></p>
        </form><h2>CRM 同步</h2><p><a href="/admin/crm?lead=${id}">查看此线索同步状态</a></p>
        ${syncEnabled ? `<form method="post" action="/admin/leads/${id}/crm-sync">
          <label><span><input type="checkbox" name="confirm" value="yes" required>
            确认将此线索的联系方式、需求、来源和状态发送给已配置的 CRM 接收端（不包含跟进备注和负责人）。</span></label>
          <button type="submit">同步当前版本</button></form>` : '<p>同步未启用，未向外部 CRM 发送此线索。</p>'}
        <h2>跟进历史（最新 100 条）</h2>${activities || '<p>暂无跟进记录。旧版状态没有历史快照，不补造历史。</p>'}`));
    } catch (error) { next(error); }
  });

  router.post('/leads/:id', requireSameOrigin, async (req, res, next) => {
    const { id } = req.params;
    const parsed = validateLeadUpdate(req.body);
    if (!isLeadId(id)) { sendError(res, 400, '线索编号无效。'); return; }
    if (parsed.success === false) { sendError(res, 400, parsed.error); return; }
    try {
      const result = await saveLead(db, id, parsed.data, adminActor(), syncEnabled);
      if (result === 'missing') { sendError(res, 404, '线索不存在。'); return; }
      if (result === 'conflict') {
        res.status(409).type('html').send(adminPage('线索已被更新',
          `<p role="alert">其他操作已经更新此线索，本次修改未保存。请重新打开详情并核对后再提交。</p>
            <p><a href="/admin/leads/${id}">重新打开线索 #${id}</a></p>`));
        return;
      }
      res.redirect(303, `/admin/leads/${id}`);
    } catch (error) { next(error); }
  });

  router.post('/leads/:id/status', requireSameOrigin, async (req, res, next) => {
    const { id } = req.params;
    const status = leadStatuses.find(status => status === req.body?.status);
    if (!isLeadId(id) || !status) { sendError(res, 400, '线索状态更新无效。'); return; }
    try {
      const result = await saveLead(db, id, { status }, adminActor(), syncEnabled);
      if (result === 'missing') { sendError(res, 404, '线索不存在。'); return; }
      res.redirect(303, '/admin/leads');
    } catch (error) { next(error); }
  });

  router.get('/sales', async (req, res, next) => {
    const parsed = salesFilters(req.query);
    if (parsed.success === false) { sendError(res, 400, parsed.error); return; }
    try {
      const { summary, stages, sources, pages, winRate } = await readSalesReport(db, parsed.data);
      const rate = winRate === null ? '暂无已分类结果' : `${winRate.toFixed(1)}%`;
      const cards = [['线索总数', summary.total], ['已成交', summary.won], ['已流失', summary.lost],
        ['已关闭（未分类）', summary.closed], ['已分类结案成交率', rate],
        ['逾期跟进', summary.overdue], ['今天需跟进', summary.today]]
        .map(([label, value]) => `<div class="card">${escapeHtml(label)}<strong>${escapeHtml(value)}</strong></div>`).join('');
      const distribution = leadStatuses.map(status => `<tr><td>${statusLabels[status]}</td><td>${
        stages.find(row => row.status === status)?.total || 0}</td></tr>`).join('');
      const sourceRows = sources.map(row => `<tr><td>${escapeHtml(row.source || '未标记 UTM')}</td>
        <td>${row.total}</td><td>${row.won}</td><td>${row.lost}</td></tr>`).join('');
      const pageRows = pages.map(row => `<tr><td>${escapeHtml(row.page_path)}</td><td>${row.total}</td></tr>`).join('');
      res.type('html').send(adminPage('销售与获客报表', `${filterForm(parsed.data, '/admin/sales')}
        <p>统计范围按<strong>线索创建日期（UTC）</strong>筛选，默认最近 30 个日历日；
          所有指标及跟进待办均仅包含当前筛选的线索，并非期间发生的成交或收入。</p>
        <p>成交率 = 已成交 ÷（已成交 + 已流失）。旧版“已关闭”不推断为成交。
          以下为当前状态分布，不是历史漏斗，也不以匿名访问事件计算全站转化率。</p>
        <div class="cards">${cards}</div>
        <p><a href="/admin/leads?${escapeHtml(filterQuery(parsed.data, 1))}">查看对应线索</a>
          · <a href="/admin/leads/export.csv?${escapeHtml(filterQuery(parsed.data, 1))}">导出对应线索 CSV</a></p>
        <h2>当前状态分布</h2><div class="table-wrap"><table><tr><th>状态</th><th>线索数</th></tr>${distribution}</table></div>
        <h2>UTM 来源获客</h2><div class="table-wrap"><table><tr><th>来源</th><th>线索数</th><th>成交</th><th>流失</th></tr>
          ${sourceRows || '<tr><td colspan="4">暂无数据。</td></tr>'}</table></div>
        <h2>提交页面</h2><div class="table-wrap"><table><tr><th>页面</th><th>线索数</th></tr>
          ${pageRows || '<tr><td colspan="2">暂无数据。</td></tr>'}</table></div>`));
    } catch (error) { next(error); }
  });

  return router;
}
