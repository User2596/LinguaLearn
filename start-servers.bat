@echo off
echo.
echo ========================================
echo    🌍 LinguaLearn Development Setup    
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detected: 
node --version

echo.
echo 🔄 Starting LinguaLearn servers...
echo.

REM Kill any existing node processes to avoid port conflicts
echo 🧹 Cleaning up existing processes...
taskkill /F /IM node.exe >nul 2>&1

REM Start backend server in new window
echo 🖥️  Starting Backend Server (Port 5000)...
start "LinguaLearn Backend" cmd /k "cd /d "%~dp0backend" && npm start"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend server in new window  
echo 🌐 Starting Frontend Server (Port 3000)...
start "LinguaLearn Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"

echo.
echo ========================================
echo    🚀 Both servers are starting up!
echo ========================================
echo.
echo 📱 Frontend: http://localhost:3000
echo 🔧 Backend:  http://localhost:5000
echo 💾 Database: MongoDB (localhost:27017)
echo.
echo 📋 Demo Credentials:
echo    Email: test@example.com
echo    Password: password123
echo.
echo ⚡ Servers will open in separate command windows
echo 🛑 Close those windows to stop the servers
echo.

echo 🎉 Setup complete! Happy coding!
pause