@echo off
cd /d "%~dp0"
python update.py
if errorlevel 1 pause
start index.html
