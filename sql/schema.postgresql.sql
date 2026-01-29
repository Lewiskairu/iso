-- ISO Compliance Hub Database Schema
-- PostgreSQL Database Setup Script

-- User Roles Enum Type
CREATE TYPE user_role AS ENUM ('USER', 'ADMIN', 'PARTNER');

-- Question Type Enum
CREATE TYPE question_type AS ENUM ('YES_NO', 'SCALE', 'MULTIPLE_CHOICE', 'TEXT');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  "emailVerified" TIMESTAMP NULL,
  password VARCHAR(255) NULL,
  name VARCHAR(255) NULL,
  image VARCHAR(500) NULL,
  role user_role NOT NULL DEFAULT 'USER',
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- NextAuth Account table for OAuth
CREATE TABLE IF NOT EXISTS accounts (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  provider VARCHAR(255) NOT NULL,
  providerAccountId VARCHAR(255) NOT NULL,
  refresh_token TEXT NULL,
  access_token TEXT NULL,
  expires_at INTEGER NULL,
  token_type VARCHAR(255) NULL,
  scope VARCHAR(255) NULL,
  id_token TEXT NULL,
  session_state VARCHAR(255) NULL,
  CONSTRAINT unique_provider_account UNIQUE (provider, providerAccountId),
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_accounts_userId ON accounts(userId);

-- NextAuth Session table
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(255) PRIMARY KEY,
  sessionToken VARCHAR(255) UNIQUE NOT NULL,
  userId VARCHAR(255) NOT NULL,
  expires TIMESTAMP NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_userId ON sessions(userId);
CREATE INDEX IF NOT EXISTS idx_sessions_sessionToken ON sessions(sessionToken);

-- NextAuth Verification Token table
CREATE TABLE IF NOT EXISTS verification_tokens (
  identifier VARCHAR(255) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires TIMESTAMP NOT NULL,
  CONSTRAINT unique_identifier_token UNIQUE (identifier, token)
);

-- ISO Standards table
CREATE TABLE IF NOT EXISTS iso_standards (
  id VARCHAR(255) PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT NULL,
  year INTEGER NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_iso_standards_code ON iso_standards(code);

-- Clauses table
CREATE TABLE IF NOT EXISTS clauses (
  id VARCHAR(255) PRIMARY KEY,
  isoStandardId VARCHAR(255) NOT NULL,
  number VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  weight NUMERIC(10, 2) NOT NULL DEFAULT 1.0,
  "order" INTEGER NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (isoStandardId) REFERENCES iso_standards(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_clauses_isoStandard_order ON clauses(isoStandardId, "order");

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(255) PRIMARY KEY,
  clauseId VARCHAR(255) NOT NULL,
  text TEXT NOT NULL,
  description TEXT NULL,
  type question_type NOT NULL,
  options JSONB NULL,
  weight NUMERIC(10, 2) NOT NULL DEFAULT 1.0,
  "order" INTEGER NOT NULL,
  required BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (clauseId) REFERENCES clauses(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_questions_clause_order ON questions(clauseId, "order");

-- Assessments table
CREATE TABLE IF NOT EXISTS assessments (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  isoStandardId VARCHAR(255) NOT NULL,
  title VARCHAR(255) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'IN_PROGRESS',
  complianceScore NUMERIC(5, 2) NULL,
  maturityLevel VARCHAR(50) NULL,
  completedAt TIMESTAMP NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (isoStandardId) REFERENCES iso_standards(id)
);

CREATE INDEX IF NOT EXISTS idx_assessments_userId ON assessments(userId);
CREATE INDEX IF NOT EXISTS idx_assessments_isoStandardId ON assessments(isoStandardId);
CREATE INDEX IF NOT EXISTS idx_assessments_status ON assessments(status);

-- Answers table
CREATE TABLE IF NOT EXISTS answers (
  id VARCHAR(255) PRIMARY KEY,
  assessmentId VARCHAR(255) NOT NULL,
  questionId VARCHAR(255) NOT NULL,
  value VARCHAR(255) NOT NULL,
  textValue TEXT NULL,
  score NUMERIC(10, 2) NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (assessmentId) REFERENCES assessments(id) ON DELETE CASCADE,
  FOREIGN KEY (questionId) REFERENCES questions(id) ON DELETE CASCADE,
  CONSTRAINT unique_assessment_question UNIQUE (assessmentId, questionId)
);

CREATE INDEX IF NOT EXISTS idx_answers_assessmentId ON answers(assessmentId);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  previousPrice NUMERIC(10, 2) NULL,
  specialPrice NUMERIC(10, 2) NULL,
  specialEvent VARCHAR(100) NULL,
  specialActive BOOLEAN NOT NULL DEFAULT FALSE,
  specialStart TIMESTAMP NULL,
  specialEnd TIMESTAMP NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  sku VARCHAR(100) UNIQUE NOT NULL,
  type VARCHAR(50) NOT NULL,
  fileUrl VARCHAR(500) NULL,
  imageUrl VARCHAR(500) NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  stripePaymentId VARCHAR(255) UNIQUE NULL,
  total NUMERIC(10, 2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'USD',
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_orders_userId ON orders(userId);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- Order Items table
CREATE TABLE IF NOT EXISTS order_items (
  id VARCHAR(255) PRIMARY KEY,
  orderId VARCHAR(255) NOT NULL,
  productId VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  price NUMERIC(10, 2) NOT NULL,
  FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(id)
);

CREATE INDEX IF NOT EXISTS idx_order_items_orderId ON order_items(orderId);

-- Leads table (Certification requests)
CREATE TABLE IF NOT EXISTS leads (
  id VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NULL,
  isoStandardId VARCHAR(255) NOT NULL,
  companyName VARCHAR(255) NOT NULL,
  contactName VARCHAR(255) NOT NULL,
  contactEmail VARCHAR(255) NOT NULL,
  contactPhone VARCHAR(50) NULL,
  companySize VARCHAR(50) NULL,
  currentStatus TEXT NULL,
  requirements TEXT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'NEW',
  assignedPartnerId VARCHAR(255) NULL,
  notes TEXT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (isoStandardId) REFERENCES iso_standards(id)
);

CREATE INDEX IF NOT EXISTS idx_leads_isoStandardId ON leads(isoStandardId);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_assignedPartnerId ON leads(assignedPartnerId);

-- Function to update updatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to automatically update updatedAt
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_iso_standards_updated_at BEFORE UPDATE ON iso_standards
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clauses_updated_at BEFORE UPDATE ON clauses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_assessments_updated_at BEFORE UPDATE ON assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_answers_updated_at BEFORE UPDATE ON answers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

