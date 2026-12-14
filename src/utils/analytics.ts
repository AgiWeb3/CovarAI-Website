export type AnalyticsEvent = 'cta_click' | 'form_start' | 'form_success' | 'form_failure' | 'whitepaper_view';
export const ANALYTICS_CONSENT_KEY = 'covarai_analytics_consent';

export function analyticsEnabled(): boolean {
  try {
    return localStorage.getItem(ANALYTICS_CONSENT_KEY) === 'yes';
  } catch {
    return false;
  }
}

export function trackEvent(event: AnalyticsEvent): void {
  if (!analyticsEnabled()) return;
  void fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, path: window.location.pathname }),
    keepalive: true,
  }).then((response) => {
    if (!response.ok) console.warn(`Analytics event failed: HTTP ${response.status}`);
  }).catch((error: unknown) => console.warn('Analytics event failed:', error));
}
