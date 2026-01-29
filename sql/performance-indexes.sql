-- Performance Optimization Indexes
-- Add indexes to frequently queried columns for faster query performance

-- Users table
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_created ON users("createdAt");

-- Assessments table
CREATE INDEX IF NOT EXISTS idx_assessments_userid ON assessments("userId");
CREATE INDEX IF NOT EXISTS idx_assessments_status ON assessments(status);
CREATE INDEX IF NOT EXISTS idx_assessments_completed ON assessments("completedAt");
CREATE INDEX IF NOT EXISTS idx_assessments_created ON assessments("createdAt");

-- Leads table
CREATE INDEX IF NOT EXISTS idx_leads_userid ON leads("userId");
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads("createdAt");

-- Products table
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);
CREATE INDEX IF NOT EXISTS idx_products_category ON products("categoryId");
CREATE INDEX IF NOT EXISTS idx_products_created ON products("createdAt");

-- Orders table (if exists)
CREATE INDEX IF NOT EXISTS idx_orders_userid ON orders("userId");
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders("createdAt");

-- ISO Standards table
CREATE INDEX IF NOT EXISTS idx_iso_standards_active ON iso_standards(active);
