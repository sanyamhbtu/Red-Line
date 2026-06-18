import 'next-auth';
import 'next-auth/jwt';

/**
 * Augment NextAuth types so the user id we attach in lib/auth.ts callbacks is
 * typed everywhere we read it (ownership checks on sessions/projects).
 */
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    uid?: string;
  }
}
