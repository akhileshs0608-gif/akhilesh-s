@echo off
echo Starting Skillearium Kids AI Academy Classroom...
cd /d "%~dp0"
call .\node_modules\.bin\vite.cmd --host 0.0.0.0 --port 3000
pause
