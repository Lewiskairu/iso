-- Add Social Links and Contact Settings
-- These settings will appear in the General category

INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES 
  -- Social Media Links
  (gen_random_uuid()::text, 'social_facebook', '', 'general', 'string', 'Facebook URL', 'Your Facebook page/profile URL', NOW(), NOW()),
  (gen_random_uuid()::text, 'social_twitter', '', 'general', 'string', 'Twitter URL', 'Your Twitter/X profile URL', NOW(), NOW()),
  (gen_random_uuid()::text, 'social_instagram', '', 'general', 'string', 'Instagram URL', 'Your Instagram profile URL', NOW(), NOW()),
  (gen_random_uuid()::text, 'social_linkedin', '', 'general', 'string', 'LinkedIn URL', 'Your LinkedIn company/profile URL', NOW(), NOW()),
  (gen_random_uuid()::text, 'social_youtube', '', 'general', 'string', 'YouTube URL', 'Your YouTube channel URL', NOW(), NOW()),
  
  -- Contact Information (if not already exists)
  (COALESCE((SELECT id FROM site_settings WHERE "key" = 'contact_email'), gen_random_uuid()::text), 'contact_email', COALESCE((SELECT value FROM site_settings WHERE "key" = 'contact_email'), ''), 'general', 'string', 'Contact Email', 'Main contact email address displayed in footer', NOW(), NOW()),
  (COALESCE((SELECT id FROM site_settings WHERE "key" = 'contact_phone'), gen_random_uuid()::text), 'contact_phone', COALESCE((SELECT value FROM site_settings WHERE "key" = 'contact_phone'), ''), 'general', 'string', 'Contact Phone', 'Main contact phone number displayed in footer', NOW(), NOW()),
  (COALESCE((SELECT id FROM site_settings WHERE "key" = 'contact_address'), gen_random_uuid()::text), 'contact_address', COALESCE((SELECT value FROM site_settings WHERE "key" = 'contact_address'), ''), 'general', 'text', 'Contact Address', 'Physical address displayed in footer', NOW(), NOW())
ON CONFLICT ("key") DO UPDATE SET 
  "category" = EXCLUDED."category",
  "type" = EXCLUDED."type",
  "label" = EXCLUDED."label",
  "description" = EXCLUDED."description";

