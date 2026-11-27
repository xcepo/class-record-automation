#!/bin/bash
# Builds the desktop app for Apple Silicon Macs (M1-M5). Must run on a Mac with arm64 Python.
set -e
cd "$(dirname "$0")"

if [ "$(python3 -c 'import platform; print(platform.machine())')" != "arm64" ]; then
  echo "This Python is not arm64. Install the python.org macOS installer (universal2) and run it natively, not under Rosetta."
  exit 1
fi

NAME=ClassRecordAutomation-mac-arm64

python3 -m PyInstaller \
  --noconfirm \
  --clean \
  --onefile \
  --target-arch arm64 \
  --name "$NAME" \
  --distpath ../release \
  --workpath build_mac \
  --specpath build_mac \
  --exclude-module matplotlib \
  --exclude-module scipy \
  --exclude-module IPython \
  --exclude-module tkinter \
  --exclude-module PyQt5 \
  --exclude-module PySide6 \
  --exclude-module notebook \
  --exclude-module zmq \
  --add-data "$(pwd)/templates:templates" \
  --add-data "$(pwd)/static:static" \
  app.py

# ditto keeps the executable bit and the ad-hoc signature that Apple Silicon requires.
ditto -c -k --keepParent "../release/$NAME" "../release/$NAME.zip"

echo
echo "Build complete: ../release/$NAME (share ../release/$NAME.zip)"
