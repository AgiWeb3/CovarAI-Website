export type LeadLanguage = 'zh-CN' | 'zh-TW' | 'en';

export interface LeadInput {
  submissionId: string;
  name: string;
  company: string;
  email: string;
  requestType: string;
  language: LeadLanguage;
  pagePath: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  consent: true;
  website: string;
}

export type LeadValidationResult =
  | { success: true; data: LeadInput }
  | { success: false; error: string };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LANGUAGES: LeadLanguage[] = ['zh-CN', 'zh-TW', 'en'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown, field: string, maxLength: number): string;
function readText(value: unknown, field: string, maxLength: number, optional: true): string | null;
function readText(
  value: unknown,
  field: string,
  maxLength: number,
  optional = false,
): string | null {
  if (value === undefined || value === null) {
    return optional ? null : '';
  }
  if (typeof value !== 'string') {
    throw new Error(`${field} must be a string`);
  }

  const text = value.trim();
  if (!text && optional) return null;
  if (!text || text.length > maxLength) {
    throw new Error(`${field} is required and must be at most ${maxLength} characters`);
  }
  return text;
}

export function validateLead(value: unknown): LeadValidationResult {
  if (!isRecord(value)) {
    return { success: false, error: 'Invalid form submission.' };
  }

  try {
    const submissionId = readText(value.submissionId, 'Submission ID', 36);
    if (!UUID_PATTERN.test(submissionId)) {
      throw new Error('Invalid form submission.');
    }

    const name = readText(value.name, 'Name', 120);
    const company = readText(value.company, 'Company', 200);
    const email = readText(value.email, 'Email', 254).toLowerCase();
    const requestType = readText(value.requestType, 'Request type', 200);
    const pagePath = readText(value.pagePath, 'Page path', 1024);
    if (!pagePath.startsWith('/') || pagePath.startsWith('//')) {
      throw new Error('Invalid page path.');
    }
    if (!EMAIL_PATTERN.test(email)) {
      throw new Error('Enter a valid work email address.');
    }

    const language = LANGUAGES.find((item) => item === value.language);
    if (!language) {
      throw new Error('Invalid language.');
    }
    if (value.consent !== true) {
      throw new Error('Consent is required to submit this request.');
    }

    const website = typeof value.website === 'string' ? value.website.trim() : '';

    return {
      success: true,
      data: {
        submissionId,
        name,
        company,
        email,
        requestType,
        language,
        pagePath,
        referrer: readText(value.referrer, 'Referrer', 1024, true),
        utmSource: readText(value.utmSource, 'UTM source', 255, true),
        utmMedium: readText(value.utmMedium, 'UTM medium', 255, true),
        utmCampaign: readText(value.utmCampaign, 'UTM campaign', 255, true),
        consent: true,
        website,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Invalid form submission.',
    };
  }
}
