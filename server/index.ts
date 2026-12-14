import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { pool } from './db';
import { notifyNewLead } from './mailer';
import { validateLead } from './validation';
import { parseRoute } from '../src/utils/routes';
import { requireAdmin, requireSameOrigin } from './admin-auth';
import { adminPage, escapeHtml } from './admin-html';
import { createCrmRouter } from './crm';
import { readCrmSyncConfig } from './crm-sync-config';
import { createCrmSyncRouter } from './crm-sync-admin';
import { startCrmDelivery } from './crm-delivery';
import { persistLead } from './lead-store';
import { createAdminApi } from './admin-api';
import { readAnalytics } from './admin-data';
import { createFrontendRouter } from './frontend';

const app = express();
const port = Number.parseInt(process.env.PORT || '3002', 10);
const trustProxyHops = Number.parseInt(process.env.TRUST_PROXY_HOPS || '0', 10);
const crmSyncConfig = readCrmSyncConfig(process.env);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.');
}
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.');
}
if (
  process.env.NODE_ENV === 'production' &&
  (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 24)
) {
  throw new Error('Production requires ADMIN_USERNAME and an ADMIN_PASSWORD of at least 24 characters.');
}

app.set('trust proxy', trustProxyHops);
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));

const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});
const eventLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});
const adminApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, skipSuccessfulRequests: true,
  standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: '登录或管理请求失败次数过多，请稍后重试。' },
});
app.use('/api/admin', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
}, adminApiLimiter, createAdminApi(pool, crmSyncConfig.enabled));

app.post('/api/events', eventLimiter, async (req, res, next) => {
  const allowedEvents = ['cta_click', 'form_start', 'form_success', 'form_failure', 'whitepaper_view'];
  const { event, path: pagePath } = req.body ?? {};
  if (typeof event !== 'string' || !allowedEvents.includes(event) ||
      typeof pagePath !== 'string' || pagePath.length > 128 || !parseRoute(pagePath)) {
    res.status(400).json({ error: 'Invalid event.' });
    return;
  }
  try {
    await pool.query('INSERT INTO website_events (event_name, page_path) VALUES ($1, $2)', [event, pagePath]);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/healthz', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (error) {
    next(error);
  }
});

app.post('/api/leads', leadLimiter, async (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  const result = validateLead(req.body);
  if (result.success === false) {
    res.status(400).json({ error: result.error });
    return;
  }

  const lead = result.data;
  if (lead.website) {
    res.status(400).json({ error: 'Invalid form submission.' });
    return;
  }

  try {
    const savedLead = await persistLead(pool, lead, crmSyncConfig.enabled);
    if (savedLead.duplicate) {
      res.status(200).json({
        id: savedLead.id,
        createdAt: savedLead.created_at,
        duplicate: true,
      });
      return;
    }

    const notificationStatus = await notifyNewLead({ id: savedLead.id, ...lead });
    if (notificationStatus === 'not_configured') {
      console.warn(`Lead ${savedLead.id} was saved, but SMTP notifications are not configured.`);
    }

    res.status(201).json({
      id: savedLead.id,
      createdAt: savedLead.created_at,
      notificationStatus,
    });
  } catch (error) {
    next(error);
  }
});

app.use('/admin', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
}, adminLimiter, requireAdmin, createCrmRouter(pool, requireSameOrigin, crmSyncConfig.enabled),
createCrmSyncRouter(pool, requireSameOrigin, crmSyncConfig));

app.get('/admin/analytics', async (_req, res, next) => {
  try {
    const report = await readAnalytics(pool);
    const rows = report.items.map((row) => `<tr><td>${escapeHtml(row.event_name)}</td><td>${escapeHtml(row.page_path)}</td><td>${escapeHtml(row.total)}</td></tr>`).join('');
    res.set({ 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'", 'X-Content-Type-Options': 'nosniff' });
    res.type('html').send(adminPage('匿名访问事件：最近 30 天',
      `<p>仅包含同意匿名统计的访问者事件，不代表全站访客数或转化率。</p>
        <div class="table-wrap"><table><tr><th>Event</th><th>Page</th><th>Total</th></tr>
        ${rows || '<tr><td colspan="3">No events yet.</td></tr>'}</table></div>`));
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

const distDirectory = path.resolve(process.cwd(), 'dist');
app.use(createFrontendRouter(distDirectory));

app.use((error: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (req.path.startsWith('/api/admin') && error && typeof error === 'object' && 'type' in error) {
    res.setHeader('Cache-Control', 'no-store');
    if (error.type === 'entity.parse.failed') { res.status(400).json({ error: 'JSON 请求内容无效。' }); return; }
    if (error.type === 'entity.too.large') { res.status(413).json({ error: 'JSON 请求超过 16 KB 限制。' }); return; }
  }
  console.error('Request failed:', error);
  if (res.headersSent) return;
  res.status(500).json({ error: 'The request could not be completed. Please try again later.' });
});

async function start(): Promise<void> {
  await pool.query('SELECT 1');
  const stopDelivery = startCrmDelivery(pool, crmSyncConfig);
  const server = app.listen(port, '127.0.0.1', () => {
    console.info(`CovarAI website server listening on port ${port}.`);
    console.info(`CRM synchronization ${crmSyncConfig.enabled ? 'enabled' : 'disabled'}.`);
  });
  server.on('close', stopDelivery);
}

start().catch((error: unknown) => {
  console.error('Website server failed to start:', error);
  process.exitCode = 1;
});
