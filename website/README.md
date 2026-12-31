# CareerCompass AI website

The website is a responsive browser workspace built with HTML, CSS and JavaScript. It shares the FastAPI backend with the Android app.

From the project root, start the website with

    python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000

Open http://127.0.0.1:8000 in your browser.

The dashboard, career matches, saved careers, assessments, roadmaps and interview practice use local browser storage. Example ratings are provided until you save your own.

The assistant and PDF analyzer use the backend on the same address by default. You can enter a different backend address in AI assistant. Live AI requires OPENAI_API_KEY and OPENAI_MODEL in the backend environment. PDF analysis sends the selected document to the backend after you agree.

The backend currently stores one shared profile per installation. The website keeps its own profile in the browser. The project is a local prototype and is not ready for public multi user hosting.
