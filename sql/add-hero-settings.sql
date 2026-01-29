-- Add hero section settings for About page
-- These settings will be editable through Admin > Settings > General

INSERT INTO site_settings (id, "key", value, category, type, label, description, "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid()::text, 'hero_title', 'Welcome to Kingdom Way Global', 'general', 'string', 'Hero Title', 'Main heading displayed in the about page hero section', NOW(), NOW()),
  (gen_random_uuid()::text, 'hero_subtitle', 'Empowering businesses through ISO compliance and excellence', 'general', 'text', 'Hero Subtitle', 'Subtitle text displayed below the hero title', NOW(), NOW()),
  (gen_random_uuid()::text, 'hero_image', '/images/team-celebration.jpg', 'general', 'string', 'Hero Background Image', 'Background image for the hero section (path or URL)', NOW(), NOW()),
  (gen_random_uuid()::text, 'hero_cta_primary_text', 'Get Started', 'general', 'string', 'Primary CTA Button Text', 'Text for the main call-to-action button', NOW(), NOW()),
  (gen_random_uuid()::text, 'hero_cta_primary_link', '/certification/request', 'general', 'string', 'Primary CTA Button Link', 'URL for the main call-to-action button', NOW(), NOW()),
  (gen_random_uuid()::text, 'hero_cta_secondary_text', 'Learn More', 'general', 'string', 'Secondary CTA Button Text', 'Text for the secondary call-to-action button', NOW(), NOW()),
  (gen_random_uuid()::text, 'hero_cta_secondary_link', '/about', 'general', 'string', 'Secondary CTA Button Link', 'URL for the secondary call-to-action button', NOW(), NOW()),
  (gen_random_uuid()::text, 'hero_stats', '[{"label":"Certified Companies","value":"500+"},{"label":"Years of Experience","value":"10+"},{"label":"ISO Standards","value":"15+"},{"label":"Success Rate","value":"98%"}]', 'general', 'json', 'Hero Statistics', 'Statistics displayed in the hero section (JSON array)', NOW(), NOW())
ON CONFLICT ("key") DO UPDATE SET
  value = EXCLUDED.value,
  category = EXCLUDED.category,
  type = EXCLUDED.type,
  label = EXCLUDED.label,
  description = EXCLUDED.description,
  "updatedAt" = NOW();
