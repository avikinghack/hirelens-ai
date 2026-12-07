# HireLens AI

A Gemini-powered AI Resume Analyzer built for the 3-Hour Gemini API Hackathon.

## Features
- Upload a text-based PDF or TXT resume (up to 8 MB).
- Extract PDF text in the browser with PDF.js.
- Compare resume evidence with a target job role using Google Gemini.
- Structured output: match score, strengths, matched skills, skill gaps, improvements, ATS tips and interview questions.
- Download a plain-text report.
- Responsive dashboard UI.

## Stack
- React + Vite
- Vercel Serverless Function (Node.js)
- Google Gemini API
- PDF.js

## Run locally
1. Install Node.js 20+.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` from `.env.example` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_real_key
   GEMINI_MODEL=gemini-2.5-flash
   ```
4. Run the frontend:
   ```bash
   npm run dev
   ```
   For local API routes, install Vercel CLI and run `vercel dev` instead of `npm run dev`.

## Deploy to Vercel
1. Push this project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Framework preset: **Vite**. Build command: `npm run build`; output directory: `dist`.
4. In **Project → Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google AI Studio API key
   - `GEMINI_MODEL` = `gemini-2.5-flash` (optional)
5. Redeploy after adding environment variables.

The `/api/analyze` serverless function is deployed automatically by Vercel. Do not put the Gemini key in `VITE_` variables or commit `.env.local`.

## Notes
- Scanned/image-only PDFs may not contain extractable text; use an OCR/text PDF or TXT file.
- Resume text is sent to Gemini for analysis. Do not upload sensitive information you do not want processed by the AI provider.
- The match score is an AI estimate, not a hiring decision.
- Add rate limiting, abuse monitoring and a privacy notice before production use.
