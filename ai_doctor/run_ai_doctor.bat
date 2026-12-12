@echo off
title MediSense AI Doctor
cd /d "C:\Users\deepa\.gemini\antigravity\scratch\ai_doctor"
echo ====================================================
echo           Starting MediSense AI Doctor...
echo ====================================================
echo.
python -m streamlit run app.py
pause