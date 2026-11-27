@echo off
title ScamQuest Production Server
echo =================================================================
echo    Starting ScamQuest Cyber Defense Production Server...
echo =================================================================
cd /d "%~dp0"
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not found in your system PATH.
    echo Please install Python 3.8+ from https://python.org
    pause
    exit /b 1
)
start http://127.0.0.1:8080
python server.py
pause
