#!/bin/bash

echo "🔧 Fixing WorkPlus startup issues..."

# Increase file limit
echo "📈 Increasing file limit..."
ulimit -n 10240

# Clear caches
echo "🧹 Clearing caches..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Install polyfills specifically
echo "🔧 Installing polyfills..."
npm install react-native-url-polyfill@^2.0.0 text-encoding@^0.7.0

# Fix Expo dependencies
echo "🔧 Fixing Expo dependencies..."
npx expo install --fix

# Set environment variable
export EXPO_ROUTER_APP_ROOT=app

echo "🚀 Starting WorkPlus with fixes..."
echo "📱 Expo development server will start..."
echo ""

# Start Expo with polyfills
EXPO_ROUTER_APP_ROOT=app npx expo start --clear 