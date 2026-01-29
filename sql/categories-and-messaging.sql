-- Categories table for marketplace products
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT NULL,
  "imageUrl" VARCHAR(500) NULL,
  "parentId" VARCHAR(255) NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("parentId") REFERENCES categories(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories("parentId");
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(active);

-- Add categoryId to products table
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='products' AND column_name='categoryId') THEN
    ALTER TABLE products ADD COLUMN "categoryId" VARCHAR(255) NULL;
  END IF;
END $$;

-- Add foreign key constraint if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'fk_products_category'
  ) THEN
    ALTER TABLE products ADD CONSTRAINT fk_products_category 
      FOREIGN KEY ("categoryId") REFERENCES categories(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_products_category ON products("categoryId");

-- Messages table for certification request communication
CREATE TABLE IF NOT EXISTS messages (
  id VARCHAR(255) PRIMARY KEY,
  "leadId" VARCHAR(255) NOT NULL,
  "senderId" VARCHAR(255) NOT NULL,
  "senderRole" VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  "isInternal" BOOLEAN NOT NULL DEFAULT FALSE,
  "readAt" TIMESTAMP NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("leadId") REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY ("senderId") REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_messages_leadId ON messages("leadId");
CREATE INDEX IF NOT EXISTS idx_messages_senderId ON messages("senderId");
CREATE INDEX IF NOT EXISTS idx_messages_createdAt ON messages("createdAt");

-- Update leads table to add messaging fields
ALTER TABLE leads ADD COLUMN IF NOT EXISTS "lastMessageAt" TIMESTAMP NULL;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS "unreadMessagesCount" INTEGER NOT NULL DEFAULT 0;

-- Trigger to update updatedAt for categories (use existing function if available)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
    CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

