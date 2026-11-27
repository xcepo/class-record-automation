---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["desktop/templates/index.html"]
---

# Surface: main tool screen

Scope: the single screen of Class Record Automation (browser index.html, and the desktop Flask template that mirrors it). Visitor mode: Operate.

Audience and job: teachers and staff at the school, at grading time, turning a class record Excel file into grades typed into AMAES. Task order: load grades (1A) or match & sort (1B), review missing names, then copy grades and run the AMAES Encoder (browser) or Start + F9 (desktop).

Constraints: plain HTML/CSS/JS, no build step; both versions share one look. Correctness and the review step outrank speed. Stop must never be easy to hit by accident and must never be hidden.

## Direction contract

THESIS: Grade encoding read like the intramurals scoreboard: the counts that matter (matched, missing, ready) are painted large on one dark board everyone can read from across the room. It refuses the default stack of identical white cards with a gradient strip and pill badges.

OWN-WORLD: Near-black scoreboard bar (#14161a) with jersey-numeral tallies (Big Shoulders Display 900) in team colours: green matched, red missing, yellow ready. Cool off-white working ground, white step panels each claiming a team colour (red 1A, blue 1B, green 2) as a square colour strip, Lexend for all UI text, standard web buttons and file inputs.

STORY: The teacher sees at a glance how many students matched, how many are missing, and how many grades are ready, then follows the numbered steps; the current step is lifted, finished steps carry a printed done mark.

FIRST VIEWPORT: Full-width dark scoreboard: product name and local-only note at left, three tallies at right. Below, three columns: 1A Load (red), 1B Match & Sort (blue), 2 Encode (green, widest, lifted when grades are ready). Primary actions sit at the bottom of each panel; Stop stands alone under a dashed rule.

FORM: Intramurals scoreboard and team colours, candidate 6 of 7 on the grounded list; seed:e73cd93f68578c79. Raises: Stop isolated with empty space (from Dark Console); current step lifts, finished steps step back (from Streaming Wall); printed done marks (from Centre Rail).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
