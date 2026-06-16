# Documentation Compliance Agent

A full-stack MERN application that automatically verifies if a live web application conforms to its official design and functional guidelines. Built as an automated 4-stage pipeline: **Ingest PDF → Extract UI → AI Compare → Report**.

## Tech Stack

- **Frontend:** React 18, React Router, Recharts, Axios
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Scraping:** Puppeteer (headless Chrome) with HTTP fallback
- **AI Engine:** Google Gemini API (with rule-based fallback)

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  React App   │────▶│  Express API │────▶│   MongoDB    │
│  (port 3001) │     │  (port 5000) │     │  (27017)     │
└──────────────┘     └──────┬───────┘     └──────────────┘
                            │
                   ┌────────┼────────┐
                   │        │        │
              PDF Parser  Scraper  AI Agent
              (pdf-parse) (puppeteer) (gemini/rules)
```

## Setup Instructions

### Prerequisites
- Node.js >= 18
- MongoDB running locally on port 27017
- (Optional) Google Gemini API key for LLM-powered comparison

### Backend

```bash
cd server
npm install
# Edit .env with your MONGO_URI and optional GEMINI_API_KEY
npm run dev
```

### Frontend

```bash
cd client
npm install
npm start
```

The frontend runs on **http://localhost:3001** and the backend on **http://localhost:5000**.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check + MongoDB status |
| POST | `/api/guidelines/upload` | Upload & parse PDF |
| GET | `/api/guidelines` | List parsed rules |
| DELETE | `/api/guidelines/:id` | Delete a rule |
| POST | `/api/extract/run` | Trigger UI scraping |
| GET | `/api/extract/states` | List extracted UI states |
| POST | `/api/compare/run` | Run AI comparison agent |
| GET | `/api/compare/results` | Get comparison results |
| GET | `/api/reports` | List all reports |
| GET | `/api/reports/:id` | Get full report detail |

## Architectural Decisions & Tool Justification

1. **pdf-parse** was chosen over alternatives like `pdf-lib` or `pdf2json` because it provides clean text extraction with minimal setup — ideal for extracting guideline rules from structured PDFs.

2. **Puppeteer** was selected for UI extraction because the target app (WaiverPro) loads content dynamically via JavaScript. A headless browser is required to capture the fully rendered DOM, handle authentication, and take screenshots. An HTTP fallback using `axios` + regex is included for environments where Puppeteer cannot be installed.

3. **Dual comparison engine** (Gemini LLM + rule-based fallback): The AI agent uses Google Gemini when an API key is available for nuanced semantic comparison. Without it, a rule-based engine using cosine similarity and keyword matching provides functional comparison. This ensures the system works out of the box without external API dependencies.

4. **MongoDB** was chosen as it handles the semi-structured nature of UI states and comparison results well, and aligns with the MERN stack requirement.

5. **Recharts** was used for the compliance donut chart on the dashboard — it's lightweight, React-native, and SSR-friendly.

## Known Limitations

- **Puppeteer Chrome download**: First run downloads ~170MB Chromium binary.
- **Rate limiting**: No rate limiting on the Gemini API calls — large guideline sets may hit quota.
- **Single-page apps**: The scraper discovers routes via anchor tags; client-side-only routes without `<a>` tags may be missed.
- **PDF parsing heuristics**: The section/rule extraction relies on heading patterns — unconventional PDF formatting may reduce accuracy.
- **No authentication**: The dashboard itself has no auth (the WaiverPro scraper handles target-app auth).

## What I Would Improve Next

1. **WebSocket progress**: Replace polling with WebSocket for real-time extraction/comparison progress.
2. **Screenshot diffing**: Visual regression testing using pixel-level comparison (e.g., `pixelmatch`).
3. **Vector DB / RAG**: Use embeddings + vector search for more accurate guideline-to-UI matching.
4. **Job queue**: Use Bull/BullMQ for background jobs instead of `setImmediate`.
5. **Test suite**: Add Jest + Supertest for API tests, React Testing Library for frontend.
6. **Docker compose**: Single-command setup for MongoDB + server + client.
