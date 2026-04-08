-- Make categoryId required for products
-- First, ensure all existing products have a category
-- If not, we'll need to create a default category or assign one

-- Check if there are products without categories
-- If so, you may want to create a default category first:
-- INSERT INTO categories (id, name, slug, description, "order", active, "createdAt", "updatedAt")
-- VALUES ('default-category-id', 'Uncategorized', 'uncategorized', 'Default category for existing products', 0, true, NOW(), NOW());

-- Update existing products to have a category (if needed)
-- UPDATE products SET "categoryId" = 'default-category-id' WHERE "categoryId" IS NULL;

-- Now make the column NOT NULL
ALTER TABLE products 
  ALTER COLUMN "categoryId" SET NOT NULL;

-- Also update the foreign key to prevent deletion of categories that have products
-- The existing constraint should handle this, but let's make sure it's CASCADE or RESTRICT as appropriate








