# ISO Compliance Hub

A production-ready SaaS web application for ISO self-assessment and compliance readiness analysis.

## ⚠️ Important Legal Disclaimer

**This system provides self-assessment and readiness analysis only. It does NOT provide ISO certification, which requires an independent audit by an accredited certification body.**

## Features

- ISO 9001:2015 self-assessment questionnaire
- Automated compliance scoring and gap analysis
- PDF report generation
- Digital product marketplace
- Certification lead generation
- Role-based dashboards (User, Admin, Partner)

## Tech Stack

- **Framework**: Next.js 14+ (App Router) with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Database**: PostgreSQL/MySQL with Prisma ORM
- **Authentication**: NextAuth.js (Email/Password + Google OAuth)
- **Forms**: React Hook Form + Zod validation
- **Payments**: Stripe
- **PDF**: @react-pdf/renderer

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL or MySQL database
- Stripe account (for payments)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.local.example .env.local
```

3. Update `.env.local` with your configuration:
   - Database connection string
   - NextAuth secret (generate with: `openssl rand -base64 32`)
   - Stripe keys (test mode)
   - Google OAuth credentials (optional)

4. Set up the database:
```bash
npm run db:push
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Database Schema

The application uses Prisma for database management. Key entities:

- **Users**: User accounts with role-based access
- **ISO Standards**: ISO standard definitions (9001:2015, etc.)
- **Clauses**: Standard clauses within each ISO standard
- **Questions**: Assessment questions linked to clauses
- **Assessments**: User assessment instances
- **Answers**: User responses to questions
- **Products**: Digital products for purchase
- **Orders**: Product purchase records
- **Leads**: Certification request leads for partners

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Create database migration
- `npm run db:studio` - Open Prisma Studio

## User Roles

- **USER**: Take assessments, purchase products, download reports
- **ADMIN**: Manage content, users, products, view analytics
- **PARTNER**: View and manage certification leads

## License

Private - All rights reserved


