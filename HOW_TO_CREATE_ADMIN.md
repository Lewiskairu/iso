# How to Create an Admin User

## Quick Method: Update Existing User to Admin

The easiest way is to sign up normally, then update your role in the database.

### Step 1: Sign Up Normally

1. Go to `/auth/signup` in your browser
2. Create an account with your email and password
3. Note your email address

### Step 2: Update Role to ADMIN

Run this SQL command (replace `your-email@example.com` with your actual email):

```bash
/opt/lampp/bin/mysql -u root iso_compliance_hub
```

Then in MySQL:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
EXIT;
```

### Step 3: Sign Out and Sign In Again

1. Sign out of your account
2. Sign in again with the same credentials
3. You should now have admin access!

---

## Alternative: Create Admin User Directly

If you want to create an admin user directly in the database, you'll need to hash the password first using Node.js:

```bash
cd /opt/lampp/htdocs/iso
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('your-password-here', 12).then(hash => console.log('Hashed password:', hash));"
```

Then insert into database:
```sql
INSERT INTO users (id, email, password, name, role, createdAt, updatedAt)
VALUES (
  'admin-001',
  'admin@yourdomain.com',
  'paste-hashed-password-here',
  'Admin User',
  'ADMIN',
  NOW(),
  NOW()
);
```

---

## About Root MySQL User

**We did NOT change the root MySQL password.** 

The root user in XAMPP/MariaDB uses socket authentication (no password needed from command line), but it doesn't work with Node.js applications. That's why we created the `iso_app` database user instead.

**Root MySQL password:** Not set (uses socket auth)
**Database app user:** `iso_app` with password `iso_app_password_2024`

---

## Quick Admin Creation Script

I've created a script file: `scripts/create-admin-user.sql`

You can edit it and run:
```bash
/opt/lampp/bin/mysql -u root iso_compliance_hub < scripts/create-admin-user.sql
```

Or use the UPDATE method above (easier)!


