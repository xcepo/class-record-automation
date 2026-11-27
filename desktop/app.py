import io
import os
import platform
import sys
import threading
import time
import webbrowser

import pandas as pd
import pyautogui
from flask import Flask, jsonify, render_template, request, send_file
from rapidfuzz import process

try:
    import keyboard
except ImportError:
    keyboard = None

try:
    from flask_livereload import LiveReload
except ImportError:
    LiveReload = None

pyautogui.FAILSAFE = True


# -----------------------------
# TIMING SETTINGS
# -----------------------------
TYPE_INTERVAL = 0.08
AFTER_SAVE = 1.5
AFTER_DOWN = 0.3
AFTER_EDIT = 0.5

HOST = "127.0.0.1"
PORT = 8000
IS_MAC = platform.system() == "Darwin"
START_DELAY = 5

IS_FROZEN = getattr(sys, "frozen", False)
BASE_DIR = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
APP_DIR = os.path.dirname(sys.executable) if IS_FROZEN else BASE_DIR
OUTPUT_DIR = os.path.join(APP_DIR, "output")
ORDERED_OUTPUT = os.path.join(OUTPUT_DIR, "ordered_list.xlsx")
MISSING_OUTPUT = os.path.join(OUTPUT_DIR, "missing_students.xlsx")
DEBUG = not IS_FROZEN

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static"),
)
livereload = LiveReload(app) if LiveReload and DEBUG else None

state_lock = threading.Lock()
state = {
    "grades": [],
    "file_loaded": False,
    "file_name": "",
    "running": False,
    "waiting_for_f9": False,
    "stop_requested": False,
    "current": 0,
    "total": 0,
    "last_grade": "",
    "message": "No file loaded.",
    "level": "idle",
    "ordered_ready": False,
    "matched_count": 0,
    "missing_count": 0,
}


def set_state(**updates):
    with state_lock:
        state.update(updates)


def get_public_state():
    with state_lock:
        snapshot = dict(state)
        snapshot.pop("grades", None)
        return snapshot


def read_grades(file_storage):
    df = pd.read_excel(io.BytesIO(file_storage.read()))

    if "Grade" not in df.columns:
        raise ValueError("Excel file must contain a column named 'Grade'.")

    return grades_from_frame(df, keep_blanks=False)


def grades_from_frame(df, keep_blanks):
    grades = []
    for grade in df["Grade"]:
        if pd.isna(grade) or str(grade).strip() == "":
            if keep_blanks:
                grades.append("")
            continue
        # Cut to 2 decimals, never round up. .6f first removes float noise (89.12999999 -> 89.130000).
        whole, frac = f"{float(grade):.6f}".split(".")
        grades.append(f"{whole}.{frac[:2]}")

    return grades


def normalize_name(name):
    return str(name).upper().strip()


def normalize_label(value):
    return " ".join(str(value).upper().replace("\n", " ").split())


def find_header_cell(df, scorer):
    best = None

    for row_index, row in df.iterrows():
        for col_index, value in row.items():
            if pd.isna(value):
                continue

            label = normalize_label(value)
            if not label:
                continue

            score = scorer(label)
            if score and (best is None or score > best["score"]):
                best = {
                    "row": row_index,
                    "col": col_index,
                    "label": label,
                    "score": score,
                }

    return best


def score_name_header(label):
    if "NAME" not in label:
        return 0

    score = 50
    if "LEARNER" in label or "STUDENT" in label:
        score += 30
    if label in {"NAME", "LEARNER NAME", "STUDENT NAME", "LEARNER'S NAME"}:
        score += 20
    if "SCHOOL" in label or "TEACHER" in label:
        score -= 25

    return score


def score_grade_header(label):
    if "GRADE" not in label:
        return 0

    score = 50
    if "SEMESTRAL" in label or "FINAL" in label:
        score += 40
    if "QUARTER" in label or "WRITTEN" in label or "PERFORMANCE" in label:
        score -= 20
    if label in {"GRADE", "SEMESTRAL GRADE", "FINAL GRADE"}:
        score += 15

    return score


def detect_columns(df):
    name_header = find_header_cell(df, score_name_header)
    grade_header = find_header_cell(df, score_grade_header)

    if not name_header:
        raise ValueError("Could not find a student/name column in the Excel file.")
    if not grade_header:
        raise ValueError("Could not find a grade column in the Excel file.")
    
    return name_header, grade_header


