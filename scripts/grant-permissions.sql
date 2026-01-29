-- Grant permissions to iso_app user
-- Run this as postgres superuser: sudo -u postgres psql -d iso_compliance_hub -f scripts/grant-permissions.sql

-- Grant schema usage and create privileges
GRANT USAGE ON SCHEMA public TO iso_app;
GRANT CREATE ON SCHEMA public TO iso_app;

-- Grant all privileges on all tables (current and future)
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO iso_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO iso_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO iso_app;

-- If tables already exist, grant privileges on them
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO iso_app;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO iso_app;

