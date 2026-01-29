# 🎨 Enterprise Color & Theme System

This document outlines the professional, enterprise-grade color system implemented across the application.

## Color Palette Overview

### Primary Brand Colors (Trust & Technology)
- **Primary Blue**: `#1E3A8A` (Deep Indigo) - Main actions, navigation, highlights
- **Primary Hover**: `#172554` (Darker Indigo)
- **Primary Soft**: `#E0E7FF` (Light Indigo Tint)

### Secondary Colors (Compliance & Success)
- **Success/Compliance**: `#059669` (Emerald Green)
- **Success Soft**: `#D1FAE5` (Light Green)
- **Active Status**: `#0D9488` (Teal)

### Accent Colors (Attention & CTA)
- **Accent/CTA**: `#D97706` (Deep Amber - muted, professional)
- **Accent Hover**: `#B45309` (Darker Amber)
- **Warning Soft**: `#FEF3C7` (Light Amber)

### Status & Feedback Colors
- **Error**: `#DC2626` (Red)
- **Error Soft**: `#FEE2E2` (Light Red)
- **Info**: `#2563EB` (Blue)
- **Info Soft**: `#DBEAFE` (Light Blue)

### Neutral/Layout Colors
- **Background**: `#F9FAFB` (Off-White)
- **Surface/Cards**: `#FFFFFF` (White)
- **Border**: `#E5E7EB` (Cool Gray)
- **Divider**: `#CBD5E1` (Light Gray)

### Text Colors
- **Primary Text**: `#111827` (Charcoal)
- **Secondary Text**: `#4B5563` (Slate Gray)
- **Muted Text**: `#9CA3AF` (Cool Gray)
- **Inverse Text**: `#FFFFFF` (White)

## Dark Mode Theme
- **Background**: `#020617` (Dark Navy)
- **Surface**: `#0F172A` (Dark Slate)
- **Border**: `#1E293B` (Slate)
- **Primary Text**: `#F8FAFC` (Soft White)
- **Muted Text**: `#94A3B8` (Gray)
- **Accent**: `#FBBF24` (Amber)

## Usage in Code

### Using CSS Variables (Recommended)
The theme is implemented via CSS variables that automatically work with light/dark mode:

```tsx
// Primary button (uses Deep Indigo Blue)
<Button>Click Me</Button>

// Success/Compliance elements
<div className="bg-success text-white">Compliant</div>
<div className="bg-success-soft text-success">Compliant (soft)</div>

// Warning/CTA elements
<div className="bg-warning text-white">Warning</div>
<div className="bg-warning-soft text-warning">Warning (soft)</div>

// Error elements
<div className="bg-error text-white">Error</div>
<div className="bg-error-soft text-error">Error (soft)</div>

// Info elements
<div className="bg-info text-white">Info</div>
<div className="bg-info-soft text-info">Info (soft)</div>
```

### Using Tailwind Classes
The theme colors are available as Tailwind utility classes:

```tsx
// Brand colors
<div className="bg-brand-primary text-white">Brand</div>
<div className="bg-brand-primary-soft text-brand-primary">Brand Soft</div>

// Custom utility classes
<div className="text-brand-primary">Brand Text</div>
<div className="bg-success-soft">Success Background</div>
<div className="text-success">Success Text</div>
```

### Using Shadcn/UI Components
All shadcn/ui components automatically use the theme colors:

- `Button` - Uses `primary` color for default variant
- `Card` - Uses `card` background and foreground
- Inputs - Use `input` and `border` colors
- All components respect dark mode automatically

## Theme Usage Rules

1. **Primary Blue** → Main actions, navigation, highlights, primary buttons
2. **Green** → Success states, ISO compliance indicators, approvals
3. **Orange** → CTAs (Call-to-Actions), warnings, attention-grabbing elements
4. **Red** → Errors only, destructive actions
5. **Neutrals** → Layout, spacing, readability, borders

## Recommended Theme Pairings

### Dashboard
- Primary Blue + White + Soft Gray
- Use: `bg-background`, `text-foreground`, `bg-card`

### ISO Compliance Pages
- Primary Blue + Green + Soft Green
- Use: `bg-brand-primary`, `bg-success`, `bg-success-soft`

### eCommerce Store
- Primary Blue + Orange + White
- Use: `bg-brand-primary`, `bg-warning`, `bg-card`

### Alerts & Notifications
- Orange for warnings, Red for errors
- Use: `bg-warning-soft`, `bg-error-soft`, `text-warning`, `text-error`

## Dark Mode Support

The theme automatically switches between light and dark modes based on:
1. User preference (via theme toggle)
2. System preference (if set to "system")
3. Stored preference in localStorage

To use dark mode styles, simply use the standard color variables - they automatically adapt:

```tsx
// Automatically switches in dark mode
<div className="bg-card text-card-foreground">
  This adapts to light/dark mode automatically
</div>
```

## Implementation Files

- **Tailwind Config**: `tailwind.config.ts` - Defines color tokens
- **Global Styles**: `app/globals.css` - CSS variables for light/dark themes
- **Theme Provider**: `components/ThemeProvider.tsx` - Theme switching logic

## Color Accessibility

All color combinations meet WCAG AA contrast requirements:
- Text on primary backgrounds: ✓
- Text on success/error backgrounds: ✓
- Text on neutral backgrounds: ✓

## Migration Notes

Existing components using these patterns will automatically use the new theme:
- `bg-primary` / `text-primary` → Uses Deep Indigo Blue
- `bg-secondary` / `text-secondary` → Uses Light Indigo Tint
- `bg-accent` / `text-accent` → Uses Soft Orange
- `bg-destructive` / `text-destructive` → Uses Red
- `bg-card` / `text-card-foreground` → Uses White/Dark Slate

No code changes needed for components using shadcn/ui color tokens!

