# Connecting Novus.ai to Redline

Novus.ai is required for the Everyone Ships Now hackathon submission. Follow these steps after deploying Redline to Vercel and pushing the code to GitHub.

## What Novus does
Novus reads your GitHub repo, automatically maps all routes and user flows, and opens a pull request to add instrumentation. Once merged, it tracks real user behavior, session replays, and friction points — all without manual event tagging.

## Setup steps

### Step 1 — Push to GitHub
Make sure your Redline project is in a public GitHub repository. The repo must be public for the hackathon submission.

```bash
git init
git add .
git commit -m "Initial commit — Redline design critique tool"
git remote add origin https://github.com/YOUR_USERNAME/redline.git
git push -u origin main
```

### Step 2 — Sign up at Novus
Go to [novus.pendo.io](https://novus.pendo.io) and create a free account. Novus is free during open beta — no credit card required.

### Step 3 — Connect your GitHub repo
Inside the Novus dashboard:
1. Click "Connect repository"
2. Authorise Novus to access your GitHub account
3. Select the `redline` repository
4. Novus will scan the codebase (takes 5–10 minutes)

### Step 4 — Review and merge the instrumentation PR
Novus will open a pull request on your GitHub repo titled something like "Add Novus instrumentation". Review it, then merge it:

```bash
git pull origin main
```

Or merge it directly on GitHub. This PR adds the analytics tracking that Novus needs.

### Step 5 — Deploy with the merged PR
If you're on Vercel with auto-deploy, it will redeploy automatically. Otherwise:

```bash
git pull && vercel --prod
```

### Step 6 — Verify in the Novus dashboard
Go back to your Novus dashboard. Once real users start visiting your deployed Redline URL, you'll see:
- Sessions being recorded
- Flow maps of routes users travel through
- Friction points Novus has detected
- Any broken flows or dead ends

### Step 7 — Screenshot for hackathon submission
The hackathon requires: "Confirmation that Novus.ai is installed on the project via a screenshot of your Novus dashboard."

Take a screenshot showing:
- The Novus dashboard with your Redline project connected
- At least one session or flow visible
- The project name "redline" visible in the dashboard

This screenshot goes in your Devpost submission.

## Key flows Novus will track in Redline

Because we've added `data-novus` attributes throughout the codebase, Novus will be able to track these specific user flows:

| Flow | What Novus tracks |
|------|-------------------|
| Landing → New session | Click on `start-critique-cta` |
| Session setup | Form completion steps 1→2→3, `create-session-submit` |
| Reviewer journey | Page load, image view, form fill, `submit-review` |
| Vagueness friction | `submit-despite-vagueness-warning` events |
| Designer dashboard | Session poll, `close-and-summarize` click |
| Report view | `view-full-report`, `print-report` |

## Troubleshooting

**Novus PR didn't appear after 10 minutes?**
Go to your Novus dashboard and click "Re-scan repository".

**Sessions not showing in dashboard?**
Make sure you're accessing the *deployed Vercel URL*, not localhost. Novus only tracks production traffic.

**GitHub repo is private?**
The hackathon requires a public repo. Go to Settings → Visibility → Make public.
