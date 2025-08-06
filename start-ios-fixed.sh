#!/bin/bash

echo "📱 Starting WorkPlus on iOS Simulator (Fixed Version)..."

# Navigate to correct directory
cd /Users/jay/Documents/WorkPlus/LiftLink

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

# Multiple strategies to fix file limit
echo "🔧 Setting file limits (multiple strategies)..."

# Strategy 1: Set ulimit
ulimit -n 10240

# Strategy 2: Try to set higher limits
ulimit -n 65536 2>/dev/null || ulimit -n 10240

# Strategy 3: Clear ALL caches aggressively
echo "🧹 Clearing all caches aggressively..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true
rm -rf .metro 2>/dev/null || true
rm -rf /tmp/metro-* 2>/dev/null || true

# Strategy 4: Fix dependencies
echo "📦 Checking dependencies..."
npx expo install --fix

# Strategy 5: Start with minimal file watching
echo "🚀 Starting iOS Simulator with minimal file watching..."
echo "📱 This will open Xcode Simulator automatically"
echo ""

# Start with production mode and minimal file watching
ulimit -n 10240 && npx expo start --ios --clear --no-dev --minify 