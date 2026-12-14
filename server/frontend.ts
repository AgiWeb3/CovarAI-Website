import express, { Router } from 'express';
import type { ServerResponse } from 'node:http';
import path from 'node:path';

function consoleHeaders(res: ServerResponse): void {
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
}

export function createFrontendRouter(directory: string): Router {
  const router = Router();
  router.get(/^\/console$/, (_req, res) => res.redirect(308, '/console/'));
  router.get(['/console/', '/console/leads', '/console/leads/:id', '/console/sales', '/console/analytics', '/console/crm'], (_req, res) => {
    consoleHeaders(res);
    res.sendFile(path.join(directory, 'console', 'index.html'));
  });
  router.use(express.static(directory, {
    index: 'index.html', maxAge: '1h',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
      if (filePath === path.join(directory, 'console', 'index.html')) consoleHeaders(res);
    },
  }));
  router.use((_req, res) => res.status(404).send('Not found.'));
  return router;
}
