@echo off
rem Shares the landing page and downloads with colleagues on the same WiFi.
cd /d "%~dp0"
echo.
echo Colleagues on the same WiFi can open one of these addresses:
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do echo    http://%%a:8080
echo.
echo If Windows asks about the firewall, allow Python on PRIVATE networks.
echo Keep this window open. Close it to stop sharing.
echo.
python -m http.server 8080 --bind 0.0.0.0
