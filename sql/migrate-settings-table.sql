-- Safe migration script to add new columns to site_settings table
-- This will work even if columns already exist

-- Add category column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='site_settings' AND column_name='category') THEN
    ALTER TABLE site_settings ADD COLUMN "category" VARCHAR(100) NULL;
  END IF;
END $$;

-- Add type column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='site_settings' AND column_name='type') THEN
    ALTER TABLE site_settings ADD COLUMN "type" VARCHAR(50) NULL DEFAULT 'string';
  END IF;
END $$;

-- Add label column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='site_settings' AND column_name='label') THEN
    ALTER TABLE site_settings ADD COLUMN "label" VARCHAR(255) NULL;
  END IF;
END $$;

-- Add description column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='site_settings' AND column_name='description') THEN
    ALTER TABLE site_settings ADD COLUMN "description" TEXT NULL;
  END IF;
END $$;

-- Add isPublic column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='site_settings' AND column_name='isPublic') THEN
    ALTER TABLE site_settings ADD COLUMN "isPublic" BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add requiresRestart column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name='site_settings' AND column_name='requiresRestart') THEN
    ALTER TABLE site_settings ADD COLUMN "requiresRestart" BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Create category index if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_site_settings_category ON site_settings("category");

-- Update existing settings with category and type if they don't have them
UPDATE site_settings SET "category" = 'general', "type" = 'string' 
WHERE "category" IS NULL AND "key" IN ('company_name', 'company_logo', 'footer_text');

-- Update company_logo to be type 'file'
UPDATE site_settings SET "type" = 'file' WHERE "key" = 'company_logo';







