@echo off
setlocal
cd /d "%~dp0"
title VALTHOR - Local Legal Compliance Draft
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js is required. Install Node.js 24 LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo npm is not available. Install Node.js with npm.
  pause
  exit /b 1
)
rem Keep this local preview isolated. No production database or mail.
if exist .env (
  echo This preview folder contains a .env file. Remove it from this extracted copy before proceeding.
  pause
  exit /b 1
)
if exist .env.local (
  echo This preview folder contains a .env.local file. Remove it from this extracted copy before proceeding.
  pause
  exit /b 1
)
set "DATABASE_URL="
set "RESEND_API_KEY="
set "MAIL_FROM="
set "BUSINESS_EMAIL="
set "VALTHOR_LEGAL_MODE=preview"
set "SITE_URL=http://localhost:3210"
if not exist "node_modules\.bin\next.cmd" (
  echo Installing the existing locked dependencies. This may take a few minutes.
  call npm.cmd ci
  if errorlevel 1 (
    echo Dependency installation failed. Check your Internet connection and try again.
    pause
    exit /b 1
  )
)
echo.
echo VALTHOR is running locally only. Open this address when Ready appears:
echo http://localhost:3210/services/legal-compliance
echo.
echo Home: http://localhost:3210/
echo Solution: http://localhost:3210/solutions/manage-my-business-compliance
echo Project enquiry: http://localhost:3210/start-a-project
echo Stop the local server with Ctrl+C.
echo.
call npm.cmd run dev -- --hostname 127.0.0.1 --port 3210
pause
