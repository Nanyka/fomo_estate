@echo off
rem Double-click to play ZeusLab in your browser (Windows). Keep this window open while you play.
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "web\play.ps1"
if errorlevel 1 pause
