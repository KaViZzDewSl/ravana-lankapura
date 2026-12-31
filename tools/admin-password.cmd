@echo off
title Ravana admin password
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0admin-password.ps1"
if errorlevel 1 (echo It did not work. Take a picture of this window.) else (echo Done. Open https://ravana-lankapura.pages.dev/admin/ and log in.)
pause
