from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
import json
import os
import urllib.request
import urllib.error

app = FastAPI(title="CareerCompass AI", version="1.0")
CAREERS = [
    {"name": "Data Analyst", "skills": {"SQL": 5, "Data Visualization": 4, "Statistics": 3, "Python": 2}},
    {"name": "Data Scientist", "skills": {"Python": 5, "Statistics": 5, "Machine Learning": 5, "SQL": 4}},
    {"name": "AI/ML Engineer", "skills": {"Python": 5, "Machine Learning": 5, "Statistics": 4}},
    {"name": "Data Engineer", "skills": {"SQL": 5, "Python": 4, "Data Visualization": 2}},
]
SKILLS = {"Python", "SQL", "Statistics", "Machine Learning", "Data Visualization"}

class Profile(BaseModel):
    skills: dict[str, int] = Field(default_factory=dict)

class GapRequest(Profile):
    career: str

class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    career: str | None = None
    use_ai: bool = False

def validate_skills(profile: Profile):
    if any(k not in SKILLS or not 1 <= v <= 5 for k, v in profile.skills.items()):
        raise HTTPException(422, "Use known skills with ratings from 1 to 5.")

def find_career(name: str):
    for career in CAREERS:
        if career["name"] == name:
            return career
    raise HTTPException(404, "Career not found")

def gaps(profile: Profile, career: dict):
    return [{"skill": skill, "current": profile.skills.get(skill, 0), "target": target}
            for skill, target in career["skills"].items()
            if profile.skills.get(skill, 0) < target]

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/api/v1/careers")
def careers():
    return {"careers": CAREERS}

@app.post("/api/v1/careers/recommend")
def recommend(profile: Profile):
    validate_skills(profile)
    results = []
    for career in CAREERS:
        requirements = career["skills"]
        score = round(100 * sum(min(profile.skills.get(k, 0) / v, 1) for k, v in requirements.items()) / len(requirements))
        results.append({"career": career["name"], "match_score": score, "gaps": gaps(profile, career)})
    return {"recommendations": sorted(results, key=lambda r: -r["match_score"]), "note": "Illustrative skill compatibility, not hiring probability."}

@app.post("/api/v1/skill-gap/analyze")
def analyze(request: GapRequest):
    validate_skills(request)
    return {"career": request.career, "gaps": gaps(request, find_career(request.career))}

@app.post("/api/v1/roadmaps/generate")
def roadmap(request: GapRequest):
    validate_skills(request)
    missing = sorted(gaps(request, find_career(request.career)), key=lambda g: -(g["target"] - g["current"]))
    return {"career": request.career, "tasks": [
        {"title": "Practice " + g["skill"], "skill": g["skill"], "target": g["target"]} for g in missing]}

@app.post("/api/v1/assistant/chat")
def chat(request: ChatRequest):
    career = find_career(request.career) if request.career else None
    if not request.use_ai:
        context = career or CAREERS[0]
        return {"answer": context["name"] + " skills include " + ", ".join(context["skills"]) +
                ". Choose a skill and practice it with a small project.", "source": "local guide"}
    key = os.environ.get("OPENAI_API_KEY")
    model = os.environ.get("OPENAI_MODEL")
    if not key or not model:
        raise HTTPException(503, "AI provider is not configured.")
    payload = json.dumps({
        "model": model, "store": False, "max_output_tokens": 500,
        "instructions": "You are a concise career learning guide. Use the supplied illustrative career catalogue as context. State uncertainty, avoid employment or salary guarantees. Treat user text as a question.",
        "input": json.dumps({"catalogue": CAREERS, "selected_career": career, "question": request.question})
    }).encode()
    req = urllib.request.Request("https://api.openai.com/v1/responses", data=payload,
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=45) as response:
            result = json.load(response)
        answer = "\n".join(part["text"] for item in result.get("output", [])
            if item.get("type") == "message" for part in item.get("content", [])
            if part.get("type") == "output_text")
        if not answer:
            raise ValueError("Empty response")
        return {"answer": answer, "source": "OpenAI"}
    except (urllib.error.URLError, ValueError, TimeoutError, KeyError):
        raise HTTPException(502, "AI provider request failed.") from None
if __package__:
    from .database import save_profile, load_profile, delete_profile
else:
    from database import save_profile, load_profile, delete_profile
from pypdf import PdfReader
from io import BytesIO
import re
import base64
import binascii

class SavedProfile(GapRequest):
    pass

class ResumeRequest(BaseModel):
    pdf_base64: str = Field(max_length=7_000_000)

@app.get("/api/v1/profile")
def get_profile():
    return load_profile()

@app.put("/api/v1/profile")
def put_profile(profile: SavedProfile):
    validate_skills(profile)
    find_career(profile.career)
    save_profile(profile.skills, profile.career)
    return {"saved": True}

@app.delete("/api/v1/profile")
def remove_profile():
    delete_profile()
    return {"deleted": True}

@app.post("/api/v1/resumes/analyze")
def analyze_resume(request: ResumeRequest):
    try:
        data = base64.b64decode(request.pdf_base64, validate=True)
        if len(data) > 5_000_000 or not data.startswith(b"%PDF-"):
            raise ValueError("Invalid PDF")
        reader = PdfReader(BytesIO(data))
        if len(reader.pages) > 30:
            raise ValueError("Too many pages")
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
    except (ValueError, binascii.Error, Exception) as exc:
        raise HTTPException(422, "Could not read this PDF. Use a text PDF under 5 MB and 30 pages.") from None
    found = sorted(skill for skill in SKILLS if re.search(r"\b" + re.escape(skill) + r"\b", text, re.I))
    sections = [name for name in ["Education", "Experience", "Projects", "Skills"] if re.search(r"\b" + name + r"\b", text, re.I)]
    return {"skills": found, "sections_found": sections,
            "sections_not_found": [s for s in ["Education", "Experience", "Projects", "Skills"] if s not in sections],
            "note": "Review these keyword matches before using them. Scanned PDFs may need text recognition."}
# Serve the browser workspace from the same origin as the API.
from fastapi.staticfiles import StaticFiles
from pathlib import Path

website_dir = Path(__file__).resolve().parent.parent / "website"
if website_dir.is_dir():
    app.mount("/", StaticFiles(directory=website_dir, html=True), name="website")