@echo off
setlocal

python -m PyInstaller ^
  --noconfirm ^
  --clean ^
  --onefile ^
  --name ClassRecordAutomation ^
  --distpath ..\release ^
  --workpath build_windows_cache ^
  --specpath build_windows_cache ^
  --exclude-module matplotlib ^
  --exclude-module scipy ^
  --exclude-module IPython ^
  --exclude-module tkinter ^
  --exclude-module PyQt5 ^
  --exclude-module PySide6 ^
  --exclude-module notebook ^
  --exclude-module zmq ^
  --add-data "%CD%\templates;templates" ^
  --add-data "%CD%\static;static" ^
  app.py

echo.
echo Build complete. Check ..\release\ClassRecordAutomation.exe
