from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_recommendation():
    response = client.post("/api/v1/careers/recommend", json={"skills": {"SQL": 5, "Data Visualization": 4, "Statistics": 3, "Python": 2}})
    assert response.status_code == 200
    assert response.json()["recommendations"][0]["career"] == "Data Analyst"
    assert response.json()["recommendations"][0]["match_score"] == 100

def test_gap_and_roadmap():
    payload = {"career": "Data Scientist", "skills": {"Python": 5}}
    gaps = client.post("/api/v1/skill-gap/analyze", json=payload).json()["gaps"]
    tasks = client.post("/api/v1/roadmaps/generate", json=payload).json()["tasks"]
    assert len(gaps) == len(tasks) == 3
    assert all(g["skill"] != "Python" for g in gaps)

def test_invalid_input():
    assert client.post("/api/v1/careers/recommend", json={"skills": {"Python": 9}}).status_code == 422
    assert client.post("/api/v1/skill-gap/analyze", json={"career": "Unknown"}).status_code == 404

def test_local_guide():
    assert client.post("/api/v1/assistant/chat", json={"question": "What should I learn?"}).status_code == 200
def test_profile_roundtrip(tmp_path, monkeypatch):
    import database
    import sqlite3
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.setattr(database, "connect", lambda: sqlite3.connect(tmp_path / "test.db"))
    payload = {"career": "Data Analyst", "skills": {"SQL": 4}}
    assert client.put("/api/v1/profile", json=payload).status_code == 200
    assert client.get("/api/v1/profile").json() == payload
    assert client.delete("/api/v1/profile").status_code == 200

def test_resume_invalid():
    assert client.post("/api/v1/resumes/analyze", json={"pdf_base64": "not-pdf"}).status_code == 422