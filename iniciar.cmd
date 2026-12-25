@echo off
setlocal
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0iniciar.ps1"
set "CODE=%ERRORLEVEL%"
if /I not "%~1"=="nopause" pause
exit /b %CODE%
