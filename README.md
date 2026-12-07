# Class Record Automation

A browser-based tool for preparing and encoding class record grades into AMAES. It turns messy Excel records into an ordered grade list, reports missing students, and encodes the grades into AMAES through a bookmarklet. You don't need Python, an installer, or an .exe.

## Why I Built This

Manual grade encoding is slow, repetitive, and prone to copy-paste mistakes. This project combines Excel processing, fuzzy name matching, and RPA-style grade entry in one simple workflow.

## Features

- Load an Excel file that has a `Grade` column.
- Detect the student name and final grade columns in unorganized class records.
- Match messy student names to the official AMAES list with fuzzy matching. Each Excel row is used for at most one student.
- Download `ordered_list.xlsx` (with a "Matched Excel Name" column for review) and `missing_students.xlsx`.
- Encode grades into AMAES with the **AMAES Encoder** bookmarklet, with progress shown and Esc/Stop to interrupt.
- Non-numeric marks such as `INC` are kept as typed.

## Run It

Open `app.html` in Chrome, Edge or Safari, on Windows or Mac, either by double-clicking it or by hosting the folder (for example on GitHub Pages). The page needs internet once to load the Excel library from the SheetJS CDN. Student files are read inside the browser and are never uploaded.

## Share With Colleagues

| What to send | Who it's for | How they use it |
|------|------|------|
| `release/ClassRecordAutomation-browser.zip` (10 KB) | Anyone, Windows or Mac | Unzip, double-click `app.html` |
| A hosted link (GitHub Pages or Netlify) | Anyone, nothing to download | Open the link |
| `release/ClassRecordAutomation.zip` | Windows desktop app | Unzip, run the .exe (SmartScreen: More info > Run anyway) |
| `release/ClassRecordAutomation-mac-arm64.zip` | Mac M1–M5 desktop app | See [desktop/MAC_BUILD_INSTRUCTIONS.md](desktop/MAC_BUILD_INSTRUCTIONS.md) |

The Mac zip has to be built on a Mac or by the GitHub workflow in `.github/workflows/build-mac.yml`.

## How To Encode

1. One time only: drag the green **AMAES Encoder** button onto your bookmarks bar.
2. Load grades (1A) or Match & Sort (1B), then click **Copy Grades**.
3. In AMAES Class Record, click the **AMAES Encoder** bookmark, paste with Ctrl+V (Cmd+V on Mac), and press OK.
4. Click **EDIT ON**, click the first IL cell so its value is highlighted, then press **F9** to start.
5. Press Esc or click Stop to interrupt. Test on a few rows first.

For each grade, the encoder repeats the old desktop key sequence: type the grade, press Enter to save, press Down, then press Enter to edit the next cell. The timing is the same: 1.5 s after save, 0.3 s after Down, 0.5 s after edit.

## Files

| File | Purpose |
|------|---------|
| `index.html` | Landing page with downloads and setup steps |
| `app.html`, `style.css`, `app.js` | The tool |
| `match.js` | Column detection, fuzzy matching, grade formatting (no DOM) |
| `encoder.js` | The bookmarklet that runs inside the AMAES tab |
| `test.js` | `node test.js` runs logic and bookmarklet checks |
| `desktop/` | The old Python/Flask + PyAutoGUI version, kept as a fallback |

## Tech Stack

HTML, CSS, JavaScript, SheetJS. The desktop fallback uses Python, Flask, Pandas, RapidFuzz, PyAutoGUI, and PyInstaller.

## Privacy Notice

All processing happens locally in the browser. Do not commit real student names, real grades, or private school records to the repository. Use fake data in `sample_data/` for demos.
