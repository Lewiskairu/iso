# Fix PostgreSQL Permissions

The `iso_app` user needs permissions to create tables in the database. Run this command:

```bash
sudo -u postgres psql -d iso_compliance_hub -c "GRANT ALL PRIVILEGES ON DATABASE iso_compliance_hub TO iso_app; GRANT USAGE ON SCHEMA public TO iso_app; GRANT CREATE ON SCHEMA public TO iso_app; ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO iso_app; ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO iso_app; ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO iso_app;"
```

Or connect interactively:

```bash
sudo -u postgres psql -d iso_compliance_hub
```

Then run:

```sql
GRANT ALL PRIVILEGES ON DATABASE iso_compliance_hub TO iso_app;
GRANT USAGE ON SCHEMA public TO iso_app;
GRANT CREATE ON SCHEMA public TO iso_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO iso_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO iso_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO iso_app;
\q
```

After granting permissions, run the database setup again:

```bash
npm run db:setup
```

