-- Pending Orders table for M-Pesa payments
-- Stores order data temporarily while waiting for M-Pesa callback

CREATE TABLE IF NOT EXISTS pending_orders (
  id VARCHAR(255) PRIMARY KEY,
  checkoutRequestID VARCHAR(255) UNIQUE NOT NULL,
  merchantRequestID VARCHAR(255) NOT NULL,
  userId VARCHAR(255) NOT NULL,
  orderItems JSONB NOT NULL, -- Store order items as JSON
  total NUMERIC(10, 2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'KES',
  phoneNumber VARCHAR(20) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, COMPLETED, FAILED, EXPIRED
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expiresAt TIMESTAMP NOT NULL, -- Orders expire after 15 minutes
  FOREIGN KEY (userId) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_pending_orders_checkout_request ON pending_orders(checkoutRequestID);
CREATE INDEX IF NOT EXISTS idx_pending_orders_user ON pending_orders(userId);
CREATE INDEX IF NOT EXISTS idx_pending_orders_status ON pending_orders(status);
CREATE INDEX IF NOT EXISTS idx_pending_orders_expires ON pending_orders(expiresAt);

