# Render Blueprint Specification & Deployment Guide

This guide explains the fixes made to `render.yaml` and how to deploy the repository to Render.

---

## Fixed `render.yaml` Blueprint Specification

```yaml
services:
  # 1. FastAPI Backend Web Service
  - type: web
    name: ai-exam-backend
    env: python
    buildCommand: "cd backend && pip install -r requirements.txt"
    startCommand: "cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT"
    envVars:
      - key: SECRET_KEY
        generateValue: true
      - key: DATABASE_URL
        fromDatabase:
          name: ai-exam-db
          property: connectionString
      - key: OPENAI_API_KEY
        sync: false

  # 2. Next.js Frontend Web Service
  - type: web
    name: ai-exam-frontend
    env: node
    buildCommand: "cd frontend && npm install && npm run build"
    startCommand: "cd frontend && npm start"
    envVars:
      - key: NEXT_PUBLIC_API_URL
        fromService:
          type: web
          name: ai-exam-backend
          property: host

databases:
  # 3. Render Managed PostgreSQL Database
  - name: ai-exam-db
    databaseName: exam_db
    user: exam_user
    plan: free
```

---

## Render Validation Fixes Summary

1. **`databases[0].user` fix**: Changed reserved string `postgres` to `exam_user`.
2. **`fromService.property` fix**: Changed invalid property `url` to valid property `host`.
3. **Frontend API URL handling**: `frontend/src/lib/api.ts` automatically prepends `https://` to `NEXT_PUBLIC_API_URL` when passed a raw hostname from `property: host`.

---

## Steps to Deploy Updated Blueprint on Render

1. Commit and push the updated `render.yaml` to GitHub:
   ```bash
   git add render.yaml frontend/src/lib/api.ts DEPLOYMENT.md
   git commit -m "Fix render.yaml database user and fromService property spec"
   git push origin main
   ```
2. Go to **Render Dashboard** → **Blueprints** → Click **Update Blueprint** or **Sync**.
3. Render will validate the file with zero errors and launch the 3 services automatically!
