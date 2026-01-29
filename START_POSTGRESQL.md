# Start PostgreSQL Service

PostgreSQL is installed but not running. Here's how to start it:

## Quick Start Commands

Run these commands in your terminal:

```bash
# 1. Start PostgreSQL service (required - run this when you need to use the database)
sudo systemctl start postgresql

# 2. Check if PostgreSQL is running
sudo systemctl status postgresql
```

### Optional: Enable Auto-Start on Boot

**You don't need to enable auto-start.** It's completely optional:

- **Skip auto-start** if you want to save resources and only start PostgreSQL when needed (recommended for development)
- **Enable auto-start** if you want PostgreSQL to always be available (useful for production or if you use it frequently)

```bash
# Only run this if you want PostgreSQL to start automatically on boot
sudo systemctl enable postgresql

# To disable auto-start later (if you change your mind)
sudo systemctl disable postgresql
```

## Alternative: Start PostgreSQL Manually

If systemctl doesn't work, you can try:

```bash
# Check PostgreSQL version and location
which psql
psql --version

# Try to start PostgreSQL manually (method depends on installation)
sudo service postgresql start

# Or if installed from source, you might need:
sudo -u postgres /usr/lib/postgresql/18/bin/pg_ctl -D /var/lib/postgresql/18/main -l logfile start
```

## Verify PostgreSQL is Running

After starting, verify it's working:

```bash
# Test connection (should prompt for password or use default socket)
psql -U postgres -d postgres

# Or check if it's listening on port 5432
sudo netstat -tlnp | grep 5432
# or
sudo ss -tlnp | grep 5432
```

## Create Database and User

Once PostgreSQL is running, create the database:

```bash
# Switch to postgres user and access PostgreSQL
sudo -u postgres psql
```

Then in PostgreSQL shell, run:

```sql
-- Create database
CREATE DATABASE iso_compliance_hub;

-- Create user
CREATE USER iso_app WITH PASSWORD 'iso_app_password_2024';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE iso_compliance_hub TO iso_app;

-- Exit PostgreSQL
\q
```

## If PostgreSQL Still Won't Start

If you get errors starting PostgreSQL:

1. **Check logs:**
   ```bash
   sudo journalctl -u postgresql -n 50
   # or
   sudo tail -f /var/log/postgresql/postgresql-18-main.log
   ```

2. **Check if port 5432 is already in use:**
   ```bash
   sudo lsof -i :5432
   ```

3. **Reinstall PostgreSQL (if needed):**
   ```bash
   sudo apt-get update
   sudo apt-get install --reinstall postgresql postgresql-contrib
   ```

## Daily Usage (Manual Start/Stop)

Since we're not enabling auto-start, you'll start PostgreSQL manually when needed:

```bash
# When you start working on the project:
sudo systemctl start postgresql

# Work on your project
npm run dev

# When you're done (optional - to save resources):
sudo systemctl stop postgresql
```

## After PostgreSQL is Running

1. Update `.env.local`:
   ```bash
   DATABASE_URL="postgresql://iso_app:iso_app_password_2024@localhost:5432/iso_compliance_hub"
   ```

2. Run database setup:
   ```bash
   npm run db:setup
   ```

3. Start your application:
   ```bash
   npm run dev
   ```

## Why Manual Start is Better for Development

- **Saves resources**: PostgreSQL uses ~50-200MB RAM even when idle
- **More control**: You start it only when you need it
- **Still easy**: Just one command: `sudo systemctl start postgresql`

