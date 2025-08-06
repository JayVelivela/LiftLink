#!/bin/bash

echo "🚀 Starting WorkPlus Development Server..."
echo "📁 Working directory: $(pwd)"
echo ""

# Clear any running metro processes
echo "🧹 Cleaning up any running processes..."
pkill -f "expo start" 2>/dev/null || true
pkill -f "metro" 2>/dev/null || true

# Wait a moment
sleep 2

# Start expo
echo "▶️ Starting Expo..."
npx expo start --clear

echo "✅ Expo started! Scan the QR code with Expo Go app or press 'i' for iOS simulator." 