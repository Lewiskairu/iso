-- Create a dedicated database user for the application
-- Run this in MySQL to fix the connection issue

-- Create user (change 'your_password' to a secure password)
CREATE USER IF NOT EXISTS 'iso_app'@'localhost' IDENTIFIED BY 'iso_app_password_2024';

-- Grant all privileges on the database
GRANT ALL PRIVILEGES ON iso_compliance_hub.* TO 'iso_app'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify user was created
SELECT user, host FROM mysql.user WHERE user='iso_app';


