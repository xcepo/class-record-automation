const $ = (sel) => document.querySelector(sel);
const message = $("#message");
const matchMessage = $("#matchMessage");
const gradeList = $("#gradeList");
const copyBtn = $("#copyBtn");
const orderedDownload = $("#orderedDownload");
const missingDownload = $("#missingDownload");
let lastMatch = null;

function show(el, text, level) {
  el.textContent = text;
  el.className = "message " + (level || "");
}

function tally(el, value) {
  el.textContent = value == null ? "--" : String(value).padStart(2, "0");
  el.classList.toggle("empty", value == null || value === 0);
}

// doneStep: the step that produced these grades; matched/missing are null for plain loads.
function setGrades(grades, source, doneStep, matched = null, missing = null) {
  gradeList.value = grades.join(",");
  $("#fileName").textContent = source;
  copyBtn.disabled = grades.length === 0;
  tally($("#tReady"), grades.length);
  tally($("#tMatched"), matched);
  tally($("#tMissing"), missing);
  for (const id of ["#stepLoad", "#stepMatch"]) $(id).classList.toggle("is-done", id === doneStep);
  $("#stepEncode").classList.toggle("is-current", grades.length > 0);
}

function setDownloads(enabled) {
  for (const btn of [orderedDownload, missingDownload]) btn.disabled = !enabled;
}

async function readRows(file, header) {
  if (typeof XLSX === "undefined") throw new Error("Excel reader failed to load. Check your internet connection and reload.");
  const wb = XLSX.read(await file.arrayBuffer());
  return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header, defval: null });
}

$("#uploadForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = $("#excelFile").files[0];
  if (!file) return;
  try {
    const rows = await readRows(file, 1);
    const col = (rows[0] || []).findIndex((h) => h != null && String(h).trim().toUpperCase() === "GRADE");
    if (col < 0) throw new Error("Excel file must contain a column named 'Grade'.");
    const grades = rows.slice(1).map((r) => formatGrade((r || [])[col])).filter(Boolean);
    setGrades(grades, file.name, "#stepLoad");
    show(message, `Loaded ${grades.length} grades.`, "success");
  } catch (err) {
    show(message, err.message, "error");
  }
});

$("#matchForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const excelFile = $("#matchExcelFile").files[0];
  const systemFile = $("#systemTextFile").files[0];
  if (!excelFile || !systemFile) return;
  setDownloads(false);
  try {
    const { students } = extractStudents(await readRows(excelFile, 1));
    lastMatch = matchAndSort(students, parseSystemList(await systemFile.text()));
    // Keep blanks so each grade stays on its student's row in AMAES.
    const matched = lastMatch.ordered.length - lastMatch.missing.length;
    setGrades(lastMatch.ordered.map((r) => formatGrade(r.Grade)), "Matched list", "#stepMatch", matched, lastMatch.missing.length);
    setDownloads(true);
    const { missing, unusedExcel } = lastMatch;
    let text = `Matched ${matched} students.`;
    if (missing.length) text += ` Missing ${missing.length}: ${missing.slice(0, 5).join(" · ")}${missing.length > 5 ? " …" : ""}`;
    if (unusedExcel.length) text += ` ${unusedExcel.length} Excel names were not used.`;
    show(matchMessage, text, missing.length ? "warn" : "success");
  } catch (err) {
    show(matchMessage, err.message, "error");
  }
});

orderedDownload.addEventListener("click", () => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(lastMatch.ordered), "Ordered");
  XLSX.writeFile(wb, "ordered_list.xlsx");
});

missingDownload.addEventListener("click", () => {
  const wb = XLSX.utils.book_new();
  const rows = [["Missing"], ...lastMatch.missing.map((n) => [n])];
  if (lastMatch.unusedExcel.length) rows[0].push("Unused Excel Names");
  lastMatch.unusedExcel.forEach((n, i) => ((rows[i + 1] ||= [""])[1] = n));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), "Missing");
  XLSX.writeFile(wb, "missing_students.xlsx");
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(gradeList.value);
  } catch {
    gradeList.select();
    document.execCommand("copy");
  }
  show(message, "Grades copied. Now go to AMAES and click the encoder bookmark.", "success");
});

const bookmarklet = $("#bookmarklet");
bookmarklet.href = "javascript:" + encodeURIComponent("(" + amaesEncoder.toString() + ")()");
bookmarklet.addEventListener("click", (event) => {
  event.preventDefault();
  alert("Drag this button to your bookmarks bar, then click the bookmark while you are on the AMAES page.");
});
