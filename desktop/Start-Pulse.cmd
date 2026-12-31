@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  py -3.11 -m venv .venv || goto failed
)
if not exist ".venv\pulse-ready" (
  .venv\Scripts\python.exe -m pip install -r requirements.txt || goto failed
  echo ready>.venv\pulse-ready
)
.venv\Scripts\python.exe pulse.py
if errorlevel 1 goto failed
exit /b 0
:failed
echo Check Python 3.11 and your internet connection, then try again.
pause
exit /b 1
