import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';

export async function enqueueLeadEvent(
  client: PoolClient, leadId: string, eventType: 'lead.created' | 'lead.updated',
): Promise<void> {
  const id = randomUUID();
  const inserted = await client.query(
    `INSERT INTO website_crm_events (id, lead_id, revision, event_type, payload)
     SELECT $1::uuid, id, revision, $3::varchar, jsonb_build_object(
       'schemaVersion', 1, 'eventId', $1::text, 'type', $3::text,
       'occurredAt', updated_at, 'lead', jsonb_build_object(
         'id', id::text, 'revision', revision, 'name', name, 'company', company,
         'email', email, 'requestType', request_type, 'language', language,
         'status', status, 'pagePath', page_path, 'utmSource', utm_source,
         'utmMedium', utm_medium, 'utmCampaign', utm_campaign,
         'createdAt', created_at, 'updatedAt', updated_at))
     FROM website_leads WHERE id = $2
     ON CONFLICT (lead_id, revision) DO NOTHING`,
    [id, leadId, eventType],
  );
  if (!inserted.rowCount) {
    const found = await client.query('SELECT 1 FROM website_leads WHERE id=$1', [leadId]);
    if (!found.rowCount) throw new Error('Lead not found while queuing CRM event.');
  }

}

export async function retryCrmEvent(db: Pool, id: string): Promise<boolean> {
  const result = await db.query(`UPDATE website_crm_events SET status='pending',cycle_attempts=0,
    available_at=NOW(),last_error=NULL WHERE id=$1 AND status='failed' RETURNING id`, [id]);
  return !!result.rowCount;
}

export async function queueCurrentLead(db: Pool, id: string): Promise<boolean> {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query('SELECT id FROM website_leads WHERE id=$1 FOR UPDATE', [id]);
    if (!found.rowCount) { await client.query('ROLLBACK'); return false; }
    await enqueueLeadEvent(client, id, 'lead.updated');
    await client.query('COMMIT');
    return true;
  } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
}
