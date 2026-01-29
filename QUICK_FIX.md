# Quick Fix for Database Connection

## The Problem
The `.env` file has a formatting issue - missing newline after DATABASE_URL.

## Solution

**Option 1: Fix the .env file manually**

Edit `.env` and make sure there's a blank line after DATABASE_URL:

```env
DATABASE_URL="mysql://iso_app:iso_app_password_2024@localhost:3306/iso_compliance_hub"

# NextAuth Configuration
```

**Option 2: Use root user (simpler for local dev)**

If you want to use root without password (since command line works), update `.env`:

```env
DATABASE_URL="mysql://root@127.0.0.1:3306/iso_compliance_hub"
```

Note: Using `127.0.0.1` instead of `localhost` sometimes works better with MariaDB.

**After fixing:**
1. Stop your dev server (Ctrl+C)
2. Restart: `npm run dev`
3. Try creating account again


