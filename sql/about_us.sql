-- About Us Content Table
CREATE TABLE IF NOT EXISTS about_us (
  id SERIAL PRIMARY KEY,
  tagline VARCHAR(255),
  vision TEXT,
  mission TEXT,
  services TEXT, -- JSON array of strings
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
