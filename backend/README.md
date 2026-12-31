# CareerCompass AI backend

## Local development

From the backend directory, install requirements and run:

    python -m pip install -r requirements.txt
    python -m uvicorn main:app --host 127.0.0.1 --port 8000

Open http://127.0.0.1:8000/docs for the API reference. Run tests with python -m pytest.

## Data storage

By default the backend uses a local SQLite file. To use PostgreSQL, provide DATABASE_URL in the backend environment with a PostgreSQL connection URL. The database must already exist. The application creates its local_profile table on first use.

This is a single-profile prototype. The profile endpoints share one record per backend installation. Account registration, individual user accounts and multi-user data isolation are not implemented. Do not expose this prototype as a public service.

## AI and Android

Set OPENAI_API_KEY and OPENAI_MODEL in the backend process environment to enable OpenAI responses. Choose a model available to your API account. Requests can incur charges. The guide can also respond locally without an AI request.

The Android guide accepts an HTTPS backend base URL. A phone cannot reach the computer through 127.0.0.1. A reachable HTTPS deployment is required for the current Android client. The resume analyzer accepts text PDFs up to 5 MB and 30 pages. It identifies keywords and asks the user to confirm skills. Scanned PDFs are not supported.

## Verification limits

Local SQLite and API tests can run without external services. PostgreSQL, live AI and hosted phone connectivity require separately provisioned services and have not been verified in this environment.
