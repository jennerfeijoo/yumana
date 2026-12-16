@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instala Node.js 22 o superior. & pause & exit /b 1)
if not exist node_modules\esbuild (call npm ci || (pause & exit /b 1))
node scripts/server.js --dev --open
if errorlevel 1 pause

