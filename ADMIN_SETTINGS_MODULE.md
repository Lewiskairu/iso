# 🛠️ Admin Settings Module - Implementation Guide

## Overview

This document describes the comprehensive Admin Settings Module that provides a centralized control system for managing all platform configuration from a single interface.

## ✅ What Has Been Implemented

### 1. Database Schema Extension

**File:** `sql/admin-settings-schema.sql`

The `site_settings` table has been extended with:
- `category` - Groups settings by functional area
- `type` - Data type (string, number, boolean, json, file, text)
- `label` - Human-readable label
- `description` - Help text/description
- `isPublic` - Whether setting is publicly accessible
- `requiresRestart` - Whether setting requires server restart

**Settings Categories Implemented:**
1. **General** - Basic site configuration (company name, logo, favicon, language, timezone, maintenance mode)
2. **Users & Access** - Registration, roles, password rules, 2FA, session timeout
3. **Appearance & Theme** - Theme colors, fonts, border radius, button styles
4. **Inventory** - SKU format, stock thresholds, reservation timeout, audit frequency
5. **eCommerce** - Currency, tax, invoice format, order workflow, payment methods
6. **ISO Compliance** - Scoring mode, readiness thresholds, certificate validity, audit workflow
7. **Documents** - Max upload size, allowed types, storage location, versioning, retention
8. **Notifications** - Email/SMS toggles, alert thresholds, summary emails
9. **Security** - Login limits, API rate limits, password reset, audit log retention
10. **Integrations** - SMTP, SMS provider, storage provider configuration
11. **Audit Logs** - System activity viewer (UI ready, needs log implementation)

### 2. Database Helper Functions

**File:** `lib/db-helpers-settings.ts`

Enhanced with:
- `getSiteSettingsByCategory()` - Fetch settings grouped by category
- `getSiteSettingDetail()` - Get full setting details with metadata
- `setMultipleSiteSettings()` - Bulk update support
- Extended `SiteSetting` interface with new fields

### 3. API Routes

**File:** `app/api/site-settings/route.ts`

Enhanced endpoints:
- **GET** - Supports `?byCategory=true` query parameter
- **PUT** - Supports single updates (`{key, value}`) or bulk updates (`{updates: [...]}`)

### 4. UI Components

#### SettingsCategoryNav
**File:** `components/admin/SettingsCategoryNav.tsx`

Left sidebar navigation with:
- Icon-based category navigation
- Active state highlighting
- Category descriptions
- Clean, professional design

#### SettingsCategoryPanel
**File:** `components/admin/SettingsCategoryPanel.tsx`

Main settings panel with:
- Dynamic form rendering based on setting type
- File upload support with preview
- Special handling for Appearance category (Theme Customizer integration)
- Unsaved changes tracking
- Save/Reset functionality
- Error and success messaging

#### SettingInput
**File:** `components/admin/SettingInput.tsx`

Reusable input component supporting:
- String/Text inputs
- Number inputs
- Boolean checkboxes
- JSON textareas (with validation)
- File inputs with upload capability

### 5. Admin Settings Page

**File:** `app/admin/settings/page.tsx`

Complete rewrite with:
- Two-column layout (category nav + settings panel)
- Category-based navigation
- Real-time settings updates
- Bulk save functionality
- Loading and error states

## 📋 Setup Instructions

### Step 1: Apply Database Schema

Run the SQL schema file to extend the `site_settings` table and populate default settings:

```bash
# Connect to your PostgreSQL database
psql -U your_username -d your_database -f sql/admin-settings-schema.sql
```

Or via your database management tool, execute the contents of `sql/admin-settings-schema.sql`.

### Step 2: Verify Installation

1. Navigate to `/admin/settings` in your browser
2. You should see the new category-based navigation
3. Click through categories to see different settings groups

### Step 3: Test Settings

1. **General Settings:**
   - Update company name
   - Upload a logo
   - Set timezone and date format

2. **User & Access:**
   - Toggle registration
   - Adjust password requirements
   - Set session timeout

3. **Appearance:**
   - Customize theme colors (existing ThemeCustomizer)
   - Change default theme mode

4. **Other Categories:**
   - Explore and configure settings as needed

## 🎨 Design Principles

### Visual Style
- Dark-on-light professional interface
- Card-based layouts
- Clear sectioning with dividers
- Consistent spacing and typography

### Color Theme
- Primary: Indigo/Deep Blue (from theme system)
- Accent: Teal (from theme system)
- Warning: Amber
- Danger: Red
- Neutral: Slate/Gray scale

### UX Features
- ✅ Unsaved changes warning
- ✅ Save/Reset buttons
- ✅ Error and success messaging
- ✅ File upload with preview
- ✅ Real-time form updates
- ✅ Category-based organization
- ⏳ Search within settings (planned)
- ⏳ Tooltips & help text (planned)
- ⏳ Confirmation dialogs for critical changes (planned)
- ⏳ Auto-save (planned)

## 🔐 Security

- All settings endpoints require ADMIN role
- Settings are validated server-side
- File uploads restricted to admin users
- Sensitive settings (passwords, API keys) should be encrypted in the database

## 🚀 Future Enhancements

### Planned Features

1. **Audit Logs Viewer**
   - System activity logging
   - Filter by user, module, action
   - Export logs (CSV/PDF)
   - Immutable audit trail

2. **Admin Top Bar Enhancements**
   - Global search (users, products, settings)
   - Notifications badge
   - Admin profile dropdown
   - Quick actions

3. **Advanced Settings**
   - Role-based permission editor (matrix view)
   - Email template editor
   - Webhook configuration
   - API key management

4. **UX Improvements**
   - Search within settings
   - Inline validation
   - Confirmation dialogs for critical changes
   - Auto-save (where safe)
   - Change history per setting

5. **Integration Settings UI**
   - Payment gateway configuration
   - Cloud storage setup
   - External ERP/CRM API connections

## 📝 Setting Types Reference

### Supported Types

- **string** - Single-line text input
- **text** - Multi-line textarea
- **number** - Number input
- **boolean** - Checkbox (true/false)
- **json** - JSON textarea with validation
- **file** - File upload with URL input fallback

### Adding New Settings

To add a new setting:

1. Insert into `site_settings` table:
```sql
INSERT INTO site_settings (id, "key", value, "category", "type", "label", "description", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid()::text,
  'your_setting_key',
  'default_value',
  'category_name',
  'string', -- or number, boolean, json, file, text
  'Human Readable Label',
  'Description of what this setting does',
  NOW(),
  NOW()
);
```

2. The setting will automatically appear in the admin UI under its category

## 🐛 Troubleshooting

### Settings Not Appearing

- Verify database schema was applied correctly
- Check that settings have the correct `category` value
- Ensure admin user role is "ADMIN"

### Settings Not Saving

- Check browser console for errors
- Verify API endpoint is accessible
- Check server logs for database errors
- Ensure admin authentication is working

### File Uploads Not Working

- Verify `/api/upload` endpoint is accessible
- Check `public/uploads` directory exists and is writable
- Verify file size is under 5MB limit
- Check file type is allowed (images only currently)

## 📚 Related Files

- `sql/admin-settings-schema.sql` - Database schema
- `lib/db-helpers-settings.ts` - Database helper functions
- `app/api/site-settings/route.ts` - API endpoints
- `components/admin/SettingsCategoryNav.tsx` - Category navigation
- `components/admin/SettingsCategoryPanel.tsx` - Settings panel
- `components/admin/SettingInput.tsx` - Input component
- `app/admin/settings/page.tsx` - Main settings page







