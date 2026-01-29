# Update Your Environment File

## Quick Fix Instructions

**You need to update your `.env` or `.env.local` file with the new database credentials.**

### Step 1: Edit your environment file

```bash
# Edit .env.local (or .env if that's what you're using)
nano .env.local
# or
code .env.local
```

### Step 2: Update the DATABASE_URL line

Change this:
```env
DATABASE_URL="mysql://root@localhost:3306/iso_compliance_hub"
```

To this:
```env
DATABASE_URL="mysql://iso_app:iso_app_password_2024@localhost:3306/iso_compliance_hub"
```

### Step 3: Save and restart your dev server

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

### Step 4: Test

Try creating an account again - it should work now!

---

**Note:** If you prefer a different password, you can change it:
1. In MySQL: `ALTER USER 'iso_app'@'localhost' IDENTIFIED BY 'your_new_password';`
2. Update `.env` file with the new password


