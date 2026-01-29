-- ISO Standards Table
CREATE TABLE IF NOT EXISTS standards (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  version VARCHAR(32) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Clauses Table (with criticality)
CREATE TABLE IF NOT EXISTS clauses (
  id SERIAL PRIMARY KEY,
  standard_id INTEGER REFERENCES standards(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  order_num INTEGER,
  is_critical BOOLEAN DEFAULT FALSE
);

-- Questions Table (with evidence requirement)
CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  clause_id INTEGER REFERENCES clauses(id),
  text TEXT NOT NULL,
  type VARCHAR(32) DEFAULT 'text',
  options TEXT,
  requires_evidence BOOLEAN DEFAULT FALSE,
  order_num INTEGER
);

-- User Assessments Table (version-locked)
CREATE TABLE IF NOT EXISTS user_assessments (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  standard_id INTEGER REFERENCES standards(id),
  standard_version VARCHAR(32) NOT NULL,
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  status VARCHAR(32) DEFAULT 'draft',
  score NUMERIC,
  maturity_level VARCHAR(32)
);

-- User Answers Table
CREATE TABLE IF NOT EXISTS user_answers (
  id SERIAL PRIMARY KEY,
  assessment_id INTEGER REFERENCES user_assessments(id),
  question_id INTEGER REFERENCES questions(id),
  answer TEXT,
  evidence_url TEXT,
  evidence_status VARCHAR(32) DEFAULT 'pending'
);

-- ISO Settings Table
CREATE TABLE IF NOT EXISTS iso_settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(255) NOT NULL,
  value TEXT,
  standard_id INTEGER REFERENCES standards(id)
);
