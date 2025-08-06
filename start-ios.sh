#!/bin/bash

echo "📱 Starting WorkPlus on iOS Simulator..."

# Navigate to correct directory
cd /Users/jay/Documents/WorkPlus/LiftLink

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

# Fix file limit
echo "🔧 Setting file limits..."
ulimit -n 10240

# Clear caches
echo "🧹 Clearing caches..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true

# Fix dependencies
echo "📦 Checking dependencies..."
npx expo install --fix

# Start iOS simulator
echo "🚀 Starting iOS Simulator..."
echo "📱 This will open Xcode Simulator automatically"
echo ""

npx expo start --ios --clear 