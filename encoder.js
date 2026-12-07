// Runs INSIDE the AMAES tab as a bookmarklet (app.js turns this function into the link).
// Replays the old PyAutoGUI sequence per grade: type -> Enter (save) -> Down -> Enter (edit).
// Must stay self-contained: no outside variables, no line comments inside the function.
function amaesEncoder() {
  if (window.__craRunning) { alert("The grade encoder is already running."); return; }
  const raw = prompt("Paste the grades copied from Class Record Automation (Ctrl+V, or Cmd+V on Mac), then press OK:");
  if (!raw || !raw.trim()) return;
  const grades = raw.trim().split(",").map(function (g) { return g.trim(); });
  window.__craRunning = true;

  const T = { type: 80, save: 1500, down: 300, edit: 500 };
  const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const codes = { Enter: 13, ArrowDown: 40 };
  let stop = false;
  let waiting = true;

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;z-index:2147483647;right:16px;bottom:16px;max-width:320px;background:#14161a;color:#fff;font:600 14px/1.4 Lexend,Segoe UI,Arial,sans-serif;padding:12px 14px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.35)";
  const txt = document.createElement("div");
  const btn = document.createElement("button");
  btn.style.cssText = "margin-top:8px;padding:6px 12px;border:2px solid #ff6b7d;border-radius:6px;background:transparent;color:#ff6b7d;font-weight:700;cursor:pointer";
  btn.onmousedown = function (e) { e.preventDefault(); };
  box.append(txt, btn);
  document.body.append(box);

  const finish = function () {
    window.__craRunning = false;
    document.removeEventListener("keydown", onKey, true);
    btn.textContent = "Close";
    btn.onclick = function () { box.remove(); };
  };
  const arm = function (note) {
    txt.textContent = (note ? note + " " : "") + grades.length + " grades ready. Click EDIT ON, click the first IL cell so its value is highlighted, then press F9.";
    btn.textContent = "Cancel (Esc)";
    btn.onclick = function () { box.remove(); finish(); };
  };
  const onKey = function (e) {
    if (e.key === "Escape") {
      if (waiting) { box.remove(); finish(); } else stop = true;
    } else if (e.key === "F9" && waiting) {
      e.preventDefault();
      e.stopPropagation();
      const el = document.activeElement;
      if (!el || el === document.body) { arm("Click the first IL cell first."); return; }
      waiting = false;
      btn.textContent = "Stop (Esc)";
      btn.onclick = function () { stop = true; };
      run();
    }
  };
  document.addEventListener("keydown", onKey, true);
  arm("");

  const key = function (el, k) {
    ["keydown", "keypress", "keyup"].forEach(function (type) {
      if (type === "keypress" && k !== "Enter") return;
      el.dispatchEvent(new KeyboardEvent(type, { key: k, code: k, keyCode: codes[k], which: codes[k], bubbles: true, cancelable: true }));
    });
  };
  const setValue = function (el, v) {
    const desc = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value");
    if (desc && desc.set) desc.set.call(el, v);
    else if (el.isContentEditable) el.textContent = v;
    else throw new Error("The selected cell is not editable. Make sure EDIT ON is active and the cell is highlighted.");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const typeText = async function (el, v) {
    if (el.select) el.select(); else document.execCommand("selectAll");
    for (const ch of v) {
      const c = ch.charCodeAt(0);
      const down = { ".": 190, "-": 189 }[ch] || ch.toUpperCase().charCodeAt(0);
      const kd = { key: ch, keyCode: down, which: down, bubbles: true, cancelable: true };
      const kp = { key: ch, keyCode: c, which: c, charCode: c, bubbles: true, cancelable: true };
      const t = document.activeElement || el;
      if (t.dispatchEvent(new KeyboardEvent("keydown", kd)) && t.dispatchEvent(new KeyboardEvent("keypress", kp))) {
        document.execCommand("insertText", false, ch);
      }
      t.dispatchEvent(new KeyboardEvent("keyup", kd));
      await sleep(T.type);
    }
    const t = document.activeElement || el;
    const got = "value" in t ? t.value : t.textContent;
    const same = isNaN(v) ? String(got).trim() === v : parseFloat(String(got).replace(/[^0-9.\-]/g, "")) === parseFloat(v);
    if (!same) setValue(t, v);
  };
  const below = function (el) {
    const td = el.closest && el.closest("td,th");
    const next = td && td.parentElement.nextElementSibling;
    const cell = next && next.cells && next.cells[td.cellIndex];
    return cell && (cell.querySelector("input,textarea,select,[contenteditable]") || cell);
  };
  const move = async function () {
    const before = document.activeElement;
    key(before, "ArrowDown");
    await sleep(T.down);
    if (document.activeElement === before) {
      const n = below(before);
      if (n) { n.focus(); n.click(); await sleep(T.down); }
    }
  };

  const run = async function () {
    let done = 0;
    try {
      for (let i = 0; i < grades.length; i++) {
        if (stop) break;
        const g = grades[i];
        const last = i === grades.length - 1;
        txt.textContent = "Encoding " + (i + 1) + " / " + grades.length + ": " + (g || "(blank, skipped)");
        if (!g) {
          if (!last) await move();
          done = i + 1;
          continue;
        }
        await typeText(document.activeElement, g);
        key(document.activeElement, "Enter");
        await sleep(T.save);
        done = i + 1;
        if (last) break;
        await move();
        key(document.activeElement, "Enter");
        await sleep(T.edit);
      }
      txt.textContent = stop ? "Stopped after row " + done + " of " + grades.length + "." : "Done. Encoded " + grades.length + " rows. Check AMAES before saving/submitting.";
    } catch (err) {
      txt.textContent = "Error on row " + (done + 1) + ": " + err.message;
    } finally {
      finish();
    }
  };
}
