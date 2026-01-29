-- Terms & Conditions and User Acceptance Tables for ISO Compliance Platform

CREATE TABLE IF NOT EXISTS terms_and_conditions (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  version VARCHAR(32) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_terms_acceptances (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  terms_id INTEGER NOT NULL REFERENCES terms_and_conditions(id),
  accepted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(64),
  user_agent TEXT
);
