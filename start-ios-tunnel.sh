#!/bin/bash

echo "📱 Starting WorkPlus on iOS Simulator (Tunnel Mode)..."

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

# Start with tunnel to avoid file watching issues
echo "🚀 Starting iOS Simulator with tunnel connection..."
echo "📱 This will open Xcode Simulator and use tunnel connection"
echo ""

# Start with tunnel mode
npx expo start --ios --tunnel --clear 