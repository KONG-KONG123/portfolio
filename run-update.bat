@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-site.ps1"
set "release_exit=%errorlevel%"
pause
exit /b %release_exit%
