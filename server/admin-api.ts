import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Pool } from 'pg';
import { requireAdminJson, requireSameOriginJson } from './admin-auth';
import { AdminDataError, listLeads, readLead, exportLeadCsv, salesFilters, readSalesReport, readAnalytics } from './admin-data';
import { isLeadId, validateFilters, validateLeadUpdate } from './crm-validation';
import { saveLead } from './crm';
import { listCrmEvents, validateSyncFilters } from './crm-sync-data';
import { queueCurrentLead, retryCrmEvent } from './crm-outbox';

export function createAdminApi(db: Pool, syncEnabled: boolean): Router {
  const router = Router();
  router.use((_req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY' });
    next();
  });
  router.use(requireAdminJson);
  router.use((req, res, next) => {
    if (req.method !== 'POST' && req.method !== 'PUT') { next(); return; }
    requireSameOriginJson(req, res, () => {
      if (!req.is('application/json')) { res.status(415).json({ error: '管理 API 需要 application/json 请求。' }); return; }
      next();
    });
  });
  router.get('/session', (_req, res) => res.json({ username: process.env.ADMIN_USERNAME, crmEnabled: syncEnabled }));
  router.get('/leads', async (req, res, next) => {
    const parsed = validateFilters(req.query);
    if (parsed.success === false) { res.status(400).json({ error: parsed.error }); return; }
    try { res.json(await listLeads(db, parsed.data)); } catch (error) { next(error); }
  });
  router.get('/leads/export.csv', async (req, res, next) => {
    const parsed = validateFilters(req.query);
    if (parsed.success === false) { res.status(400).json({ error: parsed.error }); return; }
    try {
      const csv = await exportLeadCsv(db, parsed.data);
      res.set('Content-Disposition', 'attachment; filename="covarai-leads.csv"').type('text/csv').send(csv);
    } catch (error) { next(error); }
  });
  router.get('/leads/:id', async (req, res, next) => {
    if (!isLeadId(req.params.id)) { res.status(400).json({ error: '线索编号无效。' }); return; }
    try {
      const detail = await readLead(db, req.params.id);
      if (!detail) { res.status(404).json({ error: '线索不存在。' }); return; }
      res.json({ ...detail, syncEnabled });
    } catch (error) { next(error); }
  });
  router.put('/leads/:id', async (req, res, next) => {
    if (!isLeadId(req.params.id)) { res.status(400).json({ error: '线索编号无效。' }); return; }
    const parsed = validateLeadUpdate(req.body);
    if (parsed.success === false) { res.status(400).json({ error: parsed.error }); return; }
    try {
      const actor = process.env.ADMIN_USERNAME;
      if (!actor) throw new Error('Lead administration is not configured.');
      const result = await saveLead(db, req.params.id, parsed.data, actor, syncEnabled);
      if (result === 'missing') { res.status(404).json({ error: '线索不存在。' }); return; }
      if (result === 'conflict') {
        res.status(409).json({ error: '此线索已被其他操作更新，本次修改未保存。请保留输入内容，重新加载最新记录后核对再提交。' }); return;
      }
      res.json({ ok: true });
    } catch (error) { next(error); }
  });
  router.get('/sales', async (req, res, next) => {
    const parsed = salesFilters(req.query);
    if (parsed.success === false) { res.status(400).json({ error: parsed.error }); return; }
    try { res.json(await readSalesReport(db, parsed.data)); } catch (error) { next(error); }
  });
  router.get('/analytics', async (_req, res, next) => {
    try { res.json(await readAnalytics(db)); } catch (error) { next(error); }
  });
  router.get('/crm', async (req, res, next) => {
    try { res.json(await listCrmEvents(db, validateSyncFilters(req.query), syncEnabled)); } catch (error) { next(error); }
  });
  router.post('/crm/:id/retry', async (req, res, next) => {
    if (!syncEnabled) { res.status(503).json({ error: 'CRM 同步未启用，不会发送客户数据。' }); return; }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.id)) {
      res.status(400).json({ error: 'CRM 事件编号无效。' }); return;
    }
    try {
      if (!await retryCrmEvent(db, req.params.id)) { res.status(409).json({ error: '事件不存在或已不再是失败状态。' }); return; }
      res.json({ ok: true });
    } catch (error) { next(error); }
  });
  router.post('/leads/:id/crm-sync', async (req, res, next) => {
    if (!syncEnabled) { res.status(503).json({ error: 'CRM 同步未启用，不会发送客户数据。' }); return; }
    if (!isLeadId(req.params.id) || req.body?.confirm !== true) {
      res.status(400).json({ error: '请确认向已配置的 CRM 接收端分享此线索。' }); return;
    }
    try {
      if (!await queueCurrentLead(db, req.params.id)) { res.status(404).json({ error: '线索不存在。' }); return; }
      res.json({ ok: true });
    } catch (error) { next(error); }
  });
  router.use((_req, res) => res.status(404).json({ error: '管理 API 路由不存在。' }));
  router.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (error instanceof AdminDataError) { res.status(error.status).json({ error: error.message }); return; }
    next(error);
  });
  return router;
}
