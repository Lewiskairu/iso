ALTER TABLE certification_requests ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]';
