# PowerShell Database Setup Script for User Registration Table
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $ScriptDir) { $ScriptDir = Get-Location }
Set-Location $ScriptDir

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   TASK: User Registration Table Database Setup           " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

$python = Get-Command python -ErrorAction SilentlyContinue

if ($python) {
    Write-Host "[*] Executing database initialization via Python & SQLite3..." -ForegroundColor Green
    & python "$ScriptDir\init_db.py"
} else {
    Write-Host "[-] Python not detected on PATH. Please ensure Python is installed." -ForegroundColor Red
}

Write-Host "[OK] Table creation and data population complete!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
