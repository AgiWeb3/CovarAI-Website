import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

function equalSecret(actual: string, expected: string): boolean {
  const actualBytes = Buffer.from(actual);
  const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}

function authorized(header: string | undefined, username: string, password: string): boolean {
  const encoded = (header || '').match(/^Basic\s+(.+)$/i)?.[1];
  if (!encoded) return false;
  const decoded = Buffer.from(encoded, 'base64').toString('utf8');
  const separator = decoded.indexOf(':');
  return separator >= 0 && equalSecret(decoded.slice(0, separator), username) &&
    equalSecret(decoded.slice(separator + 1), password);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    res.status(503).send('Lead administration is not configured.');
    return;
  }

  if (authorized(req.header('authorization'), username, password)) {
    next();
    return;
  }
  res.setHeader('WWW-Authenticate', 'Basic realm="CovarAI Leads", charset="UTF-8"');
  res.status(401).send('Authentication required.');
}

export function requireAdminJson(req: Request, res: Response, next: NextFunction): void {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) { res.status(503).json({ error: '服务器尚未配置后台管理员。' }); return; }
  if (!authorized(req.header('authorization'), username, password)) {
    res.status(401).json({ error: '用户名或密码无效，请重新登录。' }); return;
  }
  next();
}

function sameOrigin(req: Request): boolean {
  const origin = req.get('origin');
  const requestHost = req.get('host');
  if (!origin || !requestHost) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === requestHost &&
      (process.env.NODE_ENV !== 'production' || parsedOrigin.protocol === 'https:');
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
}

export function requireSameOrigin(req: Request, res: Response, next: NextFunction): void {
  if (!sameOrigin(req)) { res.status(403).send('Same-origin request required.'); return; }
  next();
}

export function requireSameOriginJson(req: Request, res: Response, next: NextFunction): void {
  if (!sameOrigin(req)) {
    res.status(403).json({ error: '请求来源校验失败，请使用同源 HTTPS 网站并检查 API 代理 Host 配置。' }); return;
  }
  next();
}
