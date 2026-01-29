-- Add missing columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS "mainCategoryId" VARCHAR(255) NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS "subCategoryId" VARCHAR(255) NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock INTEGER NOT NULL DEFAULT 0;

-- Optional: Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_main_category ON products("mainCategoryId");
CREATE INDEX IF NOT EXISTS idx_products_sub_category ON products("subCategoryId");
