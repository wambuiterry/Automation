@echo off
REM Collaborative Editing Platform - Setup Script for Windows

echo 🚀 Collaborative Editing Platform - Setup Script
echo ================================================

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✅ Node.js %NODE_VERSION% found

REM Check if Docker is installed
where docker >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ Docker found
) else (
    echo ⚠️  Docker is not installed
    echo    Redis setup requires Docker. Please install Docker.
)

echo.
echo Installing root dependencies...
call npm install
if %errorlevel% neq 0 goto error

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 goto error
cd ..

echo.
echo Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 goto error
cd ..

echo.
echo ================================================
echo ✅ Setup completed successfully!
echo ================================================

echo.
echo Next steps:
echo   1. Start Redis:      npm run docker:up
echo   2. Start dev servers: npm run dev
echo   3. Open browser:     http://localhost:3000

echo.
echo Available commands:
echo   npm run dev         - Start development servers
echo   npm run build       - Build for production
echo   npm start           - Start production servers
echo   npm run docker:up   - Start Redis
echo   npm run docker:down - Stop Redis
echo   npm run docker:logs - View Redis logs

goto end

:error
echo ❌ Installation failed
exit /b 1

:end
