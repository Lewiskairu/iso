# PostgreSQL Migration Guide

This document explains the migration from MySQL to PostgreSQL for the ISO Compliance Hub application.

## Changes Made

### 1. Package Dependencies
- **Removed:** `mysql2` package
- **Added:** `pg` package (PostgreSQL driver)
- **Added:** `@types/pg` for TypeScript support

### 2. Database Connection (`lib/db.ts`)
- Switched from `mysql2/promise` to `pg` Pool
- Updated connection configuration to support `DATABASE_URL` or individual variables
- Changed default port from 3306 (MySQL) to 5432 (PostgreSQL)
- Updated transaction handling to use PostgreSQL syntax

### 3. SQL Schema (`sql/schema.postgresql.sql`)
- Converted MySQL syntax to PostgreSQL:
  - `DATETIME` → `TIMESTAMP`
  - `ENUM` columns → PostgreSQL `CREATE TYPE` with `ENUM`
  - `AUTO_INCREMENT` → PostgreSQL sequences (handled by DEFAULT)
  - `ON UPDATE CURRENT_TIMESTAMP` → PostgreSQL triggers
  - Backticks `` ` `` → Double quotes `"` for reserved words
  - `JSON` → `JSONB` (PostgreSQL's binary JSON)
  - Removed MySQL-specific `ENGINE` and `CHARSET` clauses
  - Added triggers to automatically update `updatedAt` columns

### 4. Query Placeholders
- Changed from MySQL `?` placeholders to PostgreSQL `$1, $2, $3...` placeholders
- Updated all files:
  - `lib/db-helpers.ts`
  - `lib/db-helpers-assessments.ts`
  - Dynamic queries now build numbered placeholders correctly

### 5. Reserved Words
- Wrapped PostgreSQL reserved words in double quotes:
  - `order` → `"order"`
  - `createdAt` → `"createdAt"`
  - `updatedAt` → `"updatedAt"`
  - `userId` → `"userId"`
  - etc.

### 6. Conflict Handling
- Changed `ON DUPLICATE KEY UPDATE` (MySQL) → `ON CONFLICT ... DO UPDATE` (PostgreSQL)

### 7. Setup Script
- Updated `scripts/setup-database.js` to use `pg` instead of `mysql2`
- Changed connection logic to support PostgreSQL connection strings

### 8. Environment Variables
- Updated `env.example` to use PostgreSQL connection format
- Changed default port from 3306 to 5432
- Updated connection string format to `postgresql://`

## Setup Instructions

1. **Install PostgreSQL** (if not already installed):
   ```bash
   # On Debian/Ubuntu
   sudo apt-get install postgresql postgresql-contrib
   
   # On macOS (with Homebrew)
   brew install postgresql
   brew services start postgresql
   ```

2. **Create Database and User**:
   ```bash
   # Connect to PostgreSQL as superuser
   sudo -u postgres psql
   
   # In PostgreSQL shell:
   CREATE DATABASE iso_compliance_hub;
   CREATE USER iso_app WITH PASSWORD 'your_password_here';
   GRANT ALL PRIVILEGES ON DATABASE iso_compliance_hub TO iso_app;
   \q
   ```

3. **Update Environment Variables**:
   ```bash
   cp env.example .env.local
   # Edit .env.local and set:
   DATABASE_URL="postgresql://iso_app:your_password_here@localhost:5432/iso_compliance_hub"
   ```

4. **Install Dependencies**:
   ```bash
   npm install
   ```

5. **Run Database Setup**:
   ```bash
   npm run db:setup
   ```

## Advantages of PostgreSQL

1. **Better Standards Compliance**: PostgreSQL follows SQL standards more closely
2. **No Socket Issues**: No need to deal with Unix socket paths like MySQL/MariaDB
3. **Better JSON Support**: Native JSONB type with indexing
4. **More Robust**: Better handling of concurrent connections
5. **Easier Setup**: Standard TCP/IP connection, no socket authentication hassles

## Notes

- All existing functionality remains the same
- The application logic hasn't changed, only the database layer
- Date handling is the same (PostgreSQL returns Date objects that need conversion)
- JSON fields are stored as JSONB for better performance

