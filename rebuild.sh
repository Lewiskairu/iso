#!/bin/bash
# Helper script to rebuild and deploy standalone server
# This script handles the complete rebuild process including syncing uploads and copying assets

echo "🔄 Syncing uploaded files from standalone to source..."
if [ -d ".next/standalone/public/uploads" ]; then
  mkdir -p public/uploads
  cp -r .next/standalone/public/uploads/* public/uploads/ 2>/dev/null || true
  echo "✅ Uploads synced"
else
  echo "ℹ️  No uploads directory found in standalone (this is normal on first build)"
fi

echo ""
echo "🔨 Building Next.js application..."
npm run build

if [ $? -ne 0 ]; then
  echo "❌ Build failed!"
  exit 1
fi

echo ""
echo "📦 Copying static assets..."
cp -r .next/static .next/standalone/.next/

echo "📁 Copying public directory..."
cp -r public .next/standalone/

echo ""
echo "✅ Build complete! You can now run: npm start"
echo ""
echo "💡 Tip: If the server is already running, stop it (Ctrl+C) and restart with: npm start"
