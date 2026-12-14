CREATE TABLE website_crm_events (
  id UUID PRIMARY KEY,
  lead_id BIGINT NOT NULL REFERENCES website_leads(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  event_type VARCHAR(32) NOT NULL CHECK (event_type IN ('lead.created', 'lead.updated')),
  payload JSONB NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sending', 'delivered', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  cycle_attempts INTEGER NOT NULL DEFAULT 0,
  available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lease_until TIMESTAMPTZ,
  lease_token UUID,
  delivered_at TIMESTAMPTZ,
  last_error VARCHAR(160),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (lead_id, revision)
);

CREATE INDEX website_crm_events_pending_idx ON website_crm_events (available_at, created_at)
  WHERE status IN ('pending', 'sending');
CREATE INDEX website_crm_events_lead_idx ON website_crm_events (lead_id, revision);
