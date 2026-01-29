# PostgreSQL Setup Instructions

## Quick Start

### 1. Install PostgreSQL (if not already installed)

Check if PostgreSQL is installed:
```bash
psql --version
```

If not installed, install it:
```bash
# On Kali Linux/Debian
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# Start PostgreSQL service (run this when you need to use the database)
sudo systemctl start postgresql

# Optional: Enable auto-start on boot (only if you want it to always run)
# sudo systemctl enable postgresql
```

### 2. Create Database and User

```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL shell, run:
CREATE DATABASE iso_compliance_hub;
CREATE USER iso_app WITH PASSWORD 'iso_app_password_2024';
GRANT ALL PRIVILEGES ON DATABASE iso_compliance_hub TO iso_app;

# Exit PostgreSQL shell
\q
```

### 3. Update Environment Variables

```bash
# Copy the example env file
cp env.example .env.local

# Edit .env.local and set your database connection:
# Option 1: Use DATABASE_URL
DATABASE_URL="postgresql://iso_app:iso_app_password_2024@localhost:5432/iso_compliance_hub"

# OR Option 2: Use individual variables
DB_HOST=localhost
DB_PORT=5432
DB_USER=iso_app
DB_PASSWORD=iso_app_password_2024
DB_NAME=iso_compliance_hub
```

### 4. Install Dependencies

```bash
npm install
```

This will install the `pg` package (PostgreSQL driver) instead of `mysql2`.

### 5. Setup Database Schema

```bash
npm run db:setup
```

This will create all tables in your PostgreSQL database.

### 6. Start the Application

```bash
npm run dev
```

## Testing the Connection

You can test the connection manually:

```bash
psql -U iso_app -d iso_compliance_hub -h localhost
# Enter password when prompted: iso_app_password_2024

# In PostgreSQL shell:
\dt  # List all tables
\q   # Exit
```

## Troubleshooting

### Connection Refused
- Make sure PostgreSQL is running: `sudo systemctl status postgresql`
- Check if PostgreSQL is listening on port 5432: `sudo netstat -tlnp | grep 5432`

### Authentication Failed
- Double-check the password in `.env.local`
- Verify the user exists: `sudo -u postgres psql -c "\du"`
- Reset password if needed: `sudo -u postgres psql -c "ALTER USER iso_app WITH PASSWORD 'new_password';"`

### Database Does Not Exist
- Create it: `sudo -u postgres createdb iso_compliance_hub`
- Grant privileges: `sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE iso_compliance_hub TO iso_app;"`

## Advantages Over MySQL/XAMPP

✅ No socket authentication issues
✅ Standard TCP/IP connection
✅ Better JSON support (JSONB)
✅ More reliable for Node.js applications
✅ Better error messages
✅ No need for XAMPP/MariaDB complications
✅ Can start/stop manually as needed (saves resources)

