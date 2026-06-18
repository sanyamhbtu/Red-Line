import { MongoClient, Db } from 'mongodb';

/**
 * Shared MongoDB connection.
 *
 * Redline uses MongoDB as its single datastore — sessions, embedded feedback,
 * projects, and the NextAuth user/account collections all live here. Set
 * MONGODB_URI to enable it (locally that's usually mongodb://127.0.0.1:27017).
 *
 * When MONGODB_URI is NOT set, every helper here returns null and the store
 * (lib/store.ts) falls back to an in-memory Map — fine for a quick local spin,
 * but NOT safe on serverless (each request can hit a different, empty instance).
 *
 * The connect promise is cached on `globalThis` so Next.js hot-reload in dev
 * doesn't open a new connection on every change. If a connection attempt fails
 * (e.g. local mongod not started yet) the cached promise is cleared so the next
 * request retries instead of failing forever until a restart.
 */

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'redline';

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

/** True when a MongoDB connection is configured. */
export function hasMongo(): boolean {
  return Boolean(uri);
}

/**
 * The connected-client promise. Used by the NextAuth MongoDB adapter and by the
 * store. Throws if MONGODB_URI is not set — callers that may run without a DB
 * should guard with hasMongo() first.
 */
export function getClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error('MONGODB_URI is not set — no MongoDB connection available.');
  }
  if (!global._mongoClientPromise) {
    const client = new MongoClient(uri);
    global._mongoClientPromise = client.connect().catch((err) => {
      // Don't cache a permanently-rejected promise — let the next call retry.
      global._mongoClientPromise = undefined;
      throw err;
    });
  }
  return global._mongoClientPromise;
}

/** Returns the app database, or null when no MongoDB is configured. */
export async function getDb(): Promise<Db | null> {
  if (!uri) return null;
  const client = await getClientPromise();
  return client.db(dbName);
}
