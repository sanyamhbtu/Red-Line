'use client';

import { SessionProvider } from 'next-auth/react';

/** Client-side session context so `useSession()` works in client components. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
