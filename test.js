// Run: node test.js
const assert = require("assert");
const fs = require("fs");
const { formatGrade, extractStudents, matchAndSort, parseSystemList } = require("./match.js");

assert.strictEqual(formatGrade(89.5), "89.50");
assert.strictEqual(formatGrade(89.125), "89.12");
assert.strictEqual(formatGrade(89.999), "89.99");
assert.strictEqual(formatGrade(89.13), "89.13");
assert.strictEqual(formatGrade(0.1 + 0.2 + 89), "89.30");
assert.strictEqual(formatGrade(" 90 "), "90.00");
assert.strictEqual(formatGrade("INC"), "INC");
assert.strictEqual(formatGrade(null), "");

// Messy sheet: title rows, a teacher NAME cell, quarter grade column that must lose to final grade.
const rows = [
  ["Class Record", null, null, null],
  ["TEACHER NAME: X", null, null, null],
  [null, "LEARNER'S NAME", "1ST QUARTER GRADE", "FINAL GRADE"],
  [null, "Juan Dela Cruz", 80, 88.25],
  [null, "SANTOS, ANA M.", 85, 91],
  [null, null, null, null],
  [null, "Reyes, Mario", 70, 75],
  [null, "Reyes, Maria", 90, 95],
];
const { students, gradeHeader } = extractStudents(rows);
assert.strictEqual(gradeHeader.label, "FINAL GRADE");
assert.strictEqual(students.length, 4);

const system = parseSystemList("﻿DELA CRUZ, JUAN\r\nREYES, MARIA\nREYES, MARIO\nSANTOS, ANA\nGHOST, STUDENT\n");
const { ordered, missing } = matchAndSort(students, system);
assert.deepStrictEqual(ordered.map((r) => r.Grade), [88.25, 95, 75, 91, ""]);
assert.deepStrictEqual(missing, ["GHOST, STUDENT"]);

// One Excel row must not be reused for two near-identical system names.
const dup = matchAndSort([{ name: "REYES, MARIA", grade: 95 }], ["REYES, MARIA", "REYES, MARIAH"]);
assert.deepStrictEqual(dup.ordered.map((r) => r.Grade), [95, ""]);

// Bookmarklet source must be valid JS after the same encoding app.js applies.
global.window = {};
eval(fs.readFileSync("./encoder.js", "utf8") + "\nglobal.amaesEncoder = amaesEncoder;");
const href = "javascript:" + encodeURIComponent("(" + amaesEncoder.toString() + ")()");
new Function(decodeURIComponent(href.slice("javascript:".length)));

console.log("All tests passed.");
