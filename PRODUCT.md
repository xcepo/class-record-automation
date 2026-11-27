# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Teachers and staff at the user's school. During grading periods they take class record Excel files and have to encode final grades into AMAES, the school's online grade system, one student at a time.

## Product Purpose
Class Record Automation cuts out manual grade encoding. It reads a class record Excel file, matches messy student names to the official AMAES order, reports students it could not match, and types the grades into AMAES row by row. Success means every grade lands on the right student, with less typing and fewer copy-paste mistakes.

## Positioning
It works from the teacher's real files (messy class records plus the AMAES name list) and drives AMAES itself, so the teacher never re-types or re-sorts grades.

## Operating Context
- Inputs: a class record Excel file (either an already ordered sheet with a `Grade` column, or an unorganized record where the name and final-grade columns are detected), plus a .txt export of the AMAES name list, one name per line.
- Outputs: `ordered_list.xlsx` (with matched Excel name and score for review) and `missing_students.xlsx`.
- Encoding: in AMAES the teacher clicks EDIT ON, highlights the first IL cell, then starts the encoder. Each row is typed, saved with Enter, followed by Down, then Enter. Esc or Stop interrupts.
- Two builds share one UI: a browser version (index.html plus an AMAES Encoder bookmarklet) and a desktop fallback (Flask plus PyAutoGUI, packaged as a Windows .exe, started with F9).

## Capabilities and Constraints
- Grades are cut to 2 decimals and never rounded up. Non-numeric marks (INC, DRP) pass through as typed.
- Each Excel row is matched to at most one student (fuzzy cutoff 85).
- All processing is local. Student files are never uploaded.
- The browser version needs internet once to load SheetJS and the web font.

## Evidence on Hand
No real screenshots or sample files are committed. `sample_data/` documents the expected formats only. Demos must use fake or anonymized student data. No testimonials or usage numbers exist, so none should be invented.

## Product Principles
- Correctness first: the right grade on the right student matters more than speed.
- Always leave a review step (missing names, matched-name column) before anything is typed into AMAES.
- Plain steps a busy teacher can follow without training.
- Local and private by default.
