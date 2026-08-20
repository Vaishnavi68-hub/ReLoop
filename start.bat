@echo off
echo ========================================
echo   ReLoop — Setup and Launch
echo ========================================
echo.
cd /d "%~dp0"
echo Installing dependencies...
call npm install
if %errorlevel% neq 0 (
  echo ERROR: npm install failed. Make sure Node.js is installed.
  pause
  exit /b 1
)
echo.
echo Starting development server...
call npm run dev
pause
