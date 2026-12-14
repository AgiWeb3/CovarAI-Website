CREATE TABLE website_events (
  id BIGSERIAL PRIMARY KEY,
  event_name VARCHAR(32) NOT NULL,
  page_path VARCHAR(128) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX website_events_created_at_idx ON website_events (created_at DESC);
