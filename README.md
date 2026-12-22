# Khelad Matter — AI CV Builder

A bilingual Arabic/English CV builder starter built with Next.js, TypeScript, and a responsive SaaS interface.

## Features included
- Arabic RTL and English LTR interface.
- Responsive workspace and guided CV editor.
- Local autosave for the current draft.
- Live CV preview.
- PDF/DOCX text extraction in the browser (PDF text layer; DOCX raw text).
- Server-side Gemini AI writing endpoint.
- Basic advisory ATS completeness checks.
- DOCX export.
- Print stylesheet for saving the CV as PDF.

## Requirements
- Node.js 20.9+ (Node 22 LTS recommended).
- npm.

## Run locally
```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY to .env.local to enable AI
npm run dev
```
Open http://localhost:3000

## Environment variables
- `GEMINI_API_KEY`: Gemini API key. Server-only; never expose it in browser code.
- `GEMINI_MODEL`: optional model name. Defaults to `gemini-2.5-flash`. Change this to a model currently enabled for your Google AI Studio account.

## Deploy to Render
1. Push this project to a new GitHub repository.
2. In Render, create a **Web Service** connected to that repository.
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Add `GEMINI_API_KEY` and optionally `GEMINI_MODEL` in Render Environment.
6. Deploy.

## Important implementation notes
- The ATS score is an advisory completeness indicator, not a real score from a commercial ATS vendor.
- PDF export uses the browser print dialog. Select **Save as PDF**. This avoids silently producing a broken Arabic PDF with an unshaped font. A server-side PDF export with embedded Arabic font shaping should be added before claiming one-click PDF download.
- CV draft autosave currently uses browser localStorage. Authentication, cloud database, multi-user storage, and saved CV library are not included in this starter.
- PDF extraction requires a text-based PDF. Scanned PDFs need OCR, which is not included yet.
- Upload extraction provides raw text for review; it does not yet automatically map every extracted field into the form.
- The AI endpoint requires a valid Gemini API key configured on the server.
