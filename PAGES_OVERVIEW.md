# ISO Compliance Hub - Pages & Technologies Overview

## 🛠️ Technologies & Languages Used

### **Frontend:**
- **TypeScript** - Type-safe JavaScript
- **React** - UI library
- **Next.js 14+** - React framework with App Router
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - UI component library (built on Radix UI)
- **React Hook Form** - Form management
- **Zod** - Schema validation

### **Backend:**
- **Next.js API Routes** - Server-side API endpoints
- **TypeScript** - Type-safe server code
- **Node.js** - JavaScript runtime

### **Database:**
- **MySQL/MariaDB** - Relational database (via XAMPP)
- **mysql2** - Node.js MySQL driver
- **SQL** - Database queries

### **Authentication:**
- **NextAuth.js** - Authentication library
- **bcryptjs** - Password hashing

### **Other:**
- **@react-pdf/renderer** - PDF generation (installed, not yet used)
- **Stripe** - Payment processing (installed, not yet implemented)

---

## 📄 Current Pages Structure

### **Public Pages (No Auth Required)**

#### 1. Landing Page
- **Path:** `/` (home page)
- **File:** `app/page.tsx`
- **Purpose:** Welcome page with disclaimer, feature overview
- **Status:** ✅ Complete
- **Features:**
  - ISO certification disclaimer
  - Feature highlights
  - Links to sign up/sign in

---

### **Authentication Pages (No Auth Required)**

#### 2. Sign In Page
- **Path:** `/auth/signin`
- **File:** `app/auth/signin/page.tsx`
- **Purpose:** User login
- **Status:** ✅ Complete
- **Features:**
  - Email/password login
  - Google OAuth (if configured)
  - Link to sign up
  - Disclaimer banner

#### 3. Sign Up Page
- **Path:** `/auth/signup`
- **File:** `app/auth/signup/page.tsx`
- **Purpose:** Create new user account
- **Status:** ✅ Complete
- **Features:**
  - Email, password, name fields
  - Password confirmation
  - Auto-sign in after registration
  - Disclaimer banner

---

### **User Pages (Auth Required - USER role)**

#### 4. Dashboard
- **Path:** `/dashboard`
- **File:** `app/dashboard/page.tsx`
- **Purpose:** User's main dashboard
- **Status:** ✅ Complete (basic version)
- **Features:**
  - Welcome message
  - Quick actions:
    - Start new assessment
    - View assessments
    - Browse products
    - Request certification consultation
  - Disclaimer banner

#### 5. Assessments List
- **Path:** `/assessments`
- **File:** `app/assessments/page.tsx`
- **Purpose:** List all user's assessments
- **Status:** ✅ Complete
- **Features:**
  - View all assessments
  - See status (IN_PROGRESS, COMPLETED, ARCHIVED)
  - See compliance scores
  - See maturity levels
  - Create new assessment button
  - Disclaimer banner

#### 6. New Assessment
- **Path:** `/assessments/new`
- **File:** `app/assessments/new/page.tsx`
- **Purpose:** Create a new assessment (select ISO standard)
- **Status:** ✅ Complete
- **Features:**
  - List available ISO standards
  - Create new assessment
  - Redirect to assessment questionnaire
  - Disclaimer banner

#### 7. Assessment Questionnaire ⚠️
- **Path:** `/assessments/[id]`
- **File:** `app/assessments/[id]/page.tsx`
- **Purpose:** Multi-step questionnaire to answer ISO questions
- **Status:** ❌ **NOT YET CREATED** (Priority: Build this next!)
- **Needed Features:**
  - Clause-based navigation
  - Question types (Yes/No, Scale, Multiple Choice, Text)
  - Auto-save answers
  - Progress tracking
  - Submit/complete assessment
  - Disclaimer banner

#### 8. Assessment Results ⚠️
- **Path:** `/assessments/[id]/results`
- **File:** `app/assessments/[id]/results/page.tsx`
- **Purpose:** View assessment results, scores, gaps, recommendations
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - Compliance score display
  - Maturity level
  - Strengths & gaps analysis
  - Recommendations
  - Download PDF report button
  - Disclaimer banner

#### 9. Products/Marketplace ⚠️
- **Path:** `/products`
- **File:** `app/products/page.tsx`
- **Purpose:** Browse and purchase digital products
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - Product listing
  - Product details
  - Stripe checkout
  - Purchase history

#### 10. Certification Request ⚠️
- **Path:** `/certification/request`
- **File:** `app/certification/request/page.tsx`
- **Purpose:** Submit certification consultation request
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - Company information form
  - Contact details
  - ISO standard selection
  - Requirements description
  - Submit lead to partners

---

### **Admin Pages (Auth Required - ADMIN role)**

