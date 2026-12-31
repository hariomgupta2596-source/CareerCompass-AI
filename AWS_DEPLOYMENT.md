# AWS deployment plan

Target region: Asia Pacific (Mumbai), ap-south-1.

The Android app remains native Kotlin. AWS Amplify can provide mobile backend capabilities. The existing FastAPI service can run as a container on a separate AWS compute service.

The backend Dockerfile is in backend/. PostgreSQL support is available through DATABASE_URL. AI responses require an OpenAI API account and model selection.

No AWS resources have been created. Hosting, databases and AI requests may incur charges. The current single-profile backend is a prototype and is not ready for public multi-user deployment.
