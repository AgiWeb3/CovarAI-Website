import { createHmac, randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import type { CrmSyncConfig } from './crm-sync-config';

interface DeliveryEvent {
  id: string;
  payload: Record<string, unknown>;
  cycle_attempts: number;
  lease_token: string;
}

export function signCrmPayload(body: string, secret: string): string {
  return `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
}

export function deliveryFailure(status: number, cycleAttempts: number): { terminal: boolean; delaySeconds: number } {
  const retryable = status === 0 || status === 408 || status === 429 || status >= 500;
  return { terminal: !retryable || cycleAttempts >= 5,
    delaySeconds: [60, 300, 900, 3600, 3600][Math.min(Math.max(cycleAttempts - 1, 0), 4)] };
}

export async function deliverNextCrmEvent(db: Pool, config: CrmSyncConfig): Promise<boolean> {
  if (config.enabled === false) return false;
  const exhausted = await db.query(
    `UPDATE website_crm_events SET status='failed', lease_until=NULL, lease_token=NULL,
       last_error='Worker lease expired after retry limit'
     WHERE status='sending' AND lease_until<=NOW() AND cycle_attempts>=5`,
  );
  if (exhausted.rowCount) console.warn(`CRM delivery: ${exhausted.rowCount} expired events require manual retry.`);
  const claimed = await db.query<DeliveryEvent>(
    `WITH candidate AS (
       SELECT event.id FROM website_crm_events event
       WHERE ((event.status='pending' AND event.available_at<=NOW())
           OR (event.status='sending' AND event.lease_until<=NOW()))
         AND NOT EXISTS (
           SELECT 1 FROM website_crm_events earlier
           WHERE earlier.lead_id=event.lead_id AND earlier.revision<event.revision
             AND earlier.status<>'delivered')
       ORDER BY event.created_at, event.id FOR UPDATE OF event SKIP LOCKED LIMIT 1
     )
     UPDATE website_crm_events event SET status='sending', attempts=attempts+1,
       cycle_attempts=cycle_attempts+1, lease_until=NOW()+INTERVAL '2 minutes', lease_token=$1
     FROM candidate WHERE event.id=candidate.id
     RETURNING event.id, event.payload, event.cycle_attempts, event.lease_token`,
    [randomUUID()],
  );
  const event = claimed.rows[0];
  if (!event) return false;
  const body = JSON.stringify(event.payload);
  let status = 0;
  let errorMessage = 'Network error';
  try {
    const response = await fetch(config.url, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json', 'X-CovarAI-Event-Id': event.id,
        'X-CovarAI-Signature': signCrmPayload(body, config.secret) }, body,
    });
    status = response.status;
    errorMessage = `HTTP ${status}`;
    await response.body?.cancel();
  } catch (error) {
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      errorMessage = 'Request timeout';
    } else if (error instanceof TypeError) {
      const cause = error.cause;
      if (cause && typeof cause === 'object' && 'code' in cause &&
          typeof cause.code === 'string' && /^[A-Z0-9_]{1,64}$/.test(cause.code)) {
        errorMessage = `Network error (${cause.code})`;
      }
    } else {
      throw error;
    }
  }
  const success = status >= 200 && status < 300;
  const failure = deliveryFailure(status, event.cycle_attempts);
  const result = await db.query(
    `UPDATE website_crm_events SET status=$1, last_error=$2,
       available_at=NOW()+($3::int*INTERVAL '1 second'), lease_until=NULL, lease_token=NULL,
       delivered_at=CASE WHEN $4::boolean THEN NOW() ELSE NULL END
     WHERE id=$5 AND status='sending' AND lease_token=$6`,
    [success ? 'delivered' : failure.terminal ? 'failed' : 'pending',
      success ? null : errorMessage, success ? 0 : failure.delaySeconds, success, event.id, event.lease_token],
  );
  if (result.rowCount === 0) console.warn(`CRM event ${event.id}: lease lost; result was not recorded.`);
  else if (!success) console.warn(`CRM event ${event.id}: ${errorMessage}; ${failure.terminal ? 'manual retry required' : 'retry scheduled'}.`);
  return true;
}

export function startCrmDelivery(db: Pool, config: CrmSyncConfig): () => Promise<void> {
  if (!config.enabled) return async () => {};
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void>;
  const tick = async () => {
    try {
      for (let count = 0; count < 5 && !stopped; count++) {
        if (!await deliverNextCrmEvent(db, config)) break;
      }
    } catch (error) {
      console.error('CRM delivery worker failed:', error);
    } finally {
      if (!stopped) {
        timer = setTimeout(() => { running = tick(); }, 10000);
        timer.unref();
      }
    }
  };
  running = tick();
  return async () => { stopped = true; if (timer) clearTimeout(timer); await running; };
}
