# BriefReady

Team **TwinCoders**. BriefReady turns one pasted client message into an editable project brief, without presenting guesses as facts.

**Live app:** add your Vercel link here
**API health check:** add your Render link here, ending in `/health`

## What it does
- Labels points as Confirmed, Unclear or Missing, and quotes the client's words.
- Checks in code that each quote exists in the message. A point that fails is marked Unverified.
- Builds an editable brief and checklist from Confirmed points only.
- Suggests up to six client questions, plus extras and risks kept separate from the brief.

### Our three improvements
1. **Coverage Map:** eight areas are always shown: pages, features, content, design, deadline, budget, hosting and definition of done.
2. **Private Paste:** email addresses and phone numbers are masked in the browser before sending.
3. **Reply Merge:** the client's reply produces suggested updates, which the user accepts or rejects.

## How it works
React app (Vercel) → FastAPI backend (Render) → Gemini API → quote check and Coverage Map → React app

| Part | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn, Pydantic |
| AI | Google Gemini API (`google-genai`), with a fallback model |

## Technical decisions
- The AI must return a fixed JSON structure, validated with Pydantic.
- Quote checks, coverage, brief and checklist use ordinary code, so they behave predictably.
- The API key stays on the server.

## API
| Route | Input | Result |
| --- | --- | --- |
| `GET /health` | none | `{"ok": true}` |
| `POST /api/analyse` | `message` (10 to 4000 characters) | points, questions, extras, risks |
| `POST /api/merge-reply` | `reply`, `open_points` | suggested updates |

## Run locally (Windows)
Backend:

    cd backend
    python -m venv .venv
    .venv\Scripts\python -m pip install -r requirements.txt
    copy .env.example .env
    .venv\Scripts\python test_checks.py
    .venv\Scripts\python -m uvicorn main:app --reload

Put your Gemini key in `.env` before starting. Never commit that file.

Frontend, in a second terminal:

    cd frontend
    npm.cmd install
    npm.cmd run dev

## Settings
| Name | Where | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | backend | Gemini access |
| `GEMINI_MODEL`, `FALLBACK_MODEL` | backend | model names |
| `FRONTEND_ORIGIN` | backend | allowed website addresses, comma separated |
| `VITE_API_URL` | frontend | backend address |

## Privacy
Use sample or anonymised messages only: free-tier Gemini content may be used by Google to improve its products. The backend does not save messages. The app keeps the current draft in the browser until you choose Clear all.

## Known limitations
- AI labels can be wrong, so review everything. A verified quote does not prove the label is right.
- Masking can miss names, addresses and unusual formats.
- Free hosting can be slow to wake, and AI usage limits can cause errors.
- The request limit is basic and resets when the server restarts.

## Team contributions
- **Lavanya Srikanthan:** backend and AI validation
- **R Madhu Annam:** frontend and user experience

## Disclosure
Uses Gemini API, FastAPI, Pydantic, React, Vite and Tailwind CSS. Initial code was written with help from an AI assistant (Claude) and reviewed by the team.
