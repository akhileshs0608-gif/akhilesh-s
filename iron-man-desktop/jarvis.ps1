# JARVIS PowerShell Launcher
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  JARVIS // WINDOWS DESKTOP HAND CONTROLLER       " -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[*] Activating Optical Sensors & Mouse Bridge..." -ForegroundColor Yellow

$scriptPath = "$PSScriptRoot\jarvis_mouse.py"
python $scriptPath