def clean_student_rows(df, name_header, grade_header):
    start_row = name_header["row"] + 1
    name_col = name_header["col"]
    grade_col = grade_header["col"]

    clean_df = df.loc[start_row:, [name_col, grade_col]].copy()
    clean_df.columns = ["Name", "Grade"]
    clean_df = clean_df.dropna(subset=["Name"])

    clean_df["Name"] = clean_df["Name"].astype(str).str.strip()
    clean_df = clean_df[clean_df["Name"] != ""]
    clean_df = clean_df[
        ~clean_df["Name"].str.upper().isin(
            {"NAME", "LEARNER NAME", "LEARNER'S NAME", "STUDENT NAME"}
        )
    ]

    return clean_df


def match_and_sort(excel_file, system_file):
    excel_bytes = io.BytesIO(excel_file.read())
    system_text = system_file.read().decode("utf-8-sig")

    df = pd.read_excel(excel_bytes, header=None)
    name_header, grade_header = detect_columns(df)
    clean_df = clean_student_rows(df, name_header, grade_header)
    system_names = [line.strip() for line in system_text.splitlines() if line.strip()]

    if not system_names:
        raise ValueError("The TXT file does not contain any student names.")

    name_to_grade = {
        normalize_name(row["Name"]): row["Grade"]
        for _, row in clean_df.iterrows()
    }

    ordered_data = []
    missing = []

    for system_name in system_names:
        match = process.extractOne(normalize_name(system_name), list(name_to_grade.keys()))

        if match and match[1] >= 85:
            grade = name_to_grade[match[0]]
            ordered_data.append({"Name": system_name, "Grade": grade})
        else:
            ordered_data.append({"Name": system_name, "Grade": ""})
            missing.append(system_name)

    ordered_df = pd.DataFrame(ordered_data)
    missing_df = pd.DataFrame(missing, columns=["Missing"])
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    ordered_df.to_excel(ORDERED_OUTPUT, index=False)
    missing_df.to_excel(MISSING_OUTPUT, index=False)

    return {
        "ordered_df": ordered_df,
        "matched_count": len(ordered_data) - len(missing),
        "missing_count": len(missing),
        "name_header": name_header,
        "grade_header": grade_header,
    }


def automation():
    with state_lock:
        grades = list(state["grades"])

    total = len(grades)
    set_state(
        running=True,
        waiting_for_f9=True,
        stop_requested=False,
        current=0,
        total=total,
        last_grade="",
        message=get_start_instruction(),
        level="",
    )

    try:
        wait_for_start_signal()
        set_state(waiting_for_f9=False, message="Encoding grades...", level="")

        for idx, grade in enumerate(grades, start=1):
            with state_lock:
                should_stop = state["stop_requested"]

            if should_stop or is_escape_pressed():
                set_state(
                    running=False,
                    waiting_for_f9=False,
                    current=idx - 1,
                    message=f"Stopped before row {idx}.",
                    level="error",
                )
                return

            print(f"[{idx}/{total}] -> {grade}")

            if not grade:
                set_state(current=idx, last_grade="Blank")
                if idx < total:
                    pyautogui.press("down")
                    time.sleep(AFTER_DOWN)
                continue

            pyautogui.write(grade, interval=TYPE_INTERVAL)
            pyautogui.press("enter")
            time.sleep(AFTER_SAVE)

            set_state(current=idx, last_grade=grade)

            if idx == total:
                break

            pyautogui.press("down")
            time.sleep(AFTER_DOWN)
            pyautogui.press("enter")
            time.sleep(AFTER_EDIT)

        set_state(
            running=False,
            waiting_for_f9=False,
            message=f"Successfully encoded {total} grades.",
            level="success",
        )
    except Exception as exc:
        set_state(
            running=False,
            waiting_for_f9=False,
            message=f"Automation error: {exc}",
            level="error",
        )


def get_start_instruction():
    if keyboard and not IS_MAC:
        return "Ready. Focus AMAES, click the first IL cell, then press F9."

    return (
        f"Ready. You have {START_DELAY} seconds to focus AMAES and click "
        "the first IL cell."
    )


def wait_for_start_signal():
    if keyboard and not IS_MAC:
        keyboard.wait("f9")
        return

    time.sleep(START_DELAY)


