# SRM Round 1 - Full Stack Engineering Challenge (Sample Project)

This repository contains a complete, submission-ready sample implementation using:
- Backend: Node.js + Express
- Frontend: Plain HTML/CSS/JavaScript (single-page)

## Project Structure

- `backend/` - REST API with `POST /bfhl`
- `frontend/` - UI to submit node entries and display processed output

## Backend Setup

1. Open terminal in `backend/`
2. Install dependencies:
   - `npm install`
3. Copy environment file:
   - `copy .env.example .env` (Windows PowerShell)
4. Update `.env` with your real values:
   - `USER_ID=fullname_ddmmyyyy`
   - `EMAIL_ID=your_college_email`
   - `COLLEGE_ROLL_NUMBER=your_roll_number`
5. Start server:
   - `npm start`

API runs at: `http://localhost:3000`

## Backend API

### Endpoint

- `POST /bfhl`
- `Content-Type: application/json`

### Request body

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

### Local test via curl

```bash
curl -X POST http://localhost:3000/bfhl \
  -H "Content-Type: application/json" \
  -d "{\"data\":[\"A->B\",\"A->C\",\"B->D\"]}"
```

## Frontend Setup

`frontend/` is a static site. You can host it on Netlify/Vercel static hosting.

For local usage, open `frontend/index.html` in browser, or use any static server extension.

### Frontend flow

1. Enter **Backend API Base URL** only (example: `https://your-backend.onrender.com`)
2. Paste node inputs in textarea (comma/newline-separated)
3. Click **Analyze Hierarchies**
4. UI appends `/bfhl`, calls API, and renders:
   - Hierarchies (tree or cycle state)
   - Invalid entries
   - Duplicate edges
   - Summary

## Hosting Guidance

### Backend
- Recommended: Render / Railway / Vercel Serverless / Cyclic
- Ensure CORS is enabled (already enabled in code)

#### Render (quick path)
1. Push this repository to GitHub as a public repo.
2. In Render, create a new **Web Service** from this GitHub repo.
3. Render detects `render.yaml` and uses:
   - Root directory: `backend`
   - Build: `npm install`
   - Start: `npm start`
4. Add environment variables in Render dashboard:
   - `USER_ID`
   - `EMAIL_ID`
   - `COLLEGE_ROLL_NUMBER`
5. Deploy and copy the base URL:
   - Example: `https://your-backend.onrender.com`

### Frontend
- Recommended: Netlify / Vercel static deployment
- Set backend base URL in UI after deploy

#### Netlify (quick path)
1. In Netlify, import your GitHub repo.
2. Netlify uses `netlify.toml`:
   - Publish directory: `frontend`
3. Deploy and copy the frontend URL.
4. Open the frontend URL and set **Backend API Base URL** to your Render base URL.

## Submission Checklist Mapping

Use these values in the challenge form:
1. **Hosted API base URL**: `https://<your-backend-domain>` (do not append `/bfhl`)
2. **Hosted frontend URL**: `https://<your-frontend-domain>`
3. **GitHub repo URL**: public repository link

## Quality Notes

- Handles invalid formats, self-loops, duplicates, multi-parent conflict rules, cycle detection, depth calculation, and summary tie-breakers.
- Includes backend tests in `backend/test/bfhlService.test.js`.
- Designed to handle up to 50 nodes within required latency constraints.
