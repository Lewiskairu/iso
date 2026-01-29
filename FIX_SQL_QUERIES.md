# SQL Query Fixes for PostgreSQL

Several files still need to be updated to use PostgreSQL syntax (quoted column names and $1, $2 placeholders instead of ?).

## Fixed Files ✅
- `app/products/page.tsx` - Fixed `imageUrl` and `createdAt` column names
- `app/admin/products/page.tsx` - Fixed `createdAt` column name
- `app/admin/leads/page.tsx` - Fixed camelCase column names
- `app/partner/leads/page.tsx` - Fixed camelCase column names and placeholders
- `app/partner/page.tsx` - Fixed camelCase column names and placeholders
- `app/api/certification/request/route.ts` - Already fixed with PostgreSQL syntax

## Remaining Issues

The webpack module error (`Cannot find module './276.js'`) is a Next.js cache issue. Clearing `.next` directory should fix it:

```bash
rm -rf .next
npm run dev
```

If the error persists, try:
```bash
rm -rf .next node_modules/.cache
npm run dev
```

## Column Name Reference

When writing SQL queries, remember to use quoted column names for camelCase:
- `createdAt` → `"createdAt"`
- `updatedAt` → `"updatedAt"`
- `userId` → `"userId"`
- `isoStandardId` → `"isoStandardId"`
- `companyName` → `"companyName"`
- `contactName` → `"contactName"`
- `contactEmail` → `"contactEmail"`
- `contactPhone` → `"contactPhone"`
- `companySize` → `"companySize"`
- `currentStatus` → `"currentStatus"`
- `assignedPartnerId` → `"assignedPartnerId"`
- `imageUrl` → `"imageUrl"`
- `fileUrl` → `"fileUrl"`
- `order` → `"order"` (reserved word)
- `sessionToken` → `"sessionToken"`
- `providerAccountId` → `"providerAccountId"`
- etc.

## Placeholder Syntax

PostgreSQL uses numbered placeholders:
- MySQL: `?` (single placeholder)
- PostgreSQL: `$1`, `$2`, `$3`, etc. (numbered placeholders)


