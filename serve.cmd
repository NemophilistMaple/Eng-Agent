@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo   ZhiTan Engineering - local server
echo   Open: http://localhost:8080
echo   Press Ctrl+C to stop.
echo.
python -m http.server 8080
