-- Fix column names to use quoted camelCase identifiers
-- Run this script to rename columns from lowercase to camelCase

-- Users table
ALTER TABLE users RENAME COLUMN emailverified TO "emailVerified";
ALTER TABLE users RENAME COLUMN createdat TO "createdAt";
ALTER TABLE users RENAME COLUMN updatedat TO "updatedAt";

-- Accounts table
ALTER TABLE accounts RENAME COLUMN userid TO "userId";
ALTER TABLE accounts RENAME COLUMN provideraccountid TO "providerAccountId";

-- Sessions table
ALTER TABLE sessions RENAME COLUMN sessiontoken TO "sessionToken";
ALTER TABLE sessions RENAME COLUMN userid TO "userId";

-- ISO Standards table
ALTER TABLE iso_standards RENAME COLUMN createdat TO "createdAt";
ALTER TABLE iso_standards RENAME COLUMN updatedat TO "updatedAt";

-- Clauses table
ALTER TABLE clauses RENAME COLUMN isostandardid TO "isoStandardId";
ALTER TABLE clauses RENAME COLUMN createdat TO "createdAt";
ALTER TABLE clauses RENAME COLUMN updatedat TO "updatedAt";

-- Questions table
ALTER TABLE questions RENAME COLUMN clauseid TO "clauseId";
ALTER TABLE questions RENAME COLUMN createdat TO "createdAt";
ALTER TABLE questions RENAME COLUMN updatedat TO "updatedAt";

-- Assessments table
ALTER TABLE assessments RENAME COLUMN userid TO "userId";
ALTER TABLE assessments RENAME COLUMN isostandardid TO "isoStandardId";
ALTER TABLE assessments RENAME COLUMN compliancescore TO "complianceScore";
ALTER TABLE assessments RENAME COLUMN maturitylevel TO "maturityLevel";
ALTER TABLE assessments RENAME COLUMN completedat TO "completedAt";
ALTER TABLE assessments RENAME COLUMN createdat TO "createdAt";
ALTER TABLE assessments RENAME COLUMN updatedat TO "updatedAt";

-- Answers table
ALTER TABLE answers RENAME COLUMN assessmentid TO "assessmentId";
ALTER TABLE answers RENAME COLUMN questionid TO "questionId";
ALTER TABLE answers RENAME COLUMN textvalue TO "textValue";
ALTER TABLE answers RENAME COLUMN createdat TO "createdAt";
ALTER TABLE answers RENAME COLUMN updatedat TO "updatedAt";

-- Products table
ALTER TABLE products RENAME COLUMN fileurl TO "fileUrl";
ALTER TABLE products RENAME COLUMN imageurl TO "imageUrl";
ALTER TABLE products RENAME COLUMN createdat TO "createdAt";
ALTER TABLE products RENAME COLUMN updatedat TO "updatedAt";

-- Orders table
ALTER TABLE orders RENAME COLUMN userid TO "userId";
ALTER TABLE orders RENAME COLUMN stripepaymentid TO "stripePaymentId";
ALTER TABLE orders RENAME COLUMN createdat TO "createdAt";
ALTER TABLE orders RENAME COLUMN updatedat TO "updatedAt";

-- Order Items table
ALTER TABLE order_items RENAME COLUMN orderid TO "orderId";
ALTER TABLE order_items RENAME COLUMN productid TO "productId";

-- Leads table
ALTER TABLE leads RENAME COLUMN userid TO "userId";
ALTER TABLE leads RENAME COLUMN isostandardid TO "isoStandardId";
ALTER TABLE leads RENAME COLUMN companyname TO "companyName";
ALTER TABLE leads RENAME COLUMN contactname TO "contactName";
ALTER TABLE leads RENAME COLUMN contactemail TO "contactEmail";
ALTER TABLE leads RENAME COLUMN contactphone TO "contactPhone";
ALTER TABLE leads RENAME COLUMN companysize TO "companySize";
ALTER TABLE leads RENAME COLUMN currentstatus TO "currentStatus";
ALTER TABLE leads RENAME COLUMN assignedpartnerid TO "assignedPartnerId";
ALTER TABLE leads RENAME COLUMN createdat TO "createdAt";
ALTER TABLE leads RENAME COLUMN updatedat TO "updatedAt";

-- Update indexes that reference renamed columns
DROP INDEX IF EXISTS idx_accounts_userId;
CREATE INDEX IF NOT EXISTS idx_accounts_userId ON accounts("userId");

DROP INDEX IF EXISTS idx_sessions_userId;
CREATE INDEX IF NOT EXISTS idx_sessions_userId ON sessions("userId");

DROP INDEX IF EXISTS idx_sessions_sessionToken;
CREATE INDEX IF NOT EXISTS idx_sessions_sessionToken ON sessions("sessionToken");

DROP INDEX IF EXISTS idx_clauses_isoStandard_order;
CREATE INDEX IF NOT EXISTS idx_clauses_isoStandard_order ON clauses("isoStandardId", "order");

DROP INDEX IF EXISTS idx_questions_clause_order;
CREATE INDEX IF NOT EXISTS idx_questions_clause_order ON questions("clauseId", "order");

DROP INDEX IF EXISTS idx_assessments_userId;
CREATE INDEX IF NOT EXISTS idx_assessments_userId ON assessments("userId");

DROP INDEX IF EXISTS idx_assessments_isoStandardId;
CREATE INDEX IF NOT EXISTS idx_assessments_isoStandardId ON assessments("isoStandardId");

DROP INDEX IF EXISTS idx_answers_assessmentId;
CREATE INDEX IF NOT EXISTS idx_answers_assessmentId ON answers("assessmentId");

DROP INDEX IF EXISTS idx_orders_userId;
CREATE INDEX IF NOT EXISTS idx_orders_userId ON orders("userId");

DROP INDEX IF EXISTS idx_order_items_orderId;
CREATE INDEX IF NOT EXISTS idx_order_items_orderId ON order_items("orderId");

DROP INDEX IF EXISTS idx_leads_isoStandardId;
CREATE INDEX IF NOT EXISTS idx_leads_isoStandardId ON leads("isoStandardId");

DROP INDEX IF EXISTS idx_leads_assignedPartnerId;
CREATE INDEX IF NOT EXISTS idx_leads_assignedPartnerId ON leads("assignedPartnerId");

-- Update foreign key constraints (they should auto-update, but let's verify)
-- Note: Foreign keys automatically update when column names change

-- Update unique constraints
ALTER TABLE accounts DROP CONSTRAINT IF EXISTS unique_provider_account;
ALTER TABLE accounts ADD CONSTRAINT unique_provider_account UNIQUE (provider, "providerAccountId");

ALTER TABLE answers DROP CONSTRAINT IF EXISTS unique_assessment_question;
ALTER TABLE answers ADD CONSTRAINT unique_assessment_question UNIQUE ("assessmentId", "questionId");

