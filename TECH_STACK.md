# ISO Compliance Hub - Complete Technology Stack

## 🔧 Core Technologies

### **Programming Languages**
1. **TypeScript** - Primary language for all code
   - Type-safe JavaScript
   - Better IDE support and error catching
   - Used in: Frontend, Backend, API routes

2. **SQL** - Database queries
   - MySQL/MariaDB dialect
   - Used for: All database operations

3. **CSS/HTML** - Styling and markup
   - Via Tailwind CSS (utility classes)
   - Used for: All UI styling

---

## 🎨 Frontend Stack

### **Framework & Library**
- **Next.js 14+** - React framework
  - App Router (file-based routing)
  - Server Components & Client Components
  - API Routes (backend endpoints)
  - File: `next.config.js`

- **React 18** - UI library
  - Component-based UI
  - Hooks for state management
  - Client-side interactivity

### **Styling**
- **Tailwind CSS 3.4** - Utility-first CSS
  - Responsive design utilities
  - Dark mode support (configured)
  - File: `tailwind.config.ts`

- **shadcn/ui** - Component library
  - Built on Radix UI primitives
  - Accessible components
  - Customizable with Tailwind
  - Components: Button, Card, Dialog, etc.

- **CSS Variables** - For theming
  - Defined in `app/globals.css`
  - Light/dark mode colors

### **Form Handling**
- **React Hook Form 7.52** - Form management
  - Performance-optimized forms
  - Minimal re-renders
  - Used for: All form inputs

- **Zod 3.23** - Schema validation
  - TypeScript-first validation
  - Runtime type checking
  - Used with: React Hook Form resolvers

- **@hookform/resolvers 3.3** - Integration
  - Connects Zod with React Hook Form

### **Icons & UI Elements**
- **lucide-react 0.400** - Icon library
  - Modern, customizable icons

- **Radix UI** - Headless UI components
  - `@radix-ui/react-dialog` - Modal dialogs
  - `@radix-ui/react-dropdown-menu` - Dropdowns
  - `@radix-ui/react-label` - Form labels
  - `@radix-ui/react-select` - Select dropdowns
  - `@radix-ui/react-toast` - Toast notifications
  - `@radix-ui/react-tabs` - Tab navigation
  - `@radix-ui/react-progress` - Progress bars
  - `@radix-ui/react-slot` - Component composition

---

## 🔌 Backend Stack

### **Runtime & Framework**
- **Node.js** - JavaScript runtime
  - Server-side execution
  - File system access
  - Process management

- **Next.js API Routes** - Backend endpoints
  - RESTful API design
  - Server-side logic
  - File-based routing: `app/api/`

### **Database**
- **MySQL/MariaDB** - Relational database
  - Via XAMPP (local development)
  - Connection: Socket file (`/opt/lampp/var/mysql/mysql.sock`)

- **mysql2 3.16** - MySQL driver
  - Promise-based API
  - Connection pooling
  - Prepared statements
  - File: `lib/db.ts`

### **Authentication**
- **NextAuth.js 4.24** - Authentication
  - JWT sessions
  - OAuth providers (Google)
  - Credentials provider
  - Custom MySQL adapter
  - Files: `lib/auth.ts`, `lib/auth-custom-adapter.ts`

- **bcryptjs 2.4** - Password hashing
  - Secure password storage
  - Salt rounds: 12

---

## 📦 Additional Libraries

### **PDF Generation** (Installed, not yet used)
- **@react-pdf/renderer 3.4** - PDF creation
  - React-based PDF generation
  - Will be used for: Assessment reports

### **Payments** (Installed, not yet implemented)
- **Stripe 14.21** - Payment processing
  - Test mode keys configured
  - Will be used for: Product purchases

### **Utilities**
- **class-variance-authority 0.7** - Component variants
  - Used by: shadcn/ui components

- **clsx 2.1** - Conditional class names
  - Utility for: Dynamic CSS classes

- **tailwind-merge 2.4** - Merge Tailwind classes
  - Utility for: Combining Tailwind classes safely

- **date-fns 3.3** - Date formatting
  - Utility for: Date display and manipulation

---

## 🗄️ Database Schema

### **Technology:**
- **MySQL/MariaDB** - Database engine
- **SQL** - Query language
- **Direct MySQL queries** - No ORM (removed Prisma)

### **Schema File:**
- `sql/schema.sql` - Complete database schema

### **Tables:**
1. `users` - User accounts
2. `accounts` - OAuth accounts (NextAuth)
3. `sessions` - User sessions (NextAuth)
4. `verification_tokens` - Email verification (NextAuth)
5. `iso_standards` - ISO standards
6. `clauses` - ISO standard clauses
7. `questions` - Assessment questions
8. `assessments` - User assessments
9. `answers` - User answers
10. `products` - Digital products
11. `orders` - Purchase orders
12. `order_items` - Order line items
13. `leads` - Certification leads

---

## 🔐 Configuration Files

- **TypeScript:** `tsconfig.json`
- **Next.js:** `next.config.js`
- **Tailwind:** `tailwind.config.ts`
- **PostCSS:** `postcss.config.js`
- **ESLint:** `.eslintrc.json`
- **Environment:** `.env` / `.env.local`

---

## 📁 Project Structure

```
/opt/lampp/htdocs/iso/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (backend)
│   ├── auth/              # Auth pages
│   ├── dashboard/         # User dashboard
│   ├── assessments/       # Assessment pages
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Landing page
├── lib/                   # Utility libraries
│   ├── db.ts             # Database connection
│   ├── db-helpers.ts     # User/auth helpers
│   ├── db-helpers-assessments.ts  # Assessment helpers
│   ├── auth.ts           # NextAuth config
│   └── utils.ts          # General utilities
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── DisclaimerBanner.tsx
├── sql/                   # SQL schema
│   └── schema.sql
├── types/                 # TypeScript types
│   └── next-auth.d.ts
└── package.json          # Dependencies
```

---

## 🌐 Deployment Considerations

### **Current Setup (Local Development):**
- Database: Local MySQL (XAMPP)
- Environment: Development mode
- Authentication: JWT sessions
- File storage: Local filesystem

### **Production Considerations:**
- Database: Remote MySQL/PostgreSQL
- Environment variables: Secure secrets
- File storage: Cloud storage (S3, etc.)
- Hosting: Vercel, AWS, or self-hosted

---

## 📚 Summary

**Total Technologies:**
- **Languages:** TypeScript, SQL, CSS
- **Frameworks:** Next.js, React
- **Libraries:** 20+ npm packages
- **Database:** MySQL/MariaDB
- **Authentication:** NextAuth.js
- **Styling:** Tailwind CSS + shadcn/ui

**Development Approach:**
- Type-safe (TypeScript everywhere)
- Component-based (React)
- Server-side rendering (Next.js)
- Direct database queries (mysql2)
- Modern UI (Tailwind + shadcn/ui)


