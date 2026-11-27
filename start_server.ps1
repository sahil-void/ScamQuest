# ScamQuest Production Server Launcher for PowerShell
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "   Starting ScamQuest Cyber Defense Production Server...        " -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor Cyan

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $ScriptDir

# Check if Python is installed
$PythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $PythonCmd) {
    Write-Host "[ERROR] Python is not found in your system PATH." -ForegroundColor Red
    Write-Host "Please install Python 3.8+ from https://python.org" -ForegroundColor Red
    Pause
    exit 1
}

Write-Host "[OK] Python detected at $($PythonCmd.Source)" -ForegroundColor Green
Write-Host "[INFO] Opening browser at http://127.0.0.1:8080..." -ForegroundColor Cyan
Start-Process "http://127.0.0.1:8080"

Write-Host "[INFO] Starting server.py..." -ForegroundColor Green
python "$ScriptDir\server.py"
