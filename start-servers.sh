#!/bin/bash

echo ""
echo "========================================"
echo "   🌍 LinguaLearn Development Setup    "
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed or not in PATH"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js detected: $(node --version)"
echo ""
echo "🔄 Starting LinguaLearn servers..."
echo ""

# Kill any existing node processes to avoid port conflicts
echo "🧹 Cleaning up existing processes..."
pkill -f "node.*start" 2>/dev/null || true
pkill -f "npm.*start" 2>/dev/null || true

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Start backend server in background
echo "🖥️  Starting Backend Server (Port 5000)..."
cd "$SCRIPT_DIR/backend"
npm start &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend server in background
echo "🌐 Starting Frontend Server (Port 3000)..."
cd "$SCRIPT_DIR/frontend"
npm start &
FRONTEND_PID=$!

echo ""
echo "========================================"
echo "   🚀 Both servers are starting up!"
echo "========================================"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend:  http://localhost:5000"
echo "💾 Database: MongoDB (localhost:27017)"
echo ""
echo "📋 Demo Credentials:"
echo "   Email: test@example.com"
echo "   Password: password123"
echo ""
echo "⚡ Backend PID: $BACKEND_PID"
echo "⚡ Frontend PID: $FRONTEND_PID"
echo ""
echo "🛑 Press Ctrl+C to stop both servers"
echo "🎉 Setup complete! Happy coding!"

# Wait for user interrupt
trap "echo ''; echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait