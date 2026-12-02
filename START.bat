@echo off
setlocal
title ContractAI - Local Demo
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js was not found on this computer.
  echo Please install Node.js 18 or newer from https://nodejs.org
  echo After installing, double-click START.bat again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo.
  echo Installing dependencies for the first time. Please wait...
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo npm install failed. Please check your internet connection and try again.
    echo.
    pause
    exit /b 1
  )
)

echo.
echo Starting ContractAI...
echo Your browser will open automatically.
echo To stop the app, press Ctrl+C in this window.
echo.
call npx vite --port 5173 --open
pause
