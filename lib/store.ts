import { Session, FeedbackEntry, SummaryReport, SessionStatus, Reviewer, Project } from './types';
import { getDb } from './mongodb';

/**
 * Data store with two backends:
 *  - MongoDB when MONGODB_URI is set. This is the production path. Sessions,
 *    projects, and feedback all live here. Feedback is embedded in the session
 *    document and appended with an atomic `$push`, so concurrent reviewers never
 *    overwrite each other.
 *  - In-memory Map fallback when no DB is configured. Convenient for a quick
 *    local spin, but does NOT work on serverless (each request can hit a
 *    different, empty instance), so shared links break in production without a DB.
 *
 * Documents are stored with the entity `id` mirrored into Mongo's `_id` so
 * lookups by id are primary-key fast.
 */

// ---------- in-memory fallback ----------
declare global {
  // eslint-disable-next-line no-var
  var sessionStore: Map<string, Session> | undefined;
  // eslint-disable-next-line no-var
  var projectStore: Map<string, Project> | undefined;
}
const memSessions: Map<string, Session> =
  global.sessionStore ?? (global.sessionStore = new Map());
const memProjects: Map<string, Project> =
  global.projectStore ?? (global.projectStore = new Map());

// ---------- doc <-> entity mapping ----------
/** Recompute each reviewer's hasSubmitted from the feedback that's actually in. */
function withSubmittedFlags(reviewers: Reviewer[], feedback: FeedbackEntry[]): Reviewer[] {
  const submitted = new Set(feedback.map((f) => f.reviewerName));
  return (reviewers || []).map((r) => ({
    ...r,
    hasSubmitted: r.hasSubmitted || submitted.has(r.name),
  }));
}

function docToSession(doc: any): Session {
  const feedback: FeedbackEntry[] = doc.feedback || [];
  return {
    id: doc.id,
    createdAt: doc.createdAt,
    status: doc.status,
    ownerId: doc.ownerId,
    projectId: doc.projectId,
    designerName: doc.designerName,
    designTitle: doc.designTitle,
    assets: doc.assets || [],
    goal: doc.goal,
    targetUser: doc.targetUser,
    fidelity: doc.fidelity,
    designType: doc.designType,
    feedbackFocus: doc.feedbackFocus,
    doNotCritique: doc.doNotCritique,
    reviewers: withSubmittedFlags(doc.reviewers || [], feedback),
    feedback,
    summary: doc.summary || undefined,
  };
}

function docToProject(doc: any): Project {
  return {
    id: doc.id,
    ownerId: doc.ownerId,
    name: doc.name,
    description: doc.description || undefined,
    color: doc.color || undefined,
    createdAt: doc.createdAt,
  };
}

// ---------- sessions ----------

export async function createSession(session: Session): Promise<void> {
  const db = await getDb();
  if (!db) {
    memSessions.set(session.id, session);
    return;
  }
  await db.collection('sessions').insertOne({ _id: session.id as any, ...session });
}

export async function getSession(id: string): Promise<Session | undefined> {
  const db = await getDb();
  if (!db) return memSessions.get(id);
  const doc = await db.collection('sessions').findOne({ _id: id as any });
  return doc ? docToSession(doc) : undefined;
}

export async function getSessionStatus(id: string): Promise<SessionStatus | null> {
  const db = await getDb();
  if (!db) return memSessions.get(id)?.status ?? null;
  const doc = await db
    .collection('sessions')
    .findOne({ _id: id as any }, { projection: { status: 1 } });
  return (doc?.status as SessionStatus) ?? null;
}

/** Atomic, concurrency-safe append — each call is an independent `$push`. */
export async function addFeedback(sessionId: string, entry: FeedbackEntry): Promise<void> {
  const db = await getDb();
  if (!db) {
    const s = memSessions.get(sessionId);
    if (!s) return;
    s.feedback.push(entry);
    s.reviewers = s.reviewers.map((r) =>
      r.name === entry.reviewerName ? { ...r, hasSubmitted: true } : r
    );
    return;
  }
  await db
    .collection('sessions')
    .updateOne({ _id: sessionId as any }, { $push: { feedback: entry } as any });
}

export async function setSummary(id: string, summary: SummaryReport): Promise<void> {
  const db = await getDb();
  if (!db) {
    const s = memSessions.get(id);
    if (s) {
      s.summary = summary;
      s.status = 'summarized';
    }
    return;
  }
  await db
    .collection('sessions')
    .updateOne({ _id: id as any }, { $set: { summary, status: 'summarized' } });
}

export async function updateSession(
  id: string,
  patch: Partial<Pick<Session, 'status' | 'summary'>>
): Promise<Session | undefined> {
  const db = await getDb();
  if (!db) {
    const s = memSessions.get(id);
    if (!s) return undefined;
    Object.assign(s, patch);
    return s;
  }
  const set: Record<string, unknown> = {};
  if (patch.status !== undefined) set.status = patch.status;
  if (patch.summary !== undefined) set.summary = patch.summary;
  if (Object.keys(set).length > 0) {
    await db.collection('sessions').updateOne({ _id: id as any }, { $set: set });
  }
  return getSession(id);
}

/** All sessions in a project, newest first. */
export async function getSessionsByProject(projectId: string): Promise<Session[]> {
  const db = await getDb();
  if (!db) {
    return [...memSessions.values()]
      .filter((s) => s.projectId === projectId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const docs = await db
    .collection('sessions')
    .find({ projectId })
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map(docToSession);
}

// ---------- projects ----------

export async function createProject(project: Project): Promise<void> {
  const db = await getDb();
  if (!db) {
    memProjects.set(project.id, project);
    return;
  }
  await db.collection('projects').insertOne({ _id: project.id as any, ...project });
}

export async function getProject(id: string): Promise<Project | undefined> {
  const db = await getDb();
  if (!db) return memProjects.get(id);
  const doc = await db.collection('projects').findOne({ _id: id as any });
  return doc ? docToProject(doc) : undefined;
}

/** All projects owned by a user, newest first. */
export async function getProjectsByOwner(ownerId: string): Promise<Project[]> {
  const db = await getDb();
  if (!db) {
    return [...memProjects.values()]
      .filter((p) => p.ownerId === ownerId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const docs = await db
    .collection('projects')
    .find({ ownerId })
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map(docToProject);
}
