-- Script to create an admin user or update existing user to ADMIN role
-- Run this in MySQL: /opt/lampp/bin/mysql -u root iso_compliance_hub < scripts/create-admin-user.sql

-- Option 1: Update existing user to ADMIN (change 'your-email@example.com' to your email)
UPDATE users 
SET role = 'ADMIN' 
WHERE email = 'your-email@example.com';

-- Option 2: Create a new admin user (change email and password as needed)
-- Note: You'll need to hash the password first using bcrypt with 12 rounds
-- Or use the signup API endpoint and then update the role

-- Example: Create admin user manually (password will need to be hashed)
-- INSERT INTO users (id, email, password, name, role, createdAt, updatedAt)
-- VALUES (
--   'admin-user-id-here',
--   'admin@example.com',
--   'hashed-password-here',
--   'Admin User',
--   'ADMIN',
--   NOW(),
--   NOW()
-- );


