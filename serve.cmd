@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   ZhiTan Engineering - local server (static + API)
echo   Open: http://127.0.0.1:8787
echo   Press Ctrl+C to stop.
echo.
if not exist "server\.dev.vars" (
  echo   [!] server\.dev.vars not found.
  echo       copy server\.dev.vars.example server\.dev.vars  then fill in the values.
  echo.
)
node server\dev-server.js
