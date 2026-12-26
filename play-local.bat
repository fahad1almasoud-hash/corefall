@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 22.13 or newer from https://nodejs.org then run this again. & pause & exit /b)
start "" http://localhost:8080
node --no-warnings dist/server.mjs
pause
