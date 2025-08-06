#!/bin/bash

echo "🔧 Setting up WorkPlus with your Supabase account..."

# Install polyfills for React Native compatibility
echo "📦 Installing polyfills..."
npm install react-native-url-polyfill@^2.0.0 text-encoding@^0.7.0

# Clear caches
echo "🧹 Clearing caches..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true

# Fix Expo dependencies
echo "🔧 Fixing Expo dependencies..."
npx expo install --fix

# Set environment variables
export EXPO_PUBLIC_SUPABASE_URL="https://erkzfovpbwqhcepggmgw.supabase.co"
export EXPO_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVya3pmb3ZwYndxaGNlcGdnbWd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyOTY2MDIsImV4cCI6MjA2ODg3MjYwMn0.rPyjy2PzG_0pZh19tcD5jCjtPD9x1oJTZdG3_GI7Juw"
export EXPO_ROUTER_APP_ROOT=app

echo "✅ Supabase credentials configured!"
echo "🚀 Starting WorkPlus with real backend..."

# Start the app
EXPO_PUBLIC_SUPABASE_URL="https://erkzfovpbwqhcepggmgw.supabase.co" \
EXPO_PUBLIC_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVya3pmb3ZwYndxaGNlcGdnbWd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMyOTY2MDIsImV4cCI6MjA2ODg3MjYwMn0.rPyjy2PzG_0pZh19tcD5jCjtPD9x1oJTZdG3_GI7Juw" \
EXPO_ROUTER_APP_ROOT=app npx expo start --clear 