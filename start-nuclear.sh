#!/bin/bash

echo "🚀 Nuclear Option: Starting WorkPlus with maximum compatibility..."

# Navigate to correct directory
cd /Users/jay/Documents/WorkPlus/LiftLink

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

# Nuclear approach to file limits
echo "🔧 Setting maximum file limits..."
ulimit -n 65536 2>/dev/null || ulimit -n 10240

# Kill any existing Metro processes
echo "🔄 Killing existing Metro processes..."
pkill -f "metro" 2>/dev/null || true
pkill -f "expo" 2>/dev/null || true

# Clear ALL possible caches
echo "🧹 Nuclear cache clearing..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true
rm -rf .metro 2>/dev/null || true
rm -rf /tmp/metro-* 2>/dev/null || true
rm -rf /tmp/expo-* 2>/dev/null || true

# Fix dependencies
echo "📦 Checking dependencies..."
npx expo install --fix

# Start with tunnel and production mode
echo "🚀 Starting with tunnel and production mode..."
echo "📱 This should work regardless of file watching issues"
echo ""

# Nuclear start command
ulimit -n 65536 && npx expo start --tunnel --clear --no-dev --minify 