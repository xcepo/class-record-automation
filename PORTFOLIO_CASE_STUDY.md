# Portfolio Case Study: Class Record Automation

## Project Summary

Class Record Automation is a local desktop web app that helps prepare and encode grades into AMAES. It cleans class record data, matches student names, creates ordered output files, and automates repetitive grade entry.

## Problem

Encoding grades manually takes time and can introduce errors, especially when class record names are not in the same order as the target system. Teachers or staff may need to compare lists, reorder grades, identify missing students, and type grades one by one into the system.

## Solution

I built a Python-based automation tool with a local Flask interface. The app accepts Excel and text file inputs, uses fuzzy matching to align student names, exports clean reports, and performs controlled keyboard automation for grade entry.

## Key Features

- Excel grade extraction
- Automatic name and grade column detection
- Fuzzy student-name matching
- Ordered grade export
- Missing-student report generation
- Browser-based progress dashboard
- Start/stop automation controls
- Windows executable packaging
- macOS build documentation

## Technical Implementation

The project uses Flask for the local interface and API endpoints, Pandas/OpenPyXL for Excel processing, RapidFuzz for name matching, and PyAutoGUI for grade-entry automation. A shared state object tracks the active file, progress, status messages, and output availability.

The app is packaged with PyInstaller so non-technical users can run it without manually starting a Python environment.

## Workflow

1. Upload the unorganized Excel class record.
2. Upload the organized system name list as a text file.
3. Generate ordered and missing-name reports.
4. Review missing students before encoding.
5. Open AMAES and click the first grade cell.
6. Start automation and monitor progress.

## Impact

- Reduces repetitive typing.
- Helps prevent grade-order mistakes.
- Provides a review step for unmatched names.
- Makes a manual school workflow faster and more consistent.
- Demonstrates practical automation beyond a standard CRUD application.

## Skills Demonstrated

- Python scripting
- Data cleaning
- Excel automation
- Fuzzy matching
- Local web app development
- RPA-style desktop automation
- Desktop executable packaging
- User-focused workflow design

## Portfolio Blurb

Built a local grade-encoding automation tool for class record workflows. The app reads Excel class records, detects student and grade columns, uses fuzzy matching to align messy student names with an official system list, exports ordered grade files, reports missing students, and automates grade entry into AMAES using keyboard and mouse automation.

## Demo Checklist

- Show the home screen.
- Upload sample class record data.
- Upload sample system list.
- Click Match & Sort.
- Download the ordered and missing-name reports.
- Start automation using sample or test fields.
- Show progress updates.

## Privacy And Ethics

All portfolio demos should use fake or anonymized data. Real student records and real grades should never be included in screenshots, demo files, GitHub commits, or public release assets.
