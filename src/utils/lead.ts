import type { Language } from '../types';

export interface LeadSubmission {
  submissionId: string;
  name: string;
  company: string;
  email: string;
  requestType: string;
  language: Language;
  pagePath: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  consent: boolean;
  website: string;
}

export interface LeadSubmissionResponse {
  id: string;
  createdAt: string;
  notificationStatus?: 'sent' | 'not_configured' | 'failed';
  duplicate?: boolean;
}

function getReferrerPath(): string | null {
  if (!document.referrer) return null;
  try {
    const referrer = new URL(document.referrer);
    return `${referrer.origin}${referrer.pathname}`.slice(0, 1024);
  } catch {
    return null;
  }
}

export function createLeadSubmission(
  input: Omit<LeadSubmission, 'pagePath' | 'referrer' | 'utmSource' | 'utmMedium' | 'utmCampaign'>,
): LeadSubmission {
  const query = new URLSearchParams(window.location.search);
  return {
    ...input,
    pagePath: window.location.pathname.slice(0, 1024) || '/',
    referrer: getReferrerPath(),
    utmSource: query.get('utm_source')?.slice(0, 255) || null,
    utmMedium: query.get('utm_medium')?.slice(0, 255) || null,
    utmCampaign: query.get('utm_campaign')?.slice(0, 255) || null,
  };
}

export async function submitLead(lead: LeadSubmission): Promise<LeadSubmissionResponse> {
  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
  });

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'error' in body &&
      typeof body.error === 'string'
        ? body.error
        : 'The request could not be submitted.';
    throw new Error(message);
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('id' in body) ||
    typeof body.id !== 'string' ||
    !('createdAt' in body) ||
    typeof body.createdAt !== 'string'
  ) {
    throw new Error('The server returned an invalid response.');
  }

  const result: LeadSubmissionResponse = {
    id: body.id,
    createdAt: body.createdAt,
  };
  if (
    'notificationStatus' in body &&
    (body.notificationStatus === 'sent' ||
      body.notificationStatus === 'not_configured' ||
      body.notificationStatus === 'failed')
  ) {
    result.notificationStatus = body.notificationStatus;
  }
  if ('duplicate' in body && typeof body.duplicate === 'boolean') {
    result.duplicate = body.duplicate;
  }
  return result;
}
