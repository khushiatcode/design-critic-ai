# DesignCritic AI

DesignCritic AI is a deploy-ready Next.js 14 app that analyzes UI screenshots with Google Gemini and returns a structured product design critique.

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- Google Gemini API via `@google/generative-ai`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create an environment file:

```bash
cp .env.example .env.local
```

3. Add your Gemini API key:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

4. Run locally:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Build

```bash
npm run build
```

## Vercel Deployment

Set `GEMINI_API_KEY` in your Vercel project environment variables, then deploy.

## API Routes

- `/api/analyze` analyzes uploaded screenshots and returns scored design critique.
- `/api/redesign` generates a targeted redesign handoff spec for a selected issue.
