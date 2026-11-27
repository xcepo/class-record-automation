// Runs INSIDE the AMAES tab as a bookmarklet (app.js turns this function into the link).
// Replays the old PyAutoGUI sequence per grade: type -> Enter (save) -> Down -> Enter (edit).
// Must stay self-contained: no outside variables, no line comments inside the function.
function amaesEncoder() {
  if (window.__craRunning) { alert("The grade encoder is already running."); return; }
  const start = document.activeElement;
  if (!start || start === document.body) {
    alert("Click EDIT ON, click the first IL cell so its value is highlighted, then click this bookmark.");
    return;
  }
  const raw = prompt("Paste the grades copied from Class Record Automation (Ctrl+V, or Cmd+V on Mac), then press OK:");
  if (!raw || !raw.trim()) return;
  const grades = raw.trim().split(",").map(function (g) { return g.trim(); });
  start.focus();

  const T = { save: 1500, down: 300, edit: 500 };
  const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  const codes = { Enter: 13, ArrowDown: 40 };
  let stop = false;

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;z-index:2147483647;right:16px;bottom:16px;max-width:320px;background:#14213d;color:#fff;font:600 14px/1.4 Segoe UI,Arial,sans-serif;padding:12px 14px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.35)";
  const txt = document.createElement("div");
  const btn = document.createElement("button");
  btn.textContent = "Stop (Esc)";
  btn.style.cssText = "margin-top:8px;padding:6px 12px;border:0;border-radius:8px;background:#c0342b;color:#fff;font-weight:700;cursor:pointer";
  btn.onmousedown = function (e) { e.preventDefault(); };
  btn.onclick = function () { stop = true; };
  box.append(txt, btn);
  document.body.append(box);
  const onKey = function (e) { if (e.isTrusted && e.key === "Escape") stop = true; };
  document.addEventListener("keydown", onKey, true);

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

  (async function () {
    window.__craRunning = true;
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
        const el = document.activeElement;
        setValue(el, g);
        key(el, "Enter");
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
      window.__craRunning = false;
      document.removeEventListener("keydown", onKey, true);
      btn.textContent = "Close";
      btn.onclick = function () { box.remove(); };
    }
  })();
}
