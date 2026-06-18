import NextAuth from 'next-auth';
import GitHub from 'next-auth/providers/github';
import Google from 'next-auth/providers/google';
import { MongoDBAdapter } from '@auth/mongodb-adapter';
import { hasMongo, getClientPromise } from './mongodb';

/**
 * NextAuth (Auth.js v5) configuration.
 *
 * Providers: GitHub + Google OAuth. Users/accounts are persisted in MongoDB
 * via the adapter when MONGODB_URI is set; sessions themselves use a JWT cookie
 * (no DB round-trip per request). When MongoDB is not configured the app still
 * authenticates — it just doesn't persist the user record.
 *
 * Required env vars (see AUTH_SETUP.md):
 *   AUTH_SECRET            — random secret for signing the JWT
 *   GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET
 *   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
 */

const providers = [
  GitHub({
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
  }),
  Google({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  }),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: hasMongo()
    ? MongoDBAdapter(getClientPromise(), { databaseName: process.env.MONGODB_DB || 'redline' })
    : undefined,
  providers,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      // On sign-in, persist the user id onto the token.
      if (user?.id) token.uid = user.id;
      return token;
    },
    async session({ session, token }) {
      // Expose a stable user id on the session for ownership checks.
      if (session.user) {
        session.user.id = (token.uid as string) || (token.sub as string);
      }
      return session;
    },
  },
});
