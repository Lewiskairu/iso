-- Nominations table
CREATE TABLE IF NOT EXISTS nominations (
  id VARCHAR(255) PRIMARY KEY,
  "nominatorName" VARCHAR(255) NOT NULL,
  "nominatorEmail" VARCHAR(255) NOT NULL,
  "nomineeName" VARCHAR(255) NOT NULL,
  "nomineeEmail" VARCHAR(255) NULL,
  "nominationType" VARCHAR(50) NOT NULL, -- 'ORGANIZATION', 'LEADER', 'OTHER'
  reason TEXT NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'NEW',
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_nominations_status ON nominations(status);
CREATE INDEX IF NOT EXISTS idx_nominations_email ON nominations("nominatorEmail");

CREATE TRIGGER update_nominations_updated_at BEFORE UPDATE ON nominations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
