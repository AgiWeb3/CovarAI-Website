import { analyticsDetails, analyticsEvents, type AnalyticsEvent } from '../src/utils/analytics-events';
import { parseRoute } from '../src/utils/routes';

interface WebsiteEvent { name: AnalyticsEvent; path: string; detailEvent: string | null }

export function validateWebsiteEvent(value: unknown): WebsiteEvent | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const name = analyticsEvents.find(event => event === input.event);
  if (!name || typeof input.path !== 'string' || input.path.length > 128 || !parseRoute(input.path)) return null;
  if (input.detail === undefined) return { name, path: input.path, detailEvent: null };
  const detail = analyticsDetails.find(item => item === input.detail);
  if (!detail || name === 'whitepaper_view') return null;
  const prefixes = { cta_click: 'cta_', form_start: 'start_', form_success: 'success_', form_failure: 'failure_' };
  return { name, path: input.path, detailEvent: `${prefixes[name]}${detail.slice(4)}` };
}
