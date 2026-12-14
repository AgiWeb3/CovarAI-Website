CREATE TABLE website_leads (
  id BIGSERIAL PRIMARY KEY,
  submission_id UUID NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  company VARCHAR(200) NOT NULL,
  email VARCHAR(254) NOT NULL,
  request_type VARCHAR(200) NOT NULL,
  language VARCHAR(8) NOT NULL CHECK (language IN ('zh-CN', 'zh-TW', 'en')),
  page_path VARCHAR(1024) NOT NULL,
  referrer VARCHAR(1024),
  utm_source VARCHAR(255),
  utm_medium VARCHAR(255),
  utm_campaign VARCHAR(255),
  consent BOOLEAN NOT NULL CHECK (consent = TRUE),
  consent_version VARCHAR(32) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX website_leads_created_at_idx ON website_leads (created_at DESC);
CREATE INDEX website_leads_email_idx ON website_leads (email);
