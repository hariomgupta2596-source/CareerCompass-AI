import os
import sqlite3
from pathlib import Path
import json

def connect():
    url = os.environ.get("DATABASE_URL")
    if url:
        import psycopg
        return psycopg.connect(url)
    return sqlite3.connect(Path(__file__).with_name("careercompass.sqlite3"))

def initialize():
    with connect() as db:
        db.execute("CREATE TABLE IF NOT EXISTS local_profile (id INTEGER PRIMARY KEY, skills TEXT NOT NULL, career TEXT NOT NULL)")

def save_profile(skills, career):
    initialize()
    mark = "%s" if os.environ.get("DATABASE_URL") else "?"
    with connect() as db:
        db.execute("INSERT INTO local_profile (id, skills, career) VALUES (1, " + mark + ", " + mark +
                   ") ON CONFLICT (id) DO UPDATE SET skills=excluded.skills, career=excluded.career",
                   (json.dumps(skills), career))

def load_profile():
    initialize()
    with connect() as db:
        row = db.execute("SELECT skills, career FROM local_profile WHERE id=1").fetchone()
    return {"skills": json.loads(row[0]), "career": row[1]} if row else {"skills": {}, "career": ""}

def delete_profile():
    initialize()
    with connect() as db:
        db.execute("DELETE FROM local_profile WHERE id=1")