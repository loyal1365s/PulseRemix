@echo off
cd /d "%~dp0"
py -3.11 pulse.py
if errorlevel 1 (
 echo Check Python 3.11 and UVR_CLI.exe. See README for setup.
 pause
 exit /b 1
)
