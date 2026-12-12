@echo off
cd /d "%~dp0"
echo Starting RAFT Simulator Dev Server...
call npm.cmd run dev
pause
