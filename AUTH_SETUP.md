# Auth setup (GitHub + Google)

Redline uses **NextAuth (Auth.js v5)** for sign-in. Designers log in with GitHub
or Google to create projects and view their private reports. Invited reviewers
do **not** need an account — they just open the share link and submit.

## 1. Secret

Generate a signing secret and put it in `.env.local`:

```bash
openssl rand -base64 32
```

```env
AUTH_SECRET=the_generated_value
NEXTAUTH_URL=http://localhost:3000      # your deployed URL in production
```

## 2. GitHub OAuth app

1. Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**
   ([github.com/settings/developers](https://github.com/settings/developers)).
2. **Homepage URL**: `http://localhost:3000` (your domain in production).
3. **Authorization callback URL**:
   `http://localhost:3000/api/auth/callback/github`
   (and `https://YOUR-DOMAIN/api/auth/callback/github` for production).
4. Copy the Client ID and generate a Client secret:

```env
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

## 3. Google OAuth client

1. Go to **Google Cloud Console → APIs & Services → Credentials**
   ([console.cloud.google.com/apis/credentials](https://console.cloud.google.com/apis/credentials)).
2. **Create credentials → OAuth client ID → Web application**.
3. **Authorized redirect URIs**:
   `http://localhost:3000/api/auth/callback/google`
   (and `https://YOUR-DOMAIN/api/auth/callback/google` for production).
4. Copy the values:

```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

> Google also requires the OAuth consent screen to be configured. While testing,
> add your own Google account as a **Test user** so sign-in is allowed before the
> app is published.

## 4. Deploying (Vercel)

Add every variable above in **Project → Settings → Environment Variables**, set
`NEXTAUTH_URL` to your deployed URL, and update both OAuth apps' callback URLs to
the production domain. Then redeploy.

## How access works

- **Sessions/feedback** are stored per session; the feedback API stays public so
  invited reviewers can submit without logging in.
- **Reports and the session dashboard are owner-only.** The report API returns
  the AI summary and reviewer feedback only to the user who created the session;
  everyone else gets just the design + brief needed to review. The `/dashboard`,
  `/session/[id]/summary`, and `/session/[id]/report` pages all check ownership.
- A user's id (from MongoDB) is attached to the JWT and copied onto every session
  as `session.user.id`, which is what ownership checks compare against.
