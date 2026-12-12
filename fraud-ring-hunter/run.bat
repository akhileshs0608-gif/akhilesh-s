@echo off
title Fraud Ring Hunter
echo ========================================================
echo Starting Fraud Ring Hunter AI Platform...
echo ========================================================
cd /d "%~dp0"
python -m streamlit run app.py
pause
