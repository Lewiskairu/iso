# ISO Compliance Hub - Local Setup Guide

This guide will help you set up and run the ISO Compliance Hub locally on your machine.

## Prerequisites

1. **Node.js 18+** - Download from [nodejs.org](https://nodejs.org/)
2. **XAMPP MySQL** - Already installed (since you're using `/opt/lampp/htdocs/`)
3. **npm or yarn** - Comes with Node.js

## Step 1: Install Dependencies

```bash
cd /opt/lampp/htdocs/iso
npm install
```

## Step 2: Set Up Database

### 2.1 Start MySQL (XAMPP)

Start MySQL through XAMPP Control Panel, or if using command line:

```bash
sudo /opt/lampp/lampp startmysql
```

### 2.2 Create Database

Access MySQL:

```bash
/opt/lampp/bin/mysql -u root
```

Then create the database:

```sql
CREATE DATABASE iso_compliance_hub;
EXIT;
```

### 2.3 Configure Environment Variables

Copy the example environment file:

```bash
cp env.example .env.local
```

Edit `.env.local` and update the DATABASE_URL:

```env
DATABASE_URL="mysql://root@localhost:3306/iso_compliance_hub?schema=public"
```

**Note:** If your MySQL has a password, use: `mysql://root:yourpassword@localhost:3306/iso_compliance_hub?schema=public`

### 2.4 Generate Prisma Client

```bash
npm run db:generate
```

### 2.5 Push Schema to Database

This will create all tables in your database:

```bash
npm run db:push
```

**OR** use migrations (recommended for production):

```bash
npm run db:migrate
```

## Step 3: Generate NextAuth Secret

Generate a secret for NextAuth:

```bash
openssl rand -base64 32
```

Copy the output and add it to `.env.local`:

```env
NEXTAUTH_SECRET=your-generated-secret-here
```

## Step 4: Configure Stripe (Optional - for payments)

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get test API keys from [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
3. Add to `.env.local`:

```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

## Step 5: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 6: Seed Initial Data (Optional)

To add ISO 9001:2015 questions and clauses, you'll need to create a seed script or add data through Prisma Studio:

```bash
npm run db:studio
```

This opens a visual database editor where you can add:
- ISO Standards (e.g., ISO 9001:2015)
- Clauses
- Questions
- Products

## Troubleshooting

### MySQL Connection Issues

If you can't connect to MySQL:

1. Check if MySQL is running:
   ```bash
   sudo /opt/lampp/lampp status
   ```

2. Verify MySQL port (default is 3306)

3. Check MySQL user permissions:
   ```bash
   /opt/lampp/bin/mysql -u root
   ```
   ```sql
   SELECT user, host FROM mysql.user;
   ```

### Prisma Issues

If Prisma commands fail:

1. Make sure `.env.local` has correct DATABASE_URL
2. Try regenerating Prisma client:
   ```bash
   npm run db:generate
   ```
3. Check Prisma schema syntax in `prisma/schema.prisma`

### Port Already in Use

If port 3000 is already in use:

1. Kill the process:
   ```bash
   lsof -ti:3000 | xargs kill -9
   ```
2. Or change port in `package.json`:
   ```json
   "dev": "next dev -p 3001"
   ```

## Next Steps

After setup:

1. Create your first admin user (through signup or seed script)
2. Add ISO 9001:2015 standard data
3. Start building features!

## Database Management

- **View data**: `npm run db:studio`
- **Reset database**: Delete database and run `npm run db:push` again
- **Create migration**: `npm run db:migrate`
- **Update schema**: Edit `prisma/schema.prisma`, then run `npm run db:push`

## Important Notes

- Always use `.env.local` for local development (never commit it)
- Database is local - data persists between server restarts
- Stripe test mode allows testing payments without real charges
- The system is designed to be hosting-agnostic - easy to deploy later


