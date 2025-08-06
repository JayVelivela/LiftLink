#!/bin/bash

echo "📱 iOS Emulator: Starting WorkPlus..."

# Navigate to correct directory
cd /Users/jay/Documents/WorkPlus/LiftLink

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

# Set maximum file limits
echo "🔧 Setting maximum file limits..."
ulimit -n 65536 2>/dev/null || ulimit -n 10240

# Kill all Node and Metro processes
echo "🔄 Killing existing processes..."
pkill -f "node" 2>/dev/null || true
pkill -f "metro" 2>/dev/null || true
pkill -f "expo" 2>/dev/null || true
sleep 3

# Clear all caches
echo "🧹 Clearing all caches..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true
rm -rf .metro 2>/dev/null || true
rm -rf /tmp/metro-* 2>/dev/null || true
rm -rf /tmp/expo-* 2>/dev/null || true

# Fix dependencies
echo "📦 Checking dependencies..."
npx expo install --fix

echo "🚀 Starting iOS emulator with minimal file watching..."
echo "📱 This should work by avoiding file watching issues"
echo ""

# Start with minimal configuration for iOS
ulimit -n 65536 && npx expo start --ios --clear --no-dev --minify 