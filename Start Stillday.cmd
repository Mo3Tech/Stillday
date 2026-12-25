@echo off
setlocal
cd /d "%~dp0"
echo Connect your iPhone to the same Wi-Fi as this PC.
echo Install Expo Go, then scan the QR code with your iPhone Camera.
echo Keep this window open while testing. Press Ctrl+C to stop.
call npm.cmd start -- --lan --port 8091
if errorlevel 1 pause
