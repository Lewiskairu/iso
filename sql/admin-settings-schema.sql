-- Comprehensive Admin Settings Schema
-- This extends the existing site_settings table with a category structure

-- Ensure site_settings table exists (already created, but including for reference)
CREATE TABLE IF NOT EXISTS site_settings (
  id VARCHAR(255) PRIMARY KEY,
  "key" VARCHAR(255) UNIQUE NOT NULL,
  value TEXT NULL,
  "category" VARCHAR(100) NULL, -- Group settings by category
  "type" VARCHAR(50) NULL DEFAULT 'string', -- string, number, boolean, json, file
  "label" VARCHAR(255) NULL, -- Human-readable label
  "description" TEXT NULL, -- Help text/description
  "isPublic" BOOLEAN DEFAULT FALSE, -- Can be accessed without auth (for public settings)
  "requiresRestart" BOOLEAN DEFAULT FALSE, -- Setting requires server restart
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_site_settings_key ON site_settings("key");
CREATE INDEX IF NOT EXISTS idx_site_settings_category ON site_settings("category");

-- ============================================
-- GENERAL SITE SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  -- Existing settings (update with category info)
  (COALESCE((SELECT id FROM site_settings WHERE "key" = 'company_name'), gen_random_uuid()::text), 'company_name', COALESCE((SELECT value FROM site_settings WHERE "key" = 'company_name'), 'ISO Compliance Hub'), 'general', 'string', 'Company Name', 'The name of your company displayed throughout the site', NOW(), NOW()),
  (COALESCE((SELECT id FROM site_settings WHERE "key" = 'company_logo'), gen_random_uuid()::text), 'company_logo', COALESCE((SELECT value FROM site_settings WHERE "key" = 'company_logo'), '/logo.png'), 'general', 'file', 'Company Logo', 'Your company logo displayed in the header and on login pages', NOW(), NOW()),
  (COALESCE((SELECT id FROM site_settings WHERE "key" = 'footer_text'), gen_random_uuid()::text), 'footer_text', COALESCE((SELECT value FROM site_settings WHERE "key" = 'footer_text'), '© 2024 ISO Compliance Hub. All rights reserved.'), 'general', 'string', 'Footer Text', 'Copyright text displayed in the footer', NOW(), NOW())
ON CONFLICT ("key") DO UPDATE SET 
  "category" = EXCLUDED."category",
  "type" = EXCLUDED."type",
  "label" = EXCLUDED."label",
  "description" = EXCLUDED."description";

-- New general settings
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'favicon', '/favicon.ico', 'general', 'file', 'Favicon', 'Site favicon (16x16 or 32x32 PNG/ICO)', NOW(), NOW()),
  (gen_random_uuid()::text, 'default_language', 'en', 'general', 'string', 'Default Language', 'Default language code (ISO 639-1)', NOW(), NOW()),
  (gen_random_uuid()::text, 'timezone', 'UTC', 'general', 'string', 'Timezone', 'Default timezone (e.g., America/New_York)', NOW(), NOW()),
  (gen_random_uuid()::text, 'date_format', 'YYYY-MM-DD', 'general', 'string', 'Date Format', 'Default date format', NOW(), NOW()),
  (gen_random_uuid()::text, 'time_format', '24h', 'general', 'string', 'Time Format', '12h or 24h time format', NOW(), NOW()),
  (gen_random_uuid()::text, 'maintenance_mode', 'false', 'general', 'boolean', 'Maintenance Mode', 'Enable maintenance mode to restrict access', NOW(), NOW()),
  (gen_random_uuid()::text, 'maintenance_message', 'We are currently performing scheduled maintenance. Please check back soon.', 'general', 'string', 'Maintenance Message', 'Message displayed during maintenance mode', NOW(), NOW()),
  (gen_random_uuid()::text, 'company_email', '', 'general', 'string', 'Company Email', 'Main contact email address', NOW(), NOW()),
  (gen_random_uuid()::text, 'company_phone', '', 'general', 'string', 'Company Phone', 'Main contact phone number', NOW(), NOW()),
  (gen_random_uuid()::text, 'company_address', '', 'general', 'text', 'Company Address', 'Physical company address', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- USER & ACCESS SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'registration_enabled', 'true', 'users', 'boolean', 'Enable Registration', 'Allow new users to register', NOW(), NOW()),
  (gen_random_uuid()::text, 'default_user_role', 'USER', 'users', 'string', 'Default User Role', 'Role assigned to new users', NOW(), NOW()),
  (gen_random_uuid()::text, 'password_min_length', '8', 'users', 'number', 'Minimum Password Length', 'Minimum characters required for passwords', NOW(), NOW()),
  (gen_random_uuid()::text, 'password_require_uppercase', 'true', 'users', 'boolean', 'Require Uppercase', 'Passwords must contain uppercase letters', NOW(), NOW()),
  (gen_random_uuid()::text, 'password_require_lowercase', 'true', 'users', 'boolean', 'Require Lowercase', 'Passwords must contain lowercase letters', NOW(), NOW()),
  (gen_random_uuid()::text, 'password_require_numbers', 'true', 'users', 'boolean', 'Require Numbers', 'Passwords must contain numbers', NOW(), NOW()),
  (gen_random_uuid()::text, 'password_require_special', 'false', 'users', 'boolean', 'Require Special Characters', 'Passwords must contain special characters', NOW(), NOW()),
  (gen_random_uuid()::text, 'session_timeout', '3600', 'users', 'number', 'Session Timeout (seconds)', 'Time before user session expires (in seconds)', NOW(), NOW()),
  (gen_random_uuid()::text, 'two_factor_enabled', 'false', 'users', 'boolean', 'Enable Two-Factor Authentication', 'Require 2FA for admin accounts', NOW(), NOW()),
  (gen_random_uuid()::text, 'email_verification_required', 'false', 'users', 'boolean', 'Require Email Verification', 'Users must verify email before accessing the platform', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- APPEARANCE & THEME SETTINGS (extend existing theme colors)
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'default_theme', 'light', 'appearance', 'string', 'Default Theme', 'Default theme mode (light/dark/auto)', NOW(), NOW()),
  (gen_random_uuid()::text, 'font_family', 'Inter', 'appearance', 'string', 'Font Family', 'Primary font family', NOW(), NOW()),
  (gen_random_uuid()::text, 'border_radius', '0.5rem', 'appearance', 'string', 'Border Radius', 'Default border radius for UI elements', NOW(), NOW()),
  (gen_random_uuid()::text, 'button_style', 'rounded', 'appearance', 'string', 'Button Style', 'Button style: rounded, square, or pill', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- INVENTORY SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'sku_format', 'SKU-{id}', 'inventory', 'string', 'SKU Format', 'Format for generating SKUs (use {id} for product ID)', NOW(), NOW()),
  (gen_random_uuid()::text, 'low_stock_threshold', '10', 'inventory', 'number', 'Low Stock Threshold', 'Alert when stock falls below this number', NOW(), NOW()),
  (gen_random_uuid()::text, 'stock_reservation_timeout', '900', 'inventory', 'number', 'Stock Reservation Timeout (seconds)', 'Time to hold reserved stock (15 minutes default)', NOW(), NOW()),
  (gen_random_uuid()::text, 'stock_alerts_enabled', 'true', 'inventory', 'boolean', 'Enable Stock Alerts', 'Send alerts when stock is low', NOW(), NOW()),
  (gen_random_uuid()::text, 'inventory_audit_frequency', 'monthly', 'inventory', 'string', 'Inventory Audit Frequency', 'How often to perform inventory audits (daily/weekly/monthly)', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- ECOMMERCE SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'currency', 'USD', 'ecommerce', 'string', 'Currency', 'Default currency code (ISO 4217)', NOW(), NOW()),
  (gen_random_uuid()::text, 'currency_symbol', '$', 'ecommerce', 'string', 'Currency Symbol', 'Currency symbol to display', NOW(), NOW()),
  (gen_random_uuid()::text, 'tax_rate', '0', 'ecommerce', 'number', 'Tax Rate', 'Default tax rate (as decimal, e.g., 0.08 for 8%)', NOW(), NOW()),
  (gen_random_uuid()::text, 'invoice_prefix', 'INV-', 'ecommerce', 'string', 'Invoice Prefix', 'Prefix for invoice numbers', NOW(), NOW()),
  (gen_random_uuid()::text, 'order_status_workflow', '["pending","processing","shipped","delivered","cancelled"]', 'ecommerce', 'json', 'Order Status Workflow', 'JSON array of order statuses in workflow order', NOW(), NOW()),
  (gen_random_uuid()::text, 'payment_stripe_enabled', 'false', 'ecommerce', 'boolean', 'Enable Stripe Payments', 'Allow Stripe payment processing', NOW(), NOW()),
  (gen_random_uuid()::text, 'payment_paypal_enabled', 'false', 'ecommerce', 'boolean', 'Enable PayPal Payments', 'Allow PayPal payment processing', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- ISO COMPLIANCE SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'iso_scoring_mode', 'auto', 'iso_compliance', 'string', 'Scoring Mode', 'Scoring calculation mode: auto, manual, or hybrid', NOW(), NOW()),
  (gen_random_uuid()::text, 'iso_readiness_threshold', '70', 'iso_compliance', 'number', 'Readiness Threshold (%)', 'Minimum score percentage for ISO readiness', NOW(), NOW()),
  (gen_random_uuid()::text, 'certificate_validity_days', '365', 'iso_compliance', 'number', 'Certificate Validity (days)', 'Number of days certificates remain valid', NOW(), NOW()),
  (gen_random_uuid()::text, 'audit_workflow_stages', '["preparation","planning","execution","reporting","followup"]', 'iso_compliance', 'json', 'Audit Workflow Stages', 'JSON array of audit workflow stages', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- DOCUMENT MANAGEMENT SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'document_max_size_mb', '10', 'documents', 'number', 'Max Upload Size (MB)', 'Maximum file size for document uploads', NOW(), NOW()),
  (gen_random_uuid()::text, 'document_allowed_types', '["pdf","doc","docx","xls","xlsx","png","jpg","jpeg"]', 'documents', 'json', 'Allowed File Types', 'JSON array of allowed file extensions', NOW(), NOW()),
  (gen_random_uuid()::text, 'document_storage_location', 'local', 'documents', 'string', 'Storage Location', 'Storage backend: local or cloud', NOW(), NOW()),
  (gen_random_uuid()::text, 'document_versioning_enabled', 'true', 'documents', 'boolean', 'Enable Versioning', 'Keep version history for documents', NOW(), NOW()),
  (gen_random_uuid()::text, 'document_retention_days', '365', 'documents', 'number', 'Retention Period (days)', 'Days to retain documents before deletion', NOW(), NOW()),
  (gen_random_uuid()::text, 'document_expiry_reminder_days', '30', 'documents', 'number', 'Expiry Reminder (days)', 'Days before expiry to send reminder', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- NOTIFICATIONS SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'notifications_email_enabled', 'true', 'notifications', 'boolean', 'Enable Email Notifications', 'Send notifications via email', NOW(), NOW()),
  (gen_random_uuid()::text, 'notifications_sms_enabled', 'false', 'notifications', 'boolean', 'Enable SMS Notifications', 'Send notifications via SMS', NOW(), NOW()),
  (gen_random_uuid()::text, 'admin_alert_threshold', '5', 'notifications', 'number', 'Admin Alert Threshold', 'Number of issues before admin alert', NOW(), NOW()),
  (gen_random_uuid()::text, 'daily_summary_enabled', 'false', 'notifications', 'boolean', 'Enable Daily Summary', 'Send daily summary emails to admins', NOW(), NOW()),
  (gen_random_uuid()::text, 'weekly_summary_enabled', 'true', 'notifications', 'boolean', 'Enable Weekly Summary', 'Send weekly summary emails to admins', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- SECURITY SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'login_attempt_limit', '5', 'security', 'number', 'Login Attempt Limit', 'Max failed login attempts before lockout', NOW(), NOW()),
  (gen_random_uuid()::text, 'login_lockout_duration', '900', 'security', 'number', 'Lockout Duration (seconds)', 'Time to lock account after failed attempts (15 minutes default)', NOW(), NOW()),
  (gen_random_uuid()::text, 'api_rate_limit', '100', 'security', 'number', 'API Rate Limit', 'API requests per minute per IP', NOW(), NOW()),
  (gen_random_uuid()::text, 'force_password_reset_days', '90', 'security', 'number', 'Force Password Reset (days)', 'Days before forcing password reset', NOW(), NOW()),
  (gen_random_uuid()::text, 'audit_log_retention_days', '365', 'security', 'number', 'Audit Log Retention (days)', 'Days to retain audit logs', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- ============================================
-- INTEGRATION SETTINGS
-- ============================================
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'email_smtp_host', '', 'integrations', 'string', 'SMTP Host', 'SMTP server hostname', NOW(), NOW()),
  (gen_random_uuid()::text, 'email_smtp_port', '587', 'integrations', 'number', 'SMTP Port', 'SMTP server port', NOW(), NOW()),
  (gen_random_uuid()::text, 'email_smtp_user', '', 'integrations', 'string', 'SMTP Username', 'SMTP authentication username', NOW(), NOW()),
  (gen_random_uuid()::text, 'email_smtp_password', '', 'integrations', 'string', 'SMTP Password', 'SMTP authentication password (encrypted)', NOW(), NOW()),
  (gen_random_uuid()::text, 'email_from_address', '', 'integrations', 'string', 'From Email Address', 'Default sender email address', NOW(), NOW()),
  (gen_random_uuid()::text, 'sms_provider', '', 'integrations', 'string', 'SMS Provider', 'SMS service provider (twilio, etc.)', NOW(), NOW()),
  (gen_random_uuid()::text, 'storage_provider', 'local', 'integrations', 'string', 'Storage Provider', 'Cloud storage provider (aws, gcp, azure, local)', NOW(), NOW())
ON CONFLICT ("key") DO NOTHING;

-- Update the trigger if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_site_settings_updated_at') THEN
    CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;







