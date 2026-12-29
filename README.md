# TalentForge — Privacy-First AI Resume Builder

[![Build and checks](https://github.com/Dev-belani15/resume-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/Dev-belani15/resume-builder/actions/workflows/ci.yml)

![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white) ![Groq](https://img.shields.io/badge/Groq-F55036?logo=groq&logoColor=white) ![Privacy First](https://img.shields.io/badge/Privacy%20First-2ea44f)

Build a resume from zero or improve an existing PDF/DOCX with privacy-first AI feedback and free PDF & DOCX exports.

[**Open TalentForge**](https://talentforge.embarko.app/)

## Features

- **Two Entry Doors**
  - **I have a resume (`/improve`)**: drag-and-drop or file-pick PDF/DOCX (max 5 MB, parsed locally in the browser with `pdf.js` and `mammoth.js`) or paste plain text. Includes clear errors for wrong file types, oversized files, and scanned/image-only PDFs.
  - **Start from zero (`/build`)**: guided single-column form (Basics, Summary, Skills, Experience, Projects, Education, Extras) with live preview on every keystroke, `Load sample` & `Clear` controls, and automatic browser `localStorage` draft saving.
- **Privacy-First AI Review (`/api/improve`)**
  - Personal details (name, email, phone, profile links) are masked locally in the browser (`{{NAME}}`, `{{EMAIL}}`, `{{PHONE}}`, `{{LINK_1}}`) before any AI call and restored locally on return.
  - Uses Groq (`openai/gpt-oss-120b`) as primary provider with automatic single retry fallback to Gemini Flash-Lite (`gemini-2.5-flash-lite`).
  - Returns ATS/clarity score (0–100), score reasons, missing sections, suggested skills, and before/after summary & bullet rewrites with **Accept / Reject** controls. Nothing auto-overwrites user content.
  - UI guard automatically rejects suggestions containing unresolved placeholders or brand-new invented numbers.
- **Two Single-Column ATS-Safe Templates**
  - **1-Page Clean** (Google/Microsoft style) and **2-Page Detailed**, both single-column with zero tables or text boxes.
- **Free Watermark-Free Exports**
  - **Download PDF** via clean `@media print` stylesheet (no UI chrome, clean page breaks).
  - **Download DOCX** generated directly in the browser using `docx` with clickable links and empty sections omitted.
- **GitHub Project Import**
  - Fetch public repositories directly from the GitHub public API (no token required) and import selected repos as editable project entries.
- **No Accounts, No Database, No Logging**
  - Zero server-side resume storage and zero logging of resume text or API keys.

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Browser Parsing** (lazy-loaded only on `/improve`): `pdfjs-dist` (local worker served from `/public/pdf.worker.min.mjs`), `mammoth`
- **Browser Export**: `docx` + Print CSS (`window.print()`)
- **Validation**: `zod`
- **AI Providers** (server-side only): Groq (`openai/gpt-oss-120b`) primary, Google Gemini Flash-Lite (`gemini-2.5-flash-lite`) fallback

## Local Setup

```bash
npm install
cp .env.example .env.local
# Add your GROQ_API_KEY and GEMINI_API_KEY to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful Commands

```bash
npm run dev        # Start local dev server
npm run typecheck  # Run TypeScript type checking
npm run test       # Run unit tests (Node built-in test runner)
npm run build      # Create production build
npm run start      # Serve production build locally
```

## Environment Variables

Configure these in `.env.local` locally and in your hosting platform's **server-side environment variables** in production. **Never commit `.env*` files or hardcode keys.**

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Primary AI provider API key (server-side only) |
| `GEMINI_API_KEY` | Automatic fallback AI provider API key (server-side only) |
| `GROQ_MODEL` | Optional override (default: `openai/gpt-oss-120b`) |
| `GEMINI_MODEL` | Optional override (default: `gemini-2.5-flash-lite`) |

## Privacy Architecture

1. **File stays local**: PDF/DOCX bytes are decoded in browser memory using `pdfjs-dist` (with a local worker file in `public/pdf.worker.min.mjs`) and `mammoth`. The file is never uploaded.
2. **Identity masked before AI**: `src/lib/mask.ts` replaces name, email, phone, and profile URLs with placeholders before calling `/api/improve`.
3. **Stateless AI relay**: `/api/improve` sends only the anonymized text to Groq (falling back once to Gemini Flash-Lite if Groq fails or returns 429). It never logs or stores resume content.
4. **Restored locally**: Placeholders are mapped back to your original personal details strictly in the browser.

> Note: This app is honest about its AI boundary — your original **file and identity** stay on your device, while **anonymized resume text** is sent to the configured AI provider when you click **Improve with AI**. See [`/privacy`](src/app/privacy/page.tsx) for full details.

## Deployment Checklist (Embarko or compatible Node.js hosting)

1. Push this repository to GitHub (confirm `.env.local` is ignored by `.gitignore`).
2. Deploy the Next.js app as a server application. TalentForge's current live deployment is on [Embarko](https://talentforge.embarko.app/). A static-only host cannot run the AI review endpoint.
3. Configure the following server-side environment variables using the hosting dashboard:
   - `GROQ_API_KEY`
   - `GEMINI_API_KEY`
4. Deploy the project.
5. Verify the production URL end-to-end:
   - Landing page loads and both doors (`/improve`, `/build`) navigate cleanly.
   - Upload a text PDF/DOCX (and test an invalid file / image-only PDF error message).
   - Run **Improve with AI** and confirm score + accept/reject updates preview only for accepted changes with no placeholders visible.
   - Test both templates, **Download PDF**, and **Download DOCX**.
   - Check `/privacy` and test on mobile viewport width.

## Roadmap

- Optional job-description keyword matcher (client-side diff + masked AI tailoring)
- Additional single-column ATS-safe typography presets
- JSON resume import/export (Standard Resume JSON compatibility)
- Browser-level E2E tests (Playwright) for upload, masking, AI review, and exports

## Author

Built by [Dev Belani](https://github.com/Dev-belani15).

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## Project guidelines

[Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md)
