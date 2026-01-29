# Dashboards Explained

Yes, there are **two separate dashboards** in the application:

## 1. User Dashboard (`/dashboard`)

**URL:** http://localhost:3000/dashboard

**Access:** All authenticated users (USER, ADMIN, PARTNER)

**Features:**
- Start new ISO assessments
- View your assessments
- Browse products/resources
- Request certification consultation
- General user functionality

**Who can access:**
- ✅ Regular users (USER role)
- ✅ Admin users (ADMIN role) - can access this too
- ✅ Partner users (PARTNER role) - can access this too

---

## 2. Admin Dashboard (`/admin`)

**URL:** http://localhost:3000/admin

**Access:** Only ADMIN role users

**Features:**
- Manage ISO standards
- Manage users and roles
- Manage products
- View leads
- View analytics
- System administration

**Who can access:**
- ✅ Admin users (ADMIN role) only
- ❌ Regular users (USER role) - redirected to `/dashboard`
- ❌ Partner users (PARTNER role) - redirected to `/dashboard`

---

## How It Works

### For Regular Users (USER role):
- After login → Redirected to `/dashboard`
- Cannot access `/admin/*` routes (middleware blocks access)
- Full access to user features

### For Admin Users (ADMIN role):
- After login → Can access both dashboards
- Can use `/dashboard` for regular user features
- Can use `/admin` for admin management features
- Full access to all features

### For Partner Users (PARTNER role):
- After login → Redirected to `/dashboard`
- Has access to `/partner/*` routes (partner-specific features)
- Cannot access `/admin/*` routes

---

## Navigation Tips

### If you're an ADMIN:

You can switch between dashboards:
- **User Dashboard:** http://localhost:3000/dashboard
- **Admin Dashboard:** http://localhost:3000/admin

### If you're a regular USER:

- **User Dashboard:** http://localhost:3000/dashboard (your main dashboard)
- Trying to access `/admin` will redirect you back to `/dashboard`

---

## Dashboard Comparison

| Feature | User Dashboard | Admin Dashboard |
|---------|---------------|-----------------|
| Start Assessments | ✅ | ❌ (use user dashboard) |
| View Your Assessments | ✅ | ❌ (use user dashboard) |
| Browse Products | ✅ | ✅ (manage in admin) |
| Manage ISO Standards | ❌ | ✅ |
| Manage Users | ❌ | ✅ |
| Manage Products | ❌ | ✅ |
| View Leads | ❌ | ✅ |
| View Analytics | ❌ | ✅ |

---

## Quick Links

- **User Dashboard:** http://localhost:3000/dashboard
- **Admin Dashboard:** http://localhost:3000/admin
- **Sign In:** http://localhost:3000/auth/signin

---

**Summary:** Yes, there are two separate dashboards. Admin users can access both, while regular users can only access the user dashboard.

