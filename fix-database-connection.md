# Fix Database Connection Issue

## Problem
Getting "Access denied for user 'root'@'localhost'" error when creating accounts.

## Solution

You have two options:

### Option 1: Create a Dedicated Database User (Recommended)

1. **Run this SQL command in MySQL:**
```bash
/opt/lampp/bin/mysql -u root
```

Then in MySQL:
```sql
CREATE USER 'iso_app'@'localhost' IDENTIFIED BY 'iso_app_password_2024';
GRANT ALL PRIVILEGES ON iso_compliance_hub.* TO 'iso_app'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

2. **Update your `.env` or `.env.local` file:**
```env
DATABASE_URL="mysql://iso_app:iso_app_password_2024@localhost:3306/iso_compliance_hub"
```

### Option 2: Enable Password for Root User

If you prefer to use root (less secure for production):

```bash
/opt/lampp/bin/mysql -u root
```

Then in MySQL:
```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'your_secure_password';
FLUSH PRIVILEGES;
EXIT;
```

Then update `.env`:
```env
DATABASE_URL="mysql://root:your_secure_password@localhost:3306/iso_compliance_hub"
```

## Quick Fix Script

I've created a SQL file you can run:

```bash
/opt/lampp/bin/mysql -u root < scripts/create-db-user.sql
```

Then update your `.env` file with the new credentials.

## After Fixing

Restart your Next.js development server:
```bash
npm run dev
```

Then try creating an account again.


