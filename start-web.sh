#!/bin/bash

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

echo "🌐 Starting WorkPlus in Web Mode..."
echo "📱 This avoids file watching issues and runs in your browser"

# Clear caches
echo "🧹 Clearing caches..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true

# Fix dependencies
echo "📦 Checking dependencies..."
npx expo install --fix

# Start in web mode
echo "🚀 Starting web development server..."
echo "📋 The app will open in your browser automatically"
echo ""

npx expo start --web --clear 