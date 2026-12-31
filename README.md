# CareerCompass AI

CareerCompass AI is a career exploration workspace with a responsive website, a native Android app and a FastAPI backend.

## Website

From the repository root, install the Python requirements and start the app.

    python -m pip install -r requirements.txt
    python -m uvicorn app:app --host 127.0.0.1 --port 8000

Open http://127.0.0.1:8000.

## Features

- Career recommendations based on self rated skills
- Career profiles and favorites
- Learning roadmaps with progress tracking
- Interview practice
- PDF resume analysis
- Career assistant with optional OpenAI responses

The website saves its profile and progress in the browser. Example ratings are supplied initially.

## Vercel

Import the repository as a Vercel project using the repository root. The Python entry point is app:app. The website is served by FastAPI.

The assistant can use OPENAI_API_KEY and OPENAI_MODEL from the hosting environment. PostgreSQL support uses DATABASE_URL. Live AI and database services require separate setup and may incur charges.

The backend currently has a single shared profile. Multiuser accounts and production data separation remain unfinished. SQLite storage is intended for local development.

## Android

Open the android directory in Android Studio. Set the backend URL in the AI assistant screen when a reachable HTTPS backend is available.
