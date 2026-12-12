@echo off
title JARVIS // Windows Desktop Hand Controller
echo ==================================================
echo   JARVIS // WINDOWS DESKTOP HAND CONTROLLER
echo ==================================================
echo.
echo [1/2] Verifying Python dependencies...
python -m pip install "mediapipe>=0.10.0,<0.10.14" opencv-python pyautogui numpy --quiet --disable-pip-version-check
if %errorlevel% neq 0 (
    echo [!] Dependency installation had warnings, attempting to launch anyway...
)

echo.
echo [2/2] Launching JARVIS Mouse Controller...
python "%~dp0jarvis_mouse.py"
pause
