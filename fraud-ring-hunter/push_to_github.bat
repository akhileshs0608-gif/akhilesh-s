@echo off
title Push to GitHub
echo ========================================================
echo Pushing Fraud Ring Hunter to GitHub...
echo ========================================================
cd /d "%~dp0"
git push -u origin main
echo.
echo Done!
pause
