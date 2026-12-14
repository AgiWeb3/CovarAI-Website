export type CrmSyncConfig = { enabled: false } | { enabled: true; url: string; secret: string };

export function readCrmSyncConfig(env: Record<string, string | undefined>): CrmSyncConfig {
  const flag = env.CRM_SYNC_ENABLED || 'false';
  if (flag !== 'true' && flag !== 'false') throw new Error('CRM_SYNC_ENABLED must be true or false.');
  if (flag === 'false') return { enabled: false };
  if (!env.CRM_WEBHOOK_URL || !env.CRM_WEBHOOK_SECRET || env.CRM_WEBHOOK_SECRET.length < 32) {
    throw new Error('Enabled CRM synchronization requires CRM_WEBHOOK_URL and a CRM_WEBHOOK_SECRET of at least 32 characters.');
  }
  let url: URL;
  try { url = new URL(env.CRM_WEBHOOK_URL); } catch {
    throw new Error('CRM_WEBHOOK_URL must be a valid absolute URL.');
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.hash ||
      (url.protocol !== 'https:' && !(url.protocol === 'http:' && local && env.NODE_ENV !== 'production'))) {
    throw new Error('CRM_WEBHOOK_URL requires HTTPS; HTTP is permitted only for local development receivers. URL credentials and fragments are not supported.');
  }
  return { enabled: true, url: url.toString(), secret: env.CRM_WEBHOOK_SECRET };
}
