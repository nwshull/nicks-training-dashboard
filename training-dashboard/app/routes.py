import os
from flask import Blueprint, request, jsonify, render_template
from werkzeug.utils import secure_filename
from app.db import get_db, init_db
from app.parser import parse_health_export

bp = Blueprint("api", __name__)

UPLOAD_FOLDER = os.environ.get("UPLOAD_FOLDER", "data")
ALLOWED_EXTENSIONS = {"xml"}


def _allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@bp.route("/")
def index():
    return render_template("index.html")


@bp.route("/api/upload", methods=["POST"])
def upload_health_export():
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]
    if file.filename == "" or not _allowed_file(file.filename):
        return jsonify({"error": "Invalid file. Please upload an XML file."}), 400

    filename = secure_filename(file.filename)
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    try:
        workouts, steps = parse_health_export(filepath)
    except Exception as e:
        return jsonify({"error": f"Failed to parse XML: {e}"}), 400

    conn = get_db()
    workouts_inserted = 0
    steps_inserted = 0

    for w in workouts:
        try:
            conn.execute(
                """INSERT OR IGNORE INTO workouts
                   (workout_type, source_name, start_date, end_date,
                    duration_minutes, total_distance_km, total_energy_burned_kcal, creation_date)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (w["workout_type"], w["source_name"], w["start_date"],
                 w["end_date"], w["duration_minutes"], w["total_distance_km"],
                 w["total_energy_burned_kcal"], w["creation_date"]),
            )
            workouts_inserted += conn.total_changes
        except Exception:
            pass

    workouts_inserted = len(workouts)

    for s in steps:
        try:
            conn.execute(
                """INSERT OR IGNORE INTO steps
                   (source_name, start_date, end_date, step_count, creation_date)
                   VALUES (?, ?, ?, ?, ?)""",
                (s["source_name"], s["start_date"], s["end_date"],
                 s["step_count"], s["creation_date"]),
            )
        except Exception:
            pass

    steps_inserted = len(steps)

    conn.execute(
        "INSERT INTO imports (filename, workouts_count, steps_count) VALUES (?, ?, ?)",
        (filename, workouts_inserted, steps_inserted),
    )
    conn.commit()
    conn.close()

    os.remove(filepath)

    return jsonify({
        "message": "Import successful",
        "workouts_imported": workouts_inserted,
        "steps_imported": steps_inserted,
    })


@bp.route("/api/workouts")
def get_workouts():
    workout_type = request.args.get("type")
    limit = request.args.get("limit", 100, type=int)

    conn = get_db()
    if workout_type:
        rows = conn.execute(
            "SELECT * FROM workouts WHERE workout_type = ? ORDER BY start_date DESC LIMIT ?",
            (workout_type, limit),
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM workouts ORDER BY start_date DESC LIMIT ?",
            (limit,),
        ).fetchall()
    conn.close()

    return jsonify([dict(r) for r in rows])


@bp.route("/api/workouts/summary")
def workout_summary():
    conn = get_db()
    rows = conn.execute("""
        SELECT workout_type,
               COUNT(*) as count,
               ROUND(SUM(duration_minutes), 1) as total_minutes,
               ROUND(SUM(total_distance_km), 2) as total_distance_km,
               ROUND(SUM(total_energy_burned_kcal), 0) as total_calories
        FROM workouts
        GROUP BY workout_type
        ORDER BY count DESC
    """).fetchall()
    conn.close()

    return jsonify([dict(r) for r in rows])


@bp.route("/api/steps/daily")
def daily_steps():
    limit = request.args.get("limit", 30, type=int)

    conn = get_db()
    rows = conn.execute("""
        SELECT DATE(start_date) as date,
               SUM(step_count) as total_steps
        FROM steps
        GROUP BY DATE(start_date)
        ORDER BY date DESC
        LIMIT ?
    """, (limit,)).fetchall()
    conn.close()

    return jsonify([dict(r) for r in rows])


@bp.route("/api/steps/weekly")
def weekly_steps():
    limit = request.args.get("limit", 12, type=int)

    conn = get_db()
    rows = conn.execute("""
        SELECT strftime('%%Y-W%%W', start_date) as week,
               SUM(step_count) as total_steps,
               ROUND(AVG(step_count), 0) as avg_daily_steps
        FROM steps
        GROUP BY week
        ORDER BY week DESC
        LIMIT ?
    """, (limit,)).fetchall()
    conn.close()

    return jsonify([dict(r) for r in rows])


@bp.route("/api/coach", methods=["POST"])
def coach_analysis():
    from app.coach import analyze_training

    conn = get_db()
    workouts = conn.execute(
        "SELECT * FROM workouts ORDER BY start_date DESC LIMIT 50"
    ).fetchall()
    steps = conn.execute("""
        SELECT DATE(start_date) as date, SUM(step_count) as total_steps
        FROM steps GROUP BY DATE(start_date)
        ORDER BY date DESC LIMIT 30
    """).fetchall()
    conn.close()

    if not workouts and not steps:
        return jsonify({"error": "No data to analyze. Upload your health export first."}), 400

    result = analyze_training([dict(w) for w in workouts], [dict(s) for s in steps])
    return jsonify(result)


@bp.route("/api/imports")
def get_imports():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM imports ORDER BY imported_at DESC"
    ).fetchall()
    conn.close()

    return jsonify([dict(r) for r in rows])
