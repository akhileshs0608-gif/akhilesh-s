@echo off
echo Launching Skilleareum Copy (Backend :3006 + Frontend :3000)...
start "Skilleareum Backend (3006)" cmd /k "cd /d D:\Skilleareum_SmartGuard_Copy\server && node index.js"
timeout /t 2 /nobreak >nul
start "Skilleareum Frontend (3000)" cmd /k "cd /d D:\Skilleareum_SmartGuard_Copy\client && node --max-old-space-size=1536 node_modules\vite\bin\vite.js"
echo.
echo Both servers started in separate windows!
echo Open Chrome at: http://localhost:3000/
pause
