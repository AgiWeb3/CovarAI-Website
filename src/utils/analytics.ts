import type { AnalyticsDetail, AnalyticsEvent } from './analytics-events';
export type { AnalyticsEvent } from './analytics-events';
export const ANALYTICS_CONSENT_KEY = 'covarai_analytics_consent';

export function analyticsEnabled(): boolean {
  try {
    return localStorage.getItem(ANALYTICS_CONSENT_KEY) === 'yes';
  } catch {
    return false;
  }
}

export function trackEvent(event: AnalyticsEvent, detail?: AnalyticsDetail): void {
  if (!analyticsEnabled()) return;
  void fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, path: window.location.pathname, ...(detail ? { detail } : {}) }),
    keepalive: true,
  }).then((response) => {
    if (!response.ok) console.warn(`Analytics event failed: HTTP ${response.status}`);
  }).catch((error: unknown) => console.warn('Analytics event failed:', error));
}
