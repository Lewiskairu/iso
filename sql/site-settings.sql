-- Site Settings table for managing logo, company name, and other site-wide settings
CREATE TABLE IF NOT EXISTS site_settings (
  id VARCHAR(255) PRIMARY KEY,
  "key" VARCHAR(255) UNIQUE NOT NULL,
  value TEXT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_site_settings_key ON site_settings("key");

-- Insert default settings
INSERT INTO site_settings (id, "key", value, "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'company_name', 'ISO Compliance Hub', NOW(), NOW()),
  (gen_random_uuid()::text, 'company_logo', '/logo.png', NOW(), NOW()),
  (gen_random_uuid()::text, 'footer_text', '© 2024 ISO Compliance Hub. All rights reserved.', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- Trigger to update updatedAt
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

