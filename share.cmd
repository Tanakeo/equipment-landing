@echo off
rem Builds the site and shares it in the background through ngrok.
rem The server and tunnel restart automatically. To turn off: stop-share.cmd
cd /d "%~dp0"
call npm run build
if errorlevel 1 (
  pause
  exit /b 1
)
powershell -NoProfile -Command "Start-Process node -ArgumentList 'keep-online.mjs' -WindowStyle Hidden"
echo.
echo Site is being shared in the background. You can close this window.
echo Link: https://playlist-viewable-poking.ngrok-free.dev
pause
