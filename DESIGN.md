---
name: Class Record Automation
description: A grade-encoding tool for teachers, read like the intramurals scoreboard.
colors:
  scoreboard: "#14161a"
  scoreboard-line: "#34373e"
  scoreboard-text: "#f3f4f6"
  scoreboard-muted: "#b6bac2"
  tally-unlit: "#6f747d"
  gym-floor: "#e8ebef"
  panel: "#ffffff"
  ink: "#16181d"
  muted-ink: "#545a65"
  rule: "#d5d9e0"
  field: "#f5f6f8"
  team-red: "#c8102e"
  team-blue: "#0b4ea2"
  team-green: "#0f7a40"
  team-yellow: "#f6b800"
  tally-matched: "#5fd08f"
  tally-missing: "#ff6b7d"
typography:
  tally:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "84px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.01em"
  step-number:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontSize: "32px"
    fontWeight: 900
    lineHeight: 1
  headline:
    fontFamily: "Lexend, Segoe UI, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
  title:
    fontFamily: "Lexend, Segoe UI, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.25
  body:
    fontFamily: "Lexend, Segoe UI, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Lexend, Segoe UI, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.4
  tally-label:
    fontFamily: "Lexend, Segoe UI, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.08em"
  data:
    fontFamily: "Consolas, Courier New, monospace"
    fontSize: "14px"
    lineHeight: 1.5
rounded:
  sm: "4px"
  md: "6px"
  panel: "0px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "18px"
  lg: "24px"
  xl: "40px"
  board-x: "48px"
components:
  button-primary:
    backgroundColor: "{colors.team-blue}"
    textColor: "{colors.panel}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    height: "44px"
  button-stop:
    backgroundColor: "transparent"
    textColor: "{colors.team-red}"
    rounded: "{rounded.md}"
    padding: "10px 18px"
    height: "44px"
  button-disabled:
    backgroundColor: "{colors.field}"
    textColor: "#7a808b"
    rounded: "{rounded.md}"
  step-panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "0 26px 26px"
  done-mark:
    backgroundColor: "{colors.scoreboard}"
    textColor: "{colors.scoreboard-text}"
    typography: "{typography.tally-label}"
    rounded: "{rounded.sm}"
    padding: "5px 10px"
  file-input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.muted-ink}"
    rounded: "{rounded.md}"
    padding: "10px"
---

# Design System: Class Record Automation

## Overview

**Creative North Star: "The Intramurals Scoreboard"**

Every Filipino school runs intramurals: colour teams, sashes, and a painted scoreboard that the whole field can read. This tool borrows that board. The numbers a teacher needs before encoding (how many matched, how many are missing, how many grades are ready) sit painted large on one dark bar at the top. Below it, each step wears a team colour, so "1A red, 1B blue, 2 green" is the whole map of the screen.

The world lends only type, palette, density and one signature move, the scoreboard. Layout, buttons, file inputs and the textarea stay standard web controls a teacher already knows. The screen is light because it is used in daylit staff rooms on school laptops; only the scoreboard is dark.

**Key Characteristics:**
- One dark scoreboard bar with three tallies in jersey numerals.
- Three white step panels, each with a square team-colour strip on top.
- The step you should do next is lifted; finished steps carry a printed Done mark.
- Stop stands alone under a dashed rule, never beside Start or Copy.

## Colors

Team colours on a cool gym-floor grey, with one near-black board.

### Primary
- **Team Red** (#c8102e): step 1A strip, its number and primary button; also Stop, warnings and missing names.
- **Team Blue** (#0b4ea2): step 1B strip, number and primary button.
- **Team Green** (#0f7a40): step 2 strip, number, primary button and the desktop progress bar.
- **Team Yellow** (#f6b800): the Ready tally, focus rings and text selection.

### Neutral
- **Scoreboard** (#14161a): the top bar and the Done mark.
- **Gym Floor** (#e8ebef): page ground. Deliberately cool, never cream.
- **Panel** (#ffffff): step panels. Finished steps drop to #fafbfc.
- **Ink** (#16181d) and **Muted Ink** (#545a65): text and labels.
- **Rule** (#d5d9e0) and **Field** (#f5f6f8): borders, input and textarea grounds.

### Named Rules
**The Tally Rule.** Lit tallies are colour-coded by meaning: green matched, red missing, yellow ready. A tally with no data or zero is unlit grey (#6f747d), never coloured.

**The Team Rule.** Each step owns exactly one team colour, used on its strip, its number and its primary button. A step never borrows another step's colour.

## Typography

**Display Font:** Big Shoulders Display 900 (fallback Arial Narrow)
**Body Font:** Lexend (fallback Segoe UI, Arial)
**Data Font:** Consolas, for the grade list only.

**Character:** Condensed jersey numerals for counts; a plain, very readable humanist sans for everything a teacher reads.

### Hierarchy
- **Tally** (900, 84px, 1): scoreboard counts only. 60px under 1080px wide, 46px under 720px.
- **Step number** (900, 32px, 1): 1A / 1B / 2 beside each step title, in the team colour.
- **Headline** (700, 22px, 1.25): the product name on the scoreboard.
- **Title** (700, 20px, 1.25): step titles.
- **Body** (400, 15px, 1.55): hints and instructions, max 60ch.
- **Label** (600, 13px): form labels.
- **Tally label** (600, 12px, 0.08em, uppercase): under tallies and in the Done mark only.

### Named Rules
**The Numerals Rule.** Big Shoulders is for counts and step numbers. Never set a sentence, button or label in it.

## Layout

Full-width scoreboard (min 150px tall, 48px side padding): name block left, three tallies right, divided by 1px rules. Below, a three-column grid (1fr 1fr 1.3fr, 24px gap, max 1440px) with 40px top padding. Under 1080px the tallies drop to a row under the name and the steps go to two columns, with Encode spanning both. Under 720px everything stacks in one column with 16px gutters and the lift is turned off.

## Elevation & Depth

Mostly flat. Panels sit on the ground with a hairline shadow (0 1px 2px rgba(22,24,29,.06)). The only real elevation is the current step, lifted 10px with 0 18px 36px rgba(22,24,29,.16). Depth means "do this next" and nothing else.

## Shapes

Step panels are square-cornered, so the 8px team strip runs edge to edge. Controls (buttons, inputs, textarea) use a 6px radius; the Done mark uses 4px.

## Components

- **Buttons:** 44px tall, 6px radius, Lexend 700. Primary fills with its step's team colour. Secondary is a 2px ink outline. Stop is a red outline. Disabled is field grey with grey text, for every variant including Stop.
- **Step panel:** white, square, 8px team strip on top, `is-current` lifts, `is-done` shows the Done mark.
- **Done mark:** small dark chip with an SVG check and "DONE" in tally-label type.
- **File input:** field-grey box with an ink "Choose File" button.
- **Messages:** muted by default; green for success; red for errors and for missing-student warnings, which name the students.
- **Stop row:** a dashed rule above, an explanation on the left, Stop alone on the right.

## Do's and Don'ts

- Do keep the scoreboard the only dark surface.
- Do show missing student names wherever the missing count appears in a panel.
- Do use SVG icons in one 1.8–2.4 stroke weight.
- Don't add cream or beige grounds; the floor stays cool grey.
- Don't put a coloured stripe on the side of any panel or message.
- Don't add kickers or eyebrow labels above headings.
- Don't place Stop next to Start, Copy or any other action.
