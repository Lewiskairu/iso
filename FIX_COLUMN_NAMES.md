# Fix PostgreSQL Column Names

The database tables were created with lowercase column names, but the code expects camelCase. Run this script to rename the columns:

```bash
PGPASSWORD=iso_app_password_2024 psql -U iso_app -d iso_compliance_hub -h localhost -f scripts/fix-column-names.sql
```

Or connect interactively:

```bash
sudo -u postgres psql -d iso_compliance_hub
```

Then paste the contents of `scripts/fix-column-names.sql` or run:

```bash
\i scripts/fix-column-names.sql
```

This will rename all the columns from lowercase (e.g., `createdat`) to camelCase with quotes (e.g., `"createdAt"`) to match what the code expects.

