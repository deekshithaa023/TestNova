# AI-Based Intelligent Examination Platform

Full-stack, AI-proctored online examination platform built with **Python (FastAPI)** for the backend and **Next.js (React/TypeScript)** for the frontend.

---

## Key Features

- **Multi-Role System**: Student (exam taker), Examiner (question bank & paper generator, subjective evaluator), Admin (platform supervisor).
- **Privacy-Preserving AI Proctoring**: Client-side face presence, gaze tracking, multi-person detection, and tab/window focus monitoring using TensorFlow.js & MediaPipe in-browser. Only derived signals are sent to the server every 10 seconds — raw webcam frames **never** leave the student's device.
- **Diverse Question Support**: MCQ (single option), Multi-Select, Short Answer, Long Answer (Essay), and Image Upload (Handwritten answers).
- **Automated & LLM Subjective Grading**: Objective auto-evaluation with negative marking rules; subjective answers scored using OpenAI GPT-4o / heuristic AI keypoint matching; OCR text extraction for handwritten answer images.
- **Server-Authoritative Timed Engine**: Server-controlled timers with APScheduler auto-submission on session expiration.
- **Deterministic Paper Generation**: Per-student randomized paper generation based on difficulty distributions and student ID seeds.

---

## Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy ORM, Alembic, Pydantic v2, APScheduler, WebSockets, Pytest.
- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS, Lucide Icons, MediaDevices API.
- **Database**: PostgreSQL (Docker Compose) / SQLite (Development & Pytest).
- **Proctoring**: Client-Side TensorFlow.js + MediaPipe Face Detection / FaceMesh.
- **OCR & LLM**: Pytesseract / EasyOCR fallback, OpenAI ChatCompletions with heuristic fallback engine.

---

## Directory Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/v1/          # REST & WebSocket routers (auth, questions, exams, sessions, grading, proctor)
│   │   ├── core/            # Database engine, JWT security, config, APScheduler
│   │   ├── models/          # SQLAlchemy ORM entities (users, question_bank, exams, sessions, answers, results, proctor_events)
│   │   ├── schemas/         # Pydantic validation schemas
│   │   └── services/        # Paper generator, proctor calculator, LLM evaluator, OCR service
│   ├── tests/               # Pytest suite covering all constraints & workflows
│   ├── alembic/             # Alembic migration environment
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router (Student, Examiner, Admin portals)
│   │   ├── components/      # Proctoring widget, Secure container, Timer, Image uploader, Question palette
│   │   └── lib/             # API client & auth utilities
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## Quick Start (Local Development)

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
pytest -o pythonpath=. -v
uvicorn app.main:app --reload --port 8000
```

FastAPI interactive Swagger documentation will be available at: [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Next.js exam application will be available at: [http://localhost:3000](http://localhost:3000)

---

## Docker Compose Deployment

To build and run all services (FastAPI, Next.js, and PostgreSQL) together:

```bash
docker-compose up --build
```

- **Frontend UI**: `http://localhost:3000`
- **Backend API**: `http://localhost:8000`
- **Swagger Docs**: `http://localhost:8000/docs`
- **PostgreSQL**: `localhost:5432` (db: `exam_db`, user: `postgres`)

---

## Alembic Migrations

To apply database schema migrations:

```bash
cd backend
alembic revision --autogenerate -m "Initial schema migration"
alembic upgrade head
```

---

## Testing & Verification

Run backend unit & integration tests:

```bash
cd backend
.\venv\Scripts\pytest -o pythonpath=. -v
```

Tests verify:
- MCQ constraint: exactly 1 correct option.
- Image upload constraint: max marks > 0.
- Exam window & duration validation.
- Deterministic per-student randomized paper generation.
- Timed exam session start, answer recording, auto-submit.
- Real-time proctor suspicion score calculation.
- Auto-evaluation pipeline & examiner grade overrides.
