# Database Migration Instructions

## Problem
The admin settings module expects new columns in the `site_settings` table that may not exist yet. This can cause "Failed to fetch site settings" errors.

## Solution
Run the migration script to safely add the new columns.

## Steps

### Option 1: Using psql command line

```bash
psql -U your_username -d your_database_name -f sql/migrate-settings-table.sql
```

### Option 2: Using pgAdmin or other GUI tool

1. Open your database management tool
2. Connect to your database
3. Open and execute the contents of `sql/migrate-settings-table.sql`

### Option 3: Manual SQL execution

Copy and paste the contents of `sql/migrate-settings-table.sql` into your SQL query tool and execute.

## What the Migration Does

The migration script:
1. **Safely adds new columns** (if they don't already exist):
   - `category` - Groups settings by functional area
   - `type` - Data type (string, number, boolean, json, file, text)
   - `label` - Human-readable label
   - `description` - Help text/description
   - `isPublic` - Whether setting is publicly accessible
   - `requiresRestart` - Whether setting requires server restart

2. **Creates index** on the category column

3. **Updates existing settings** with default category and type values

## Verification

After running the migration, verify it worked:

```sql
-- Check if columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'site_settings' 
ORDER BY ordinal_position;

-- You should see the new columns: category, type, label, description, isPublic, requiresRestart
```

## Notes

- The migration is **idempotent** - you can run it multiple times safely
- It won't break existing data
- Existing settings will be assigned to the 'general' category by default
- The code is backward compatible, but the new admin settings UI works best with the new columns







