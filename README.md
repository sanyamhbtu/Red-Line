# Redline — Structured Design Critique

> **🔴 Live site: [https://red-line-one.vercel.app/](https://red-line-one.vercel.app/)**

Redline is an AI-powered design critique facilitation tool. Designers upload their work, set a brief, and share a link with reviewers. AI guides every reviewer to give structured, specific feedback — blocking vague responses and clustering observations into actionable themes.

## The problem it solves

Design critique sessions fail for three reasons:

1. **Vague feedback** — "make it pop", "I don't like it", "it feels off". The designer is left guessing.
2. **HiPPO dynamics** — the Highest Paid Person's Opinion drowns out everyone else.
3. **No documentation** — nothing gets written down, so the same arguments happen again next week.

Redline fixes all three: it enforces a feedback framework, keeps reviewers anonymous until the designer reveals names, and turns every session into a shareable, printable report.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript** (strict mode)
- **Tailwind CSS** + CSS custom properties — no component libraries, everything built from scratch
- **Groq API** (OpenAI-compatible, via the `openai` SDK pointed at `https://api.groq.com/openai/v1`, model `llama-3.3-70b-versatile`) for vagueness checks and summary generation
- **Storage** — MongoDB for sessions, embedded feedback (appended atomically with `$push`), projects, and auth users; falls back to an in-memory `Map` for local dev when no DB is configured (see [`DATABASE_SETUP.md`](./DATABASE_SETUP.md))
- **Auth** — NextAuth / Auth.js v5 with GitHub + Google OAuth; reports are private to the designer who owns the work (see [`AUTH_SETUP.md`](./AUTH_SETUP.md))
- **Vercel** deployment — live at [https://red-line-one.vercel.app/](https://red-line-one.vercel.app/)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

Set in `.env.local`:
- `GROK_API_KEY` — your Groq key (from console.groq.com)
- `MONGODB_URI` — e.g. `mongodb://127.0.0.1:27017` for local Mongo (see [`DATABASE_SETUP.md`](./DATABASE_SETUP.md))
- `AUTH_SECRET` + GitHub/Google OAuth credentials (see [`AUTH_SETUP.md`](./AUTH_SETUP.md))

Open [http://localhost:3000](http://localhost:3000).

## Connecting Novus.ai

This project is submitted to the "Everyone Ships Now" hackathon by Mind the Product × Novus.ai. To connect Novus.ai analytics:

1. Push this repo to a **public** GitHub repository.
2. Connect the GitHub repo at [novus.pendo.io](https://novus.pendo.io).
3. Novus scans the codebase and opens a **pull request** to auto-instrument the app.
4. Merge the PR — analytics begin tracking sessions.

This is required for the hackathon submission. See [`NOVUS_SETUP.md`](./NOVUS_SETUP.md) for the full step-by-step guide.

## Project structure

| Route | Page | What it does | Access |
|-------|------|--------------|--------|
| `/` | Landing | Vintage academic marketing page explaining the product | Public |
| `/login` | Sign in | GitHub + Google OAuth | Public |
| `/dashboard` | Reviewer dashboard | Project folders, each holding that project's reports | Owner |
| `/new` | Setup form | Pick/create a project, then a 3-step wizard: the design → the brief → reviewers | Logged in |
| `/session/[id]` | Reviewer page | Guided 5-question critique form with AI vagueness checks | Public (no feedback/report exposed) |
| `/session/[id]/summary` | Designer dashboard | Reviewer status, close & summarize, AI report | Owner |
| `/session/[id]/report` | Action report | Printable, shareable critique document | Owner |

## System design & architecture

Redline is a single Next.js 14 (App Router) application deployed to Vercel. The browser, server-rendered pages, and API route handlers all ship from the same codebase; the only external dependencies are MongoDB (persistence), Groq (AI inference), and the OAuth providers (auth).

### High-level architecture

```
                          ┌──────────────────────────────────────────────┐
                          │                  BROWSER                      │
                          │  Designer (owner)        Reviewer (anon link)  │
                          └───────────────┬──────────────────┬────────────┘
                                          │                  │
                                  HTTPS   │                  │  HTTPS
                                          ▼                  ▼
        ┌────────────────────────────────────────────────────────────────────────┐
        │                   VERCEL  ·  Next.js 14 App Router                       │
        │                                                                          │
        │   Server Components / Pages            Route Handlers (/app/api/*)       │
        │   ┌─────────────────────────┐         ┌──────────────────────────────┐  │
        │   │ /              landing   │         │ POST /api/sessions   create  │  │
        │   │ /login         OAuth     │         │ POST /api/feedback   submit  │  │
        │   │ /dashboard     projects  │◄───────►│ POST /api/validate-feedback  │  │
        │   │ /new           wizard    │         │ POST /api/summarize/[id]     │  │
        │   │ /session/[id]  critique  │         │ POST /api/ai-critique/[id]   │  │
        │   │ /…/summary     owner     │         │ GET  /api/sessions/[id]      │  │
        │   │ /…/report      report    │         │ …    /api/projects           │  │
        │   └─────────────────────────┘         └──────────────────────────────┘  │
        │                │                              │            │             │
        │      NextAuth (Auth.js v5)            lib/store.ts    lib/grok.ts        │
        │      session / ownership guard       (data access)   (AI client)        │
        └────────────────────┬──────────────────────┬───────────────────┬─────────┘
                             │                       │                   │
                  OAuth      │              MongoDB  │           Groq API│
                  ▼          ▼                       ▼                   ▼
            ┌───────────┐ ┌──────────┐      ┌─────────────────┐  ┌──────────────────┐
            │  GitHub   │ │  Google  │      │  MongoDB Atlas  │  │  Groq (LLM)      │
            │  OAuth    │ │  OAuth   │      │  sessions /     │  │  llama-3.3-70b   │
            │           │ │          │      │  projects       │  │  + llama-4-scout │
            └───────────┘ └──────────┘      └─────────────────┘  │  (vision)        │
                                                                 └──────────────────┘
```

### Layered structure

| Layer | Lives in | Responsibility |
|-------|----------|----------------|
| **Presentation** | `app/**/page.tsx`, `components/**` | Server Components render pages; small client components handle interactivity (forms, print). No component libraries — UI is hand-built on Tailwind + CSS variables. |
| **API / control** | `app/api/**/route.ts` | Stateless route handlers. Validate input, enforce ownership via the auth session, orchestrate store + AI calls. |
| **Auth** | `lib/auth.ts`, `app/api/auth/[...nextauth]` | NextAuth / Auth.js v5 with GitHub + Google. The session identifies the owner; reports are private to the designer who created them. |
| **Domain access** | `lib/store.ts`, `lib/types.ts` | Single data-access seam. Maps entities ↔ Mongo documents. Swappable backend (Mongo or in-memory). |
| **AI** | `lib/grok.ts`, `lib/critiqueQuestions.ts` | Groq client (OpenAI-compatible SDK). Two text calls (vagueness check, summary) plus a multimodal vision critique. |
| **Persistence** | MongoDB (or in-memory `Map` fallback) | `sessions` collection embeds `feedback[]`; `projects` collection. Entity `id` mirrored into `_id` for primary-key lookups. |

### Data model

```
Project (1) ──< (N) Session ──< (N) FeedbackEntry        SummaryReport
  id              id   ◄─ embeds ─ reviewers[]              (one per session,
  ownerId         ownerId          feedback[]   ──────────► generated by AI)
  name            projectId        assets[]
                  status           summary?
```

- **Feedback is embedded** in the session document, not a separate collection. New feedback is appended with an atomic MongoDB `$push`, so concurrent reviewers never overwrite one another (no read-modify-write race).
- **`reviewers[].hasSubmitted`** is recomputed from the feedback that actually landed, so status stays correct even under concurrent writes.
- **Design assets** (image data URLs / PDF / Figma links) are stored on the session so the vision model can read them directly.

### Two AI critique paths

Redline supports **human-reviewed** and **AI-only** critique through the same `SummaryReport` shape, so both render in the identical dashboard/report UI:

1. **Human path** — reviewers submit guided answers → `POST /api/validate-feedback` runs a *vagueness check* (`checkFeedbackVagueness`, text model) that blocks "make it pop"–style responses in real time → on close, `POST /api/summarize/[id]` clusters all feedback into themes, action items, agree/debate points (`generateSummary`).
2. **Vision path** — `POST /api/ai-critique/[id]` sends the uploaded design image(s) to a multimodal model (`generateVisionCritique`, `llama-4-scout`) which produces the same structured report with no human reviewers required.

### Request lifecycle (reviewer submitting feedback)

```
Reviewer types answer
   └─► POST /api/validate-feedback ──► lib/grok.ts ──► Groq (text) ──► {valid, issues[]}
          vague?  ─ yes ─► inline warm prompt, block submit
                  ─ no  ─► POST /api/feedback ──► lib/store.ts ──► MongoDB  $push feedback
                                                                   (atomic, race-free)
```

### Key design decisions

- **One data-access seam (`lib/store.ts`).** Every read/write goes through it, so the in-memory fallback and Mongo are interchangeable and the rest of the app never touches the DB driver.
- **Serverless-friendly.** Route handlers are stateless; all state is in Mongo. The in-memory `Map` is dev-only — on serverless each request can hit a fresh instance, so shared links require a real DB.
- **OpenAI-compatible AI client.** Pointing the `openai` SDK at Groq's `…/openai/v1` base URL means the AI provider/model is a swap of two env vars (`GROK_MODEL`, `GROK_VISION_MODEL`), not a code change.
- **Anonymity by default.** Reviewer identities are withheld until the designer reveals them; the public `/session/[id]` page never exposes other feedback or the report.

## User flows

1. **Designer** creates a session at `/new` and shares the reviewer link.
2. **Reviewers** open the link, identify themselves, and submit guided feedback. The AI blocks vague responses ("make it pop") with warm, specific prompts.
3. **Designer** closes the session and the AI generates a structured summary — themes, agree/debate points, action items, and open questions.
4. **Everyone** gets a shareable, printable report.

## Hackathon

Built for the **Everyone Ships Now** hackathon by **Mind the Product × Novus.ai**, June 2026.
