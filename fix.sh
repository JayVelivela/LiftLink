#!/bin/bash

echo "🔧 Fixing EMFILE error..."

# Increase file limit
ulimit -n 10240

# Clear caches
echo "🧹 Clearing caches..."
rm -rf node_modules/.cache
rm -rf .expo

# Fix dependencies
echo "📦 Fixing dependencies..."
export PATH="/opt/homebrew/bin:$PATH"
npx expo install --fix

echo "✅ Fix applied! You can now run: ./start.sh" 