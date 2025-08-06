#!/bin/bash

# Add Homebrew to PATH
export PATH="/opt/homebrew/bin:$PATH"

echo "🔧 Setting up WorkPlus development environment..."

# Try multiple strategies to fix file limit
echo "📈 Increasing file limits..."

# Strategy 1: Set ulimit
ulimit -n 10240

# Strategy 2: Try to set system limits (requires sudo)
if command -v sudo &> /dev/null; then
    echo "🔐 Attempting to set system file limits..."
    sudo launchctl limit maxfiles 65536 200000 2>/dev/null || true
fi

# Strategy 3: Clear all caches
echo "🧹 Clearing all caches..."
rm -rf node_modules/.cache 2>/dev/null || true
rm -rf .expo 2>/dev/null || true
rm -rf .metro 2>/dev/null || true

# Strategy 4: Fix dependencies
echo "📦 Checking and fixing dependencies..."
npx expo install --fix

# Strategy 5: Start with different Metro configurations
echo "🚀 Starting WorkPlus with optimized settings..."

# Try different startup strategies
echo "📋 Available options:"
echo "   - Press 'i' to open iOS Simulator"
echo "   - Press 'a' to open Android Emulator"
echo "   - Press 'w' to open in web browser"
echo "   - Press 'r' to reload the app"
echo "   - Press 'm' to toggle menu"
echo "   - Press 'j' to open debugger"
echo ""

# Start with production mode to reduce file watching
ulimit -n 10240 && npx expo start --no-dev --minify --clear 