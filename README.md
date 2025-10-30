# Backend README

This small Express backend proxies requests to a Gemini API endpoint.

Quick start

1. Copy `.env` and set your values:

   cp .env .env.local
   # edit .env.local and set GEMINI_API_KEY and GEMINI_BASE_URL

2. Install dependencies and run:

   npm install
   npm run dev

API

- POST /api/ask
  - Body: { "prompt": "Your question here" }
  - Returns: { ok: true, data: <gemini response> }

Adjust `GEMINI_API_PATH` in `.env` if your provider expects a different path.

Google Generative Language (optional)

If you want to call Google's Generative Language `generateContent` endpoint (example in your message), set the following in your `.env.local`:

GEMINI_BASE_URL=https://generativelanguage.googleapis.com
GEMINI_API_PATH=/v1beta/models/gemini-2.0-flash:generateContent
GOOGLE_API_KEY=your_google_api_key_here

Notes:
- This server supports either a Bearer-style `GEMINI_API_KEY` (Authorization: Bearer ...) or the Google `GOOGLE_API_KEY` (X-goog-api-key header). If both are present the Google key takes precedence for request headers.
- Do NOT paste API keys into chat or commit them to git. Put them in `.env.local` and add that file to `.gitignore`.
- After updating `.env.local`, restart the server and run `npm run smoke` to test.

Quick curl examples

1) Basic POST to your running server (local):

   curl -X POST http://localhost:3000/api/ask \
     -H "Content-Type: application/json" \
     -d '{"prompt":"Who was Ada Lovelace?"}'

2) If you need to inspect raw response:

   curl -i -X POST http://localhost:3000/api/ask -H "Content-Type: application/json" -d '{"prompt":"Hello"}'

Smoke test

After installing dependencies and starting the server, run:

   npm run smoke

This will POST a short prompt to `POST /api/ask` and print the response.

Video recording checklist (Phase 5 deliverables)

Video 1 — Express App Setup & Structure (2-5 min):
- Show `backend/package.json` and list installed packages (express, axios, dotenv, cors).
- Open `backend/server.js` and explain `express()`, `app.use(express.json())`, static serving, and `app.listen()`.
- Show the folder layout (backend/, frontend/, docs/).

Video 2 — Gemini API Backend Integration (2-5 min):
- Open `backend/controllers/geminiController.js`. Explain request validation and the payload sent to Gemini.
- Show `backend/config/geminiConfig.js` and explain how the API key is loaded from `.env` and added to headers.
- Explain how the backend processes the Gemini response and returns a normalized `answer` plus raw `data`.

Video 3 — Full Frontend-Backend Interaction Demo (2-5 min):
- Open `frontend/index.html` and `frontend/script.js`.
- Start your server and show the Network tab in browser DevTools while submitting a prompt.
- Show the server console logs (the request hitting `/api/ask`) and the response appearing on the frontend.

Notes on environment variables and safety

- Use `.env.local` (or a secrets manager) in production; never commit secrets to Git.
- The sample `.env` in this repo uses placeholders. Replace with real values.

