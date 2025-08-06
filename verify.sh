#!/bin/bash

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

echo "🔍 Verifying LiftLink setup..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the LiftLink directory."
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "❌ Error: node_modules not found. Please run 'npm install' first."
    exit 1
fi

# Check if expo is installed
if [ ! -d "node_modules/expo" ]; then
    echo "❌ Error: Expo not found in node_modules. Please run 'npm install' first."
    exit 1
fi

# Check if @reduxjs/toolkit is installed
if [ ! -d "node_modules/@reduxjs/toolkit" ]; then
    echo "❌ Error: Redux Toolkit not found. Please run 'npm install' first."
    exit 1
fi

# Check if @supabase/supabase-js is installed
if [ ! -d "node_modules/@supabase/supabase-js" ]; then
    echo "❌ Error: Supabase not found. Please run 'npm install' first."
    exit 1
fi

# Check if expo-blur is NOT installed (should be removed)
if [ -d "node_modules/expo-blur" ]; then
    echo "⚠️  Warning: expo-blur is still installed but not needed."
fi

echo "✅ All dependencies verified!"
echo "🚀 You can now start the app with:"
echo "   ./start.sh"
echo "   or"
echo "   npx expo start" 