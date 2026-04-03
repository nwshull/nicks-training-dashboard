import sqlite3
import os

DB_PATH = os.environ.get("DB_PATH", "data/health.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS workouts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            workout_type TEXT NOT NULL,
            source_name TEXT,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            duration_minutes REAL,
            total_distance_km REAL,
            total_energy_burned_kcal REAL,
            creation_date TEXT,
            UNIQUE(workout_type, start_date, source_name)
        );

        CREATE TABLE IF NOT EXISTS steps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source_name TEXT,
            start_date TEXT NOT NULL,
            end_date TEXT NOT NULL,
            step_count INTEGER NOT NULL,
            creation_date TEXT,
            UNIQUE(start_date, end_date, source_name)
        );

        CREATE TABLE IF NOT EXISTS imports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            imported_at TEXT NOT NULL DEFAULT (datetime('now')),
            workouts_count INTEGER DEFAULT 0,
            steps_count INTEGER DEFAULT 0
        );
    """)
    conn.commit()
    conn.close()
