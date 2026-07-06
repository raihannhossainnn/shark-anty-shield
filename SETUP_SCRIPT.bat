@echo off
setlocal enabledelayedexpansion

echo.
echo ============================================================
echo    SHARK ANTY REDESIGNED - Automated Setup Script
echo ============================================================
echo.

REM Check if backend and frontend folders exist
if not exist "backend\" (
    echo ERROR: backend folder not found!
    echo Please extract shark-anty-complete-fixed.zip first
    pause
    exit /b 1
)

if not exist "frontend\" (
    echo ERROR: frontend folder not found!
    echo Please extract shark-anty-complete-fixed.zip first
    pause
    exit /b 1
)

REM Check Node.js
echo Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not installed!
    echo Please install Node.js v16+ from https://nodejs.org
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo OK Node.js found: %NODE_VERSION%

REM Check npm
echo Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm not installed!
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo OK npm found: %NPM_VERSION%
echo.

REM Install Backend
echo Installing Backend Dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    cd ..
    pause
    exit /b 1
)
echo OK Backend dependencies installed

REM Build Backend
echo.
echo Building Backend (TypeScript Compilation)...
call npm run build
if errorlevel 1 (
    echo ERROR: Backend build failed
    cd ..
    pause
    exit /b 1
)
echo OK Backend built successfully ^(0 errors!^)
cd ..
echo.

REM Install Frontend
echo Installing Frontend Dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)
echo OK Frontend dependencies installed
cd ..
echo.

REM Success message
echo.
echo ============================================================
echo          SETUP COMPLETE - READY TO RUN!
echo ============================================================
echo.
echo TO START YOUR APPLICATION:
echo.
echo Terminal 1 ^(Backend^):
echo   cd backend
echo   npm start
echo.
echo Terminal 2 ^(Frontend^):
echo   cd frontend
echo   npm start
echo.
echo Then open: http://localhost:3000
echo.
echo Happy Coding!
echo.
pause
