# Rebuild & Deployment Guide

## Automated Rebuild Process

The `rebuild.sh` script automatically handles:
1. ✅ Syncing uploaded files from standalone to source
2. ✅ Building the Next.js application
3. ✅ Copying static assets
4. ✅ Copying public directory (including uploads)

## Usage

### Method 1: Using npm script (Recommended)
```bash
npm run rebuild
```

### Method 2: Direct script execution
```bash
./rebuild.sh
```

## When to Rebuild

You need to rebuild when you make changes to:
- ✅ React components (`.tsx`, `.jsx` files)
- ✅ Pages in the `app/` directory
- ✅ Server-side code
- ✅ Styles (CSS, Tailwind)
- ✅ Configuration files

You **DO NOT** need to rebuild for:
- ❌ Database content changes (settings, products, etc.)
- ❌ File uploads (images, documents)

## Complete Deployment Workflow

```bash
# 1. Make your code changes
# 2. Run rebuild script
npm run rebuild

# 3. Restart the server
# Stop current server: Ctrl+C
npm start
```

## Development vs Production

### Development Mode (Instant Changes)
```bash
npm run dev
```
- Changes apply instantly (hot reload)
- Slower performance
- Better for development
- Runs on port 3000

### Production Mode (Requires Rebuild)
```bash
npm run rebuild  # After making changes
npm start
```
- Faster performance
- Requires rebuild for changes
- Better for production
- Runs on port 3000

## Upload File Management

### How Uploads Work
- When running `npm start`, uploads go to `.next/standalone/public/uploads/`
- The rebuild script automatically syncs these back to `public/uploads/`
- After rebuild, they're copied back to standalone

### Manual Upload Sync (if needed)
```bash
# Copy uploads from standalone to source
cp -r .next/standalone/public/uploads/* public/uploads/
```

## Troubleshooting

### Images not showing after upload
1. Run `npm run rebuild`
2. Restart server with `npm start`

### Build fails
1. Check for syntax errors in your code
2. Run `npm run lint` to check for issues
3. Check the error message in the terminal

### Server won't start
1. Make sure port 3000 is not in use
2. Check `.env` file exists and has correct database credentials
3. Verify PostgreSQL is running

## Quick Reference

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server (hot reload) |
| `npm run build` | Build for production (manual) |
| `npm run rebuild` | **Build + sync uploads + copy assets** |
| `npm start` | Start production server |
| `npm run lint` | Check code for errors |

## File Locations

- **Source uploads**: `public/uploads/`
- **Standalone uploads**: `.next/standalone/public/uploads/`
- **Static assets**: `.next/static/` → `.next/standalone/.next/static/`
- **Build output**: `.next/standalone/`