def is_escape_pressed():
    if not keyboard or IS_MAC:
        return False

    return keyboard.is_pressed("esc")


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/status")
def api_status():
    return jsonify(get_public_state())


@app.post("/api/upload")
def api_upload():
    uploaded_file = request.files.get("file")
    if not uploaded_file or uploaded_file.filename == "":
        return jsonify({"error": "No Excel file was uploaded."}), 400

    try:
        grades = read_grades(uploaded_file)
    except Exception as exc:
        set_state(message=str(exc), level="error")
        return jsonify({"error": str(exc)}), 400

    set_state(
        grades=grades,
        file_loaded=True,
        file_name=uploaded_file.filename,
        running=False,
        waiting_for_f9=False,
        stop_requested=False,
        current=0,
        total=len(grades),
        last_grade="",
        message=f"Loaded {len(grades)} grades.",
        level="success",
    )

    return jsonify({"message": f"Loaded {len(grades)} grades."})


@app.post("/api/match-sort")
def api_match_sort():
    excel_file = request.files.get("excel")
    system_file = request.files.get("system")

    if not excel_file or excel_file.filename == "":
        return jsonify({"error": "Please upload the unorganized Excel file."}), 400
    if not system_file or system_file.filename == "":
        return jsonify({"error": "Please upload the organized TXT file."}), 400

    try:
        result = match_and_sort(excel_file, system_file)
        grades = grades_from_frame(result["ordered_df"], keep_blanks=True)
    except Exception as exc:
        set_state(message=str(exc), level="error")
        return jsonify({"error": str(exc)}), 400

    set_state(
        grades=grades,
        file_loaded=True,
        file_name="ordered_list.xlsx",
        running=False,
        waiting_for_f9=False,
        stop_requested=False,
        current=0,
        total=len(grades),
        last_grade="",
        ordered_ready=True,
        matched_count=result["matched_count"],
        missing_count=result["missing_count"],
        message=(
            f"Matched {result['matched_count']} students. "
            f"Missing {result['missing_count']}. Ordered grades are ready."
        ),
        level="success",
    )

    return jsonify({
        "message": (
            f"Matched {result['matched_count']} students. "
            f"Missing {result['missing_count']}. Ordered grades are ready."
        ),
        "matched_count": result["matched_count"],
        "missing_count": result["missing_count"],
        "ordered_url": "/download/ordered",
        "missing_url": "/download/missing",
    })


@app.get("/download/ordered")
def download_ordered():
    if not os.path.exists(ORDERED_OUTPUT):
        return jsonify({"error": "No ordered list has been generated yet."}), 404

    return send_file(ORDERED_OUTPUT, as_attachment=True, download_name="ordered_list.xlsx")


@app.get("/download/missing")
def download_missing():
    if not os.path.exists(MISSING_OUTPUT):
        return jsonify({"error": "No missing-students list has been generated yet."}), 404

    return send_file(MISSING_OUTPUT, as_attachment=True, download_name="missing_students.xlsx")


@app.post("/api/start")
def api_start():
    with state_lock:
        if state["running"]:
            return jsonify({"error": "Automation is already running."}), 409
        if not state["file_loaded"]:
            return jsonify({"error": "Please upload an Excel file first."}), 400

    thread = threading.Thread(target=automation, daemon=True)
    thread.start()

    return jsonify({"message": get_start_instruction()})


@app.post("/api/stop")
def api_stop():
    set_state(stop_requested=True, message="Stop requested. Finishing current check...", level="")
    return jsonify({"message": "Stop requested."})


def open_browser():
    url = f"http://{HOST}:{PORT}"
    time.sleep(0.8)

    try:
        webbrowser.open(url)
    except Exception:
        pass


def run_server():
    url = f"http://{HOST}:{PORT}"
    print(f"AMAES Grade Encoder is running at {url}")
    print("Keep this window open while using the web app.")

    if livereload:
        print("LiveReload is active for templates, CSS, and JavaScript.")
    elif DEBUG:
        print("LiveReload is not installed. Run: pip install -r requirements.txt")

    if not DEBUG or os.environ.get("WERKZEUG_RUN_MAIN") == "true":
        threading.Thread(target=open_browser, daemon=True).start()

    app.run(host=HOST, port=PORT, debug=DEBUG, threaded=True)


if __name__ == "__main__":
    run_server()
