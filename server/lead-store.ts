import type { Pool } from 'pg';
import type { LeadInput } from './validation';
import { enqueueLeadEvent } from './crm-outbox';

export async function persistLead(
  db: Pool, lead: LeadInput, syncEnabled = false,
): Promise<{ id: string; created_at: Date; duplicate: boolean }> {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const inserted = await client.query<{ id: string; created_at: Date }>(
      `INSERT INTO website_leads (
        submission_id, name, company, email, request_type, language, page_path,
        referrer, utm_source, utm_medium, utm_campaign, consent, consent_version
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'contact-v1')
      ON CONFLICT (submission_id) DO NOTHING RETURNING id, created_at`,
      [lead.submissionId, lead.name, lead.company, lead.email, lead.requestType, lead.language,
        lead.pagePath, lead.referrer, lead.utmSource, lead.utmMedium, lead.utmCampaign, lead.consent],
    );
    const duplicate = inserted.rows.length === 0;
    const saved = duplicate
      ? (await client.query<{ id: string; created_at: Date }>(
          'SELECT id, created_at FROM website_leads WHERE submission_id=$1', [lead.submissionId])).rows[0]
      : inserted.rows[0];
    if (!saved) throw new Error('The idempotent lead record could not be retrieved.');
    if (!duplicate && syncEnabled) await enqueueLeadEvent(client, saved.id, 'lead.created');
    await client.query('COMMIT');
    return { ...saved, duplicate };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
