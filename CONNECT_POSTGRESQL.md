# Connect to PostgreSQL

## Method 1: Use Peer Authentication (Recommended - No Password Needed)

When you're logged in as a local user, you can connect to PostgreSQL using peer authentication:

```bash
# Connect as postgres user (uses peer auth - no password needed)
sudo -u postgres psql
```

This works because PostgreSQL is configured to allow the `postgres` system user to connect as the `postgres` database user without a password (peer authentication).

## Method 2: Connect Directly to a Database

```bash
# Connect to default postgres database
sudo -u postgres psql -d postgres

# Or connect directly to your database (after creating it)
sudo -u postgres psql -d iso_compliance_hub
```

## Method 3: Set a Password for postgres User (Optional)

If you want to use password authentication, you can set a password:

```bash
# Connect using peer auth first
sudo -u postgres psql

# Then in PostgreSQL shell, set password:
ALTER USER postgres WITH PASSWORD 'your_password_here';

# Exit
\q
```

Then you can connect with:
```bash
psql -U postgres -d postgres -h localhost
# Enter the password you just set
```

## For Your Application

Your application will use the `iso_app` user (which we'll create with a password), so you don't need to set a password for the `postgres` user unless you want to.

## Quick Setup Steps

1. Connect to PostgreSQL:
   ```bash
   sudo -u postgres psql
   ```

2. Create database and user:
   ```sql
   CREATE DATABASE iso_compliance_hub;
   CREATE USER iso_app WITH PASSWORD 'iso_app_password_2024';
   GRANT ALL PRIVILEGES ON DATABASE iso_compliance_hub TO iso_app;
   \q
   ```

3. Test connection as iso_app user:
   ```bash
   psql -U iso_app -d iso_compliance_hub -h localhost
   # Password: iso_app_password_2024
   ```

