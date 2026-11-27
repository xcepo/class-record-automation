# Mac (Apple Silicon M1–M5)

## Easiest: use the browser version

The browser version (`index.html` at the project root) works on any Mac in Chrome, Edge or Safari, with nothing to build or install. On a Mac, show the bookmarks bar with Cmd+Shift+B (Safari: View > Show Favorites Bar), drag **AMAES Encoder** onto it, and paste grades with Cmd+V.

## Desktop app for Mac

A Mac app has to be built on a Mac. Windows cannot build it. There are two ways to do this.

### Option A: build on any Apple Silicon Mac

1. Install Python 3.11 or newer from python.org (the macOS universal2 installer).
2. Open Terminal in the `desktop` folder.
3. Install dependencies:

```bash
python3 -m pip install -r requirements-mac.txt
```

4. Build:

```bash
bash build_mac.sh
```

5. Share `release/ClassRecordAutomation-mac-arm64.zip` from the project root.

### Option B: build on GitHub (no Mac needed)

Push the project to GitHub. Open **Actions** > **Build macOS (Apple Silicon)** > **Run workflow**. When the run finishes, download `ClassRecordAutomation-mac-arm64` from the run's Artifacts.

## First run on a Mac

1. Unzip, then double-click `ClassRecordAutomation-mac-arm64`. It opens in Terminal and then opens the app in the browser. Keep Terminal open.
2. The app is not signed by Apple, so macOS blocks it the first time. Go to **System Settings > Privacy & Security**, scroll down, and click **Open Anyway** next to the blocked app. (On older macOS you can instead right-click the file and choose **Open**.)
3. Allow keyboard control: **System Settings > Privacy & Security > Accessibility**, then turn on **Terminal**. Without this, nothing gets typed into AMAES.

On Mac there is no F9 hotkey. Click **Start Automation**, then within 5 seconds click into AMAES and select the first IL cell. To stop, use the Stop button, or move the mouse into a screen corner (the PyAutoGUI failsafe).

This build runs natively on M1–M5 Macs. It does not run on older Intel Macs; those should use the browser version.
