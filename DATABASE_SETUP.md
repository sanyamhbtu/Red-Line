# Database setup (MongoDB)

Redline uses **MongoDB** as its single datastore — critique sessions, the
feedback embedded in them, projects, and the NextAuth user/account records all
live in one database.

Without a database the app falls back to an in-memory store. That's fine for a
quick local spin, but it **does not work in production** on serverless (Vercel):
every request runs in a separate instance with its own memory, so a session
created by one request won't be found by the next. It also means no login state
persists. Set `MONGODB_URI` for anything real.

## Option A — Local MongoDB (what you already run)

```env
MONGODB_URI=mongodb://127.0.0.1:27017
MONGODB_DB=redline
```

That's it. On first write Redline creates the `redline` database and its
collections automatically — there's no schema to run.

## Option B — MongoDB Atlas (free, for production)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. **Database Access** → add a user with a password.
3. **Network Access** → allow your IP, or `0.0.0.0/0` for Vercel.
4. **Connect → Drivers** → copy the connection string and set:

```env
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_DB=redline
```

## Collections

| Collection        | What it holds                                                      |
|-------------------|--------------------------------------------------------------------|
| `sessions`        | One doc per critique. Feedback is an embedded array, appended with an atomic `$push` so concurrent reviewers never overwrite each other. |
| `projects`        | Project folders. Each session carries a `projectId` + `ownerId`.   |
| `users`, `accounts`, `sessions` (auth), `verification_tokens` | Managed by NextAuth's MongoDB adapter. |

> Note: the NextAuth adapter also has a collection named `sessions` (login
> sessions). Because we use JWT sessions, it stays mostly empty — and it does
> not collide with the app's critique `sessions` collection at the query level
> since the app only ever reads its own documents by `_id`.

## Indexes (optional, recommended for scale)

The app queries projects by owner and sessions by project. For larger datasets
add these once in `mongosh`:

```js
use redline
db.projects.createIndex({ ownerId: 1, createdAt: -1 })
db.sessions.createIndex({ projectId: 1, createdAt: -1 })
db.sessions.createIndex({ ownerId: 1 })
```

## Note on file size

Uploaded designs are stored as base64 inside the session document, and
serverless functions cap request bodies at ~4.5 MB, so the uploader limits files
to **4 MB each**. Fine for typical screenshots and exported PDFs. If you later
need large files, store them in object storage (e.g. S3 / Vercel Blob) and keep
only the URL in the document.
