#!/bin/bash

echo "🏗️ Building WorkPlus as static app..."

# Navigate to correct directory
cd /Users/jay/Documents/WorkPlus/LiftLink

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

# Clear caches
echo "🧹 Clearing caches..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true

# Fix dependencies
echo "📦 Checking dependencies..."
npx expo install --fix

# Build static version
echo "🏗️ Building static version..."
echo "📱 This will create a static build that doesn't require file watching"
echo ""

# Build and serve static version
npx expo export --platform web
npx serve web-build 