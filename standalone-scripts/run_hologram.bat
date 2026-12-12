@echo off
title Iron Man Hologram Controller
cd /d "%~dp0"
echo ========================================================
echo   STARK INDUSTRIES // IRON MAN HAND-CONTROLLED HOLOGRAM
echo ========================================================
echo.
echo Starting Camera and Hand Tracking...
python ironman_hand_hologram.py
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Script encountered an error. Installing dependencies and retrying...
    pip install opencv-python numpy "mediapipe<0.10.14"
    python ironman_hand_hologram.py
    pause
)