#### 11. Admin Dashboard ⚠️
- **Path:** `/admin`
- **File:** `app/admin/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - Overview statistics
  - Recent activity
  - Quick actions
  - Links to management sections

#### 12. Manage ISO Standards ⚠️
- **Path:** `/admin/standards`
- **File:** `app/admin/standards/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - List all ISO standards
  - Add/edit/delete standards
  - Activate/deactivate standards

#### 13. Manage Clauses ⚠️
- **Path:** `/admin/standards/[id]/clauses`
- **File:** `app/admin/standards/[id]/clauses/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - List clauses for a standard
  - Add/edit/delete clauses
  - Set clause weights
  - Reorder clauses

#### 14. Manage Questions ⚠️
- **Path:** `/admin/clauses/[id]/questions`
- **File:** `app/admin/clauses/[id]/questions/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - List questions for a clause
  - Add/edit/delete questions
  - Set question type (Yes/No, Scale, Multiple Choice, Text)
  - Set question weights
  - Reorder questions

#### 15. Manage Users ⚠️
- **Path:** `/admin/users`
- **File:** `app/admin/users/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - List all users
  - View user details
  - Change user roles
  - Deactivate users

#### 16. Manage Products ⚠️
- **Path:** `/admin/products`
- **File:** `app/admin/products/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - List all products
  - Add/edit/delete products
  - Upload product files
  - Set pricing
  - Activate/deactivate products

#### 17. View Leads ⚠️
- **Path:** `/admin/leads`
- **File:** `app/admin/leads/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - List all certification leads
  - Filter by status
  - Assign to partners
  - View lead details
  - Update lead status

#### 18. Analytics/Reports ⚠️
- **Path:** `/admin/analytics`
- **File:** `app/admin/analytics/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - User statistics
  - Assessment statistics
  - Product sales
  - Lead conversion rates

---

### **Partner Pages (Auth Required - PARTNER role)**

#### 19. Partner Dashboard ⚠️
- **Path:** `/partner`
- **File:** `app/partner/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - Overview of assigned leads
  - Recent leads
  - Quick stats

#### 20. Partner Leads ⚠️
- **Path:** `/partner/leads`
- **File:** `app/partner/leads/page.tsx`
- **Status:** ❌ **NOT YET CREATED**
- **Needed Features:**
  - List assigned leads
  - Filter by status
  - View lead details
  - Update lead status
  - Add notes

---

### **API Routes (Backend Endpoints)**

All API routes are in `app/api/` directory:

#### Authentication APIs
- ✅ `POST /api/auth/signup` - Create user account
- ✅ `GET/POST /api/auth/[...nextauth]` - NextAuth endpoints

#### Assessment APIs
- ✅ `GET /api/assessments` - List user's assessments
- ✅ `POST /api/assessments` - Create new assessment
- ✅ `GET /api/assessments/[id]` - Get assessment details
- ✅ `PATCH /api/assessments/[id]` - Update assessment
- ✅ `POST /api/assessments/[id]/answers` - Save answer
- ✅ `GET /api/assessments/[id]/answers` - Get all answers

#### ISO Standards APIs
- ✅ `GET /api/iso-standards` - List all ISO standards
- ✅ `GET /api/iso-standards/[id]/clauses` - Get clauses and questions

#### Missing APIs (Need to Create)
- ❌ Admin APIs for managing content
- ❌ Product APIs for marketplace
- ❌ Lead management APIs
- ❌ Scoring/analysis APIs
- ❌ PDF generation API

---

## 📊 Summary

### **Completed Pages:** 6/20 (30%)
- Landing page
- Sign in/Sign up
- User dashboard
- Assessments list
- New assessment

### **Missing Critical Pages:** 14/20 (70%)
- Assessment questionnaire (PRIORITY #1)
- Assessment results
- Admin pages (8 pages)
- Partner pages (2 pages)
- Products/Marketplace
- Certification request

### **Technologies Summary:**
- **Languages:** TypeScript (primary), SQL, CSS/HTML
- **Framework:** Next.js 14 (App Router)
- **UI:** React + Tailwind CSS + shadcn/ui
- **Database:** MySQL/MariaDB with mysql2
- **Auth:** NextAuth.js
- **Forms:** React Hook Form + Zod
- **Payments:** Stripe (not yet implemented)
- **PDF:** @react-pdf/renderer (not yet used)

---

## 🎯 Next Priorities

1. **Build Assessment Questionnaire** (`/assessments/[id]`) - Core feature!
2. **Build Scoring Engine** - Calculate compliance scores
3. **Build Results Page** - Show scores, gaps, recommendations
4. **Build Admin Dashboard** - Start with ISO content management
5. **Build PDF Report Generation** - Generate downloadable reports


