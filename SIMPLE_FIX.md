# Simple Database Connection Fix

## New Approach: Use Individual Environment Variables

Instead of using DATABASE_URL (which has parsing issues), let's use individual variables.

### Step 1: Update your `.env` file

Add these lines to your `.env` file (you can keep DATABASE_URL or remove it):

```env
# Database Connection (use these instead of DATABASE_URL)
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=iso_app
DB_PASSWORD=iso_app_password_2024
DB_NAME=iso_compliance_hub
```

### Step 2: Test the connection

The code has been updated to use these individual variables. 

### Step 3: Restart your Next.js server

```bash
# Stop server (Ctrl+C)
npm run dev
```

---

## Alternative: Use Root User (if iso_app still doesn't work)

If you prefer to use root user, update `.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=iso_compliance_hub
```

But first make sure root can connect from Node.js by setting a password (see previous attempts).


