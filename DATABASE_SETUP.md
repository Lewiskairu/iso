# Database Setup Guide (Direct MySQL)

Since we're using direct MySQL connection (no Prisma), follow these steps:

## Quick Setup

1. **Create the database** (if not already created):
```bash
/opt/lampp/bin/mysql -u root -e "CREATE DATABASE IF NOT EXISTS iso_compliance_hub;"
```

2. **Create `.env` file**:
```bash
cp env.example .env
```

3. **Edit `.env`** and set your DATABASE_URL:
```
DATABASE_URL="mysql://root@localhost:3306/iso_compliance_hub"
```

If your MySQL has a password:
```
DATABASE_URL="mysql://root:yourpassword@localhost:3306/iso_compliance_hub"
```

4. **Run the setup script** to create all tables:
```bash
npm run db:setup
```

This will execute the SQL schema in `sql/schema.sql` and create all necessary tables.

## Manual Setup (Alternative)

If you prefer to run SQL manually:

```bash
/opt/lampp/bin/mysql -u root iso_compliance_hub < sql/schema.sql
```

## Verify Setup

To verify tables were created:

```bash
/opt/lampp/bin/mysql -u root -e "USE iso_compliance_hub; SHOW TABLES;"
```

You should see:
- users
- accounts
- sessions
- verification_tokens
- iso_standards
- clauses
- questions
- assessments
- answers
- products
- orders
- order_items
- leads

## Connection Details

The application uses a connection pool from `mysql2` package. The connection is configured in `lib/db.ts` and reads from:
- `DATABASE_URL` environment variable (parsed)
- OR individual variables: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

## Troubleshooting

### Connection refused
- Make sure MySQL is running: `/opt/lampp/lampp status`
- Check if the port is correct (default: 3306)

### Access denied
- Verify username and password in `.env`
- If using XAMPP default, root user typically has no password

### Database doesn't exist
- Create it manually: `CREATE DATABASE iso_compliance_hub;`


