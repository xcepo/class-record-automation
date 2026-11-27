// Pure grade logic (no DOM). Loaded by index.html and by test.js under Node.
const MATCH_CUTOFF = 85;

function formatGrade(value) {
  if (value === null || value === undefined) return "";
  const text = String(value).trim();
  if (text === "") return "";
  const num = Number(text);
  // Non-numeric marks like INC / DRP are kept as typed instead of crashing.
  if (!Number.isFinite(num)) return text;
  // Cut to 2 decimals, never round up. toFixed(6) first removes float noise (89.12999999 -> 89.130000).
  const [whole, frac] = num.toFixed(6).split(".");
  return `${whole}.${frac.slice(0, 2)}`;
}

function normalizeLabel(value) {
  return String(value).toUpperCase().replace(/\n/g, " ").split(/\s+/).filter(Boolean).join(" ");
}

function scoreNameHeader(label) {
  if (!label.includes("NAME")) return 0;
  let score = 50;
  if (label.includes("LEARNER") || label.includes("STUDENT")) score += 30;
  if (["NAME", "LEARNER NAME", "STUDENT NAME", "LEARNER'S NAME"].includes(label)) score += 20;
  if (label.includes("SCHOOL") || label.includes("TEACHER")) score -= 25;
  return score;
}

function scoreGradeHeader(label) {
  if (!label.includes("GRADE")) return 0;
  let score = 50;
  if (label.includes("SEMESTRAL") || label.includes("FINAL")) score += 40;
  if (label.includes("QUARTER") || label.includes("WRITTEN") || label.includes("PERFORMANCE")) score -= 20;
  if (["GRADE", "SEMESTRAL GRADE", "FINAL GRADE"].includes(label)) score += 15;
  return score;
}

// rows: array of arrays (first sheet, header:1). Returns best {row, col, label, score}.
function findHeaderCell(rows, scorer) {
  let best = null;
  rows.forEach((row, r) => {
    (row || []).forEach((value, c) => {
      if (value === null || value === undefined) return;
      const label = normalizeLabel(value);
      if (!label) return;
      const score = scorer(label);
      if (score > 0 && (!best || score > best.score)) best = { row: r, col: c, label, score };
    });
  });
  return best;
}

function extractStudents(rows) {
  const nameHeader = findHeaderCell(rows, scoreNameHeader);
  const gradeHeader = findHeaderCell(rows, scoreGradeHeader);
  if (!nameHeader) throw new Error("Could not find a student/name column in the Excel file.");
  if (!gradeHeader) throw new Error("Could not find a grade column in the Excel file.");

  const skip = new Set(["NAME", "LEARNER NAME", "LEARNER'S NAME", "STUDENT NAME"]);
  const students = [];
  for (let r = nameHeader.row + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    const name = row[nameHeader.col] == null ? "" : String(row[nameHeader.col]).trim();
    if (!name || skip.has(name.toUpperCase())) continue;
    students.push({ name, grade: row[gradeHeader.col] ?? "" });
  }
  return { students, nameHeader, gradeHeader };
}

// Indel similarity 0-100, same formula as rapidfuzz fuzz.ratio.
function ratio(a, b) {
  if (!a.length && !b.length) return 100;
  const prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let diag = 0;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j];
      prev[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(prev[j], prev[j - 1]);
      diag = up;
    }
  }
  return (200 * prev[b.length]) / (a.length + b.length);
}

function sortedTokens(name) {
  return name.toUpperCase().replace(/[^A-Z0-9Ñ]+/g, " ").trim().split(" ").sort().join(" ");
}

// Handles "DELA CRUZ, JUAN" vs "JUAN DELA CRUZ" via token sort.
function nameScore(a, b) {
  return Math.max(ratio(a.toUpperCase().trim(), b.toUpperCase().trim()), ratio(sortedTokens(a), sortedTokens(b)));
}

// Best-score-first assignment so one Excel row can never feed two system names.
function matchAndSort(students, systemNames) {
  if (!systemNames.length) throw new Error("The TXT file does not contain any student names.");

  const pairs = [];
  systemNames.forEach((sys, i) => {
    students.forEach((st, j) => {
      const score = nameScore(sys, st.name);
      if (score >= MATCH_CUTOFF) pairs.push({ i, j, score });
    });
  });
  pairs.sort((x, y) => y.score - x.score || x.i - y.i);

  const bySystem = new Map();
  const usedStudent = new Set();
  for (const p of pairs) {
    if (bySystem.has(p.i) || usedStudent.has(p.j)) continue;
    bySystem.set(p.i, p);
    usedStudent.add(p.j);
  }

  const ordered = systemNames.map((name, i) => {
    const p = bySystem.get(i);
    return p
      ? { Name: name, Grade: students[p.j].grade, "Matched Excel Name": students[p.j].name, Score: Math.round(p.score) }
      : { Name: name, Grade: "", "Matched Excel Name": "", Score: "" };
  });
  const missing = ordered.filter((r) => r["Matched Excel Name"] === "").map((r) => r.Name);
  const unusedExcel = students.filter((_, j) => !usedStudent.has(j)).map((s) => s.name);
  return { ordered, missing, unusedExcel };
}

function parseSystemList(text) {
  return text.replace(/^﻿/, "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

if (typeof module !== "undefined") {
  module.exports = { formatGrade, extractStudents, matchAndSort, nameScore, parseSystemList };
}
