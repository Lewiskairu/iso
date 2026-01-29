# Layout Components - Header, Sidebar, and Footer

## ✅ What Was Created

### 1. Database Table
- **`site_settings`** table to store:
  - `company_name` - Company name displayed in header
  - `company_logo` - Logo image URL/path
  - `footer_text` - Footer copyright text

### 2. Components Created

#### Header (`components/layout/Header.tsx`)
- Displays company logo and name (from database settings)
- Shows navigation links (Dashboard, Admin for admins)
- Sign in/Sign up buttons for unauthenticated users
- Sign out button for authenticated users
- Hidden on `/auth/*` pages
- Sticky header that stays at top when scrolling

#### Sidebar (`components/layout/Sidebar.tsx`)
- Navigation sidebar for authenticated users
- **User Navigation** (for regular pages):
  - Dashboard
  - Assessments
  - Products
  - Certification Request
- **Admin Navigation** (for `/admin/*` pages):
  - Dashboard
  - ISO Standards
  - Users
  - Products
  - Leads
  - Analytics
  - Settings (NEW - for managing site settings)
- Only visible to authenticated users
- Auto-hides on auth pages and landing page
- Active link highlighting

#### Footer (`components/layout/Footer.tsx`)
- Displays footer text from database settings
- Quick links: Home, Products, Contact
- Always visible (except on auth pages)

### 3. Admin Settings Page
- **Route:** `/admin/settings`
- **Purpose:** Manage site-wide settings
- **Features:**
  - Update company name
  - Update company logo (image URL)
  - Update footer text
  - Live preview of logo
  - Changes apply immediately

### 4. API Routes
- **GET `/api/site-settings`** - Fetch all site settings
- **PUT `/api/site-settings`** - Update a setting (Admin only)

## 🎨 How It Works

### Layout Structure

```
┌─────────────────────────────────────┐
│           Header (sticky)           │
├──────────┬──────────────────────────┤
│          │                          │
│ Sidebar  │      Main Content        │
│ (if auth)│      (children)          │
│          │                          │
├──────────┴──────────────────────────┤
│              Footer                 │
└─────────────────────────────────────┘
```

### Conditional Rendering

- **Header:** Shows on all pages except `/auth/*`
- **Sidebar:** Only shows for authenticated users
- **Footer:** Shows on all pages (components handle their own conditional logic)

## 📝 Usage

### For Users

1. **Regular users** see:
   - Header with company name/logo
   - Sidebar with user navigation when logged in
   - Footer with copyright text

2. **Admin users** see:
   - Header with company name/logo
   - Sidebar with admin navigation when on `/admin/*` pages
   - Sidebar with user navigation when on regular pages
   - Footer with copyright text
   - Can access `/admin/settings` to update company branding

### For Admins (Managing Settings)

1. Go to: `/admin/settings`
2. Update:
   - **Company Name:** Text displayed in header
   - **Company Logo:** Image URL (e.g., `/logo.png` or full URL)
   - **Footer Text:** Copyright text displayed in footer
3. Click "Save" for each setting
4. Page will reload to show changes immediately

## 🔧 Technical Details

### Database Helpers
- `lib/db-helpers-settings.ts` - Functions to get/update site settings
- `getSiteSettingsForDisplay()` - Returns formatted settings object

### Components Structure
- Server components fetch settings from database
- Client components handle interactivity (HeaderClient, Sidebar)
- Layout integrates all components

### Default Settings
Default values are inserted when the `site_settings` table is created:
- `company_name`: "ISO Compliance Hub"
- `company_logo`: "/logo.png"
- `footer_text`: "© 2024 ISO Compliance Hub. All rights reserved."

## 🎯 Next Steps

To use a custom logo:
1. Upload your logo to the `public` folder (e.g., `public/logo.png`)
2. Go to `/admin/settings`
3. Update "Company Logo" field with the path (e.g., `/logo.png`)
4. Save

Or use a full URL:
- Enter a full image URL like `https://example.com/logo.png`

## 📍 Files Created/Modified

**New Files:**
- `sql/site-settings.sql` - Database schema
- `lib/db-helpers-settings.ts` - Database helper functions
- `components/layout/Header.tsx` - Server component wrapper
- `components/layout/HeaderClient.tsx` - Client header component
- `components/layout/Sidebar.tsx` - Sidebar navigation
- `components/layout/Footer.tsx` - Footer component
- `components/layout/AppLayout.tsx` - Layout wrapper (not currently used)
- `app/api/site-settings/route.ts` - API routes
- `app/admin/settings/page.tsx` - Admin settings page

**Modified Files:**
- `app/layout.tsx` - Added Header, Sidebar, Footer to root layout

## ⚠️ Notes

- Logo image path should be relative to `/public` folder or a full URL
- If logo doesn't exist, only the company name is shown
- Sidebar automatically switches between user/admin navigation based on current page
- All settings are stored in PostgreSQL `site_settings` table

