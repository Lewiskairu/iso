# Final Database Connection Fix

The issue is that MariaDB/MySQL authentication is not working properly with the iso_app user.

## Quick Solution: Use Root with Password

Since root works from command line, let's set a password for root and use that instead:

### Step 1: Set password for root user

```bash
/opt/lampp/bin/mysql -u root
```

Then in MySQL:
```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'root_password_2024';
ALTER USER 'root'@'127.0.0.1' IDENTIFIED BY 'root_password_2024';
FLUSH PRIVILEGES;
EXIT;
```

### Step 2: Update .env file

Edit `.env` and change DATABASE_URL to:
```env
DATABASE_URL="mysql://root:root_password_2024@127.0.0.1:3306/iso_compliance_hub"
```

### Step 3: Restart Next.js server

```bash
# Stop server (Ctrl+C)
npm run dev
```

---

## Alternative: Check if server needs restart

If you've already updated .env, make sure you've **restarted** your Next.js dev server. The connection pool caches credentials.

```bash
# Stop server (Ctrl+C)
# Then restart:
npm run dev
```


