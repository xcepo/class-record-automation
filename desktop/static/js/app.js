const uploadForm = document.querySelector("#uploadForm");
const matchForm = document.querySelector("#matchForm");
const uploadBtn = document.querySelector("#uploadBtn");
const matchBtn = document.querySelector("#matchBtn");
const startBtn = document.querySelector("#startBtn");
const stopBtn = document.querySelector("#stopBtn");
const message = document.querySelector("#message");
const matchMessage = document.querySelector("#matchMessage");
const connection = document.querySelector("#connection");
const progress = document.querySelector("#progress");
const lastGrade = document.querySelector("#lastGrade");
const fileName = document.querySelector("#fileName");
const bar = document.querySelector("#bar");
const orderedDownload = document.querySelector("#orderedDownload");
const missingDownload = document.querySelector("#missingDownload");

function setMessage(text, level) {
  message.textContent = text;
  message.className = "message " + (level || "");
}

function setMatchMessage(text, level) {
  matchMessage.textContent = text;
  matchMessage.className = "message " + (level || "");
}

function setDownloadState(enabled) {
  orderedDownload.classList.toggle("disabled", !enabled);
  missingDownload.classList.toggle("disabled", !enabled);
}

async function post(url, body) {
  const response = await fetch(url, { method: "POST", body });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const file = document.querySelector("#excelFile").files[0];
  if (!file) return;

  uploadBtn.disabled = true;
  setMessage("Uploading and reading Excel file...", "");

  const formData = new FormData();
  formData.append("file", file);

  try {
    const data = await post("/api/upload", formData);
    setMessage(data.message, "success");
  } catch (error) {
    setMessage(error.message, "error");
  } finally {
    uploadBtn.disabled = false;
    refreshStatus();
  }
});

matchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const excelFile = document.querySelector("#matchExcelFile").files[0];
  const systemFile = document.querySelector("#systemTextFile").files[0];
  if (!excelFile || !systemFile) return;

  matchBtn.disabled = true;
  setDownloadState(false);
  setMatchMessage("Matching names and sorting grades...", "");

  const formData = new FormData();
  formData.append("excel", excelFile);
  formData.append("system", systemFile);

  try {
    const data = await post("/api/match-sort", formData);
    setMatchMessage(data.message, data.missing_count ? "warn" : "success");
    setMessage("Ordered grades are ready for automation.", "");
    setDownloadState(true);
  } catch (error) {
    setMatchMessage(error.message, "error");
  } finally {
    matchBtn.disabled = false;
    refreshStatus();
  }
});

startBtn.addEventListener("click", async () => {
  try {
    const data = await post("/api/start");
    setMessage(data.message, "");
    refreshStatus();
  } catch (error) {
    setMessage(error.message, "error");
  }
});

stopBtn.addEventListener("click", async () => {
  try {
    const data = await post("/api/stop");
    setMessage(data.message, "");
  } catch (error) {
    setMessage(error.message, "error");
  }
});

function tally(sel, value) {
  const el = document.querySelector(sel);
  el.textContent = value == null ? "--" : String(value).padStart(2, "0");
  el.classList.toggle("empty", !value);
}

async function refreshStatus() {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    const data = await response.json();
    connection.textContent = data.running
      ? (data.waiting_for_f9 ? "Waiting for F9" : "Automation running")
      : "Local encoder ready. Keep the black window open.";

    // Grades came from Match & Sort when the loaded file is the generated ordered list.
    const fromMatch = data.file_loaded && data.file_name === "ordered_list.xlsx";
    tally("#tReady", data.file_loaded ? data.total : 0);
    tally("#tMatched", fromMatch ? data.matched_count : null);
    tally("#tMissing", fromMatch ? data.missing_count : null);
    document.querySelector("#stepLoad").classList.toggle("is-done", data.file_loaded && !fromMatch);
    document.querySelector("#stepMatch").classList.toggle("is-done", fromMatch);
    document.querySelector("#stepEncode").classList.toggle("is-current", data.file_loaded);

    progress.textContent = `${data.current} / ${data.total}`;
    lastGrade.textContent = data.last_grade || "-";
    fileName.textContent = data.file_name || "-";

    const percent = data.total ? Math.round((data.current / data.total) * 100) : 0;
    bar.style.width = `${percent}%`;

    startBtn.disabled = !data.file_loaded || data.running;
    stopBtn.disabled = !data.running;
    setDownloadState(Boolean(data.ordered_ready));
  } catch (error) {
    connection.textContent = "Local encoder is not running.";
    setMessage("Cannot reach the local encoder. Is the black window still open?", "error");
  }
}

refreshStatus();
setInterval(refreshStatus, 1000);
