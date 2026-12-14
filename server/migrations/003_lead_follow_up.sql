ALTER TABLE website_leads DROP CONSTRAINT website_leads_status_check;
ALTER TABLE website_leads
  ADD CONSTRAINT website_leads_status_check
    CHECK (status IN ('new', 'contacted', 'qualified', 'won', 'lost', 'closed')),
  ADD COLUMN owner VARCHAR(120) NOT NULL DEFAULT '',
  ADD COLUMN next_follow_up DATE,
  ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;

CREATE TABLE website_lead_activities (
  id BIGSERIAL PRIMARY KEY,
  lead_id BIGINT NOT NULL REFERENCES website_leads(id) ON DELETE CASCADE,
  actor TEXT NOT NULL,
  previous_status VARCHAR(16) NOT NULL,
  status VARCHAR(16) NOT NULL,
  owner VARCHAR(120) NOT NULL,
  next_follow_up DATE,
  note TEXT NOT NULL CHECK (length(note) <= 2000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX website_leads_status_created_idx ON website_leads (status, created_at DESC);
CREATE INDEX website_leads_follow_up_idx ON website_leads (next_follow_up)
  WHERE status NOT IN ('won', 'lost', 'closed');
CREATE INDEX website_lead_activities_lead_idx ON website_lead_activities (lead_id, created_at DESC, id DESC);
