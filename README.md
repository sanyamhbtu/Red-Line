# Redline — Structured Design Critique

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
- **Vercel** deployment target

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

## User flows

1. **Designer** creates a session at `/new` and shares the reviewer link.
2. **Reviewers** open the link, identify themselves, and submit guided feedback. The AI blocks vague responses ("make it pop") with warm, specific prompts.
3. **Designer** closes the session and the AI generates a structured summary — themes, agree/debate points, action items, and open questions.
4. **Everyone** gets a shareable, printable report.

## Hackathon

Built for the **Everyone Ships Now** hackathon by **Mind the Product × Novus.ai**, June 2026.
