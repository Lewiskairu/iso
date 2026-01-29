-- Category Recommendations Table
CREATE TABLE IF NOT EXISTS product_category_recommendations (
  id SERIAL PRIMARY KEY,
  product_id VARCHAR(255) NOT NULL,
  category_id VARCHAR(255) NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(product_id, category_id)
);

-- Index for fast lookup
CREATE INDEX IF NOT EXISTS idx_product_category_recommendations_product ON product_category_recommendations(product_id);
CREATE INDEX IF NOT EXISTS idx_product_category_recommendations_category ON product_category_recommendations(category_id);
