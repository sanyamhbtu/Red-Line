'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

function LoginCard() {
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') || '/dashboard';
  const authError = params.get('error');
  const [pending, setPending] = useState<'github' | 'google' | null>(null);

  function go(provider: 'github' | 'google') {
    setPending(provider);
    if (typeof pendo !== 'undefined') {
      pendo.track('user_signed_in', {
        provider,
        callbackUrl,
      });
    }
    signIn(provider, { callbackUrl });
  }

  return (
    <div className="paper-card p-8">
      <span className="stamp-badge positive">Reviewer access</span>
      <h1 className="font-display text-[32px] font-semibold text-ink mt-4">Sign in to Redline</h1>
      <p className="text-ink-muted mt-2">
        Log in to create critique sessions, organize them into projects, and access your
        private reports. Only you can see the reports for your work.
      </p>

      {authError && (
        <div className="redline-warning mt-6" style={{ color: 'var(--rust)' }}>
          Sign-in failed. Please try again.
        </div>
      )}

      <div className="mt-8 space-y-3">
        <button
          onClick={() => go('github')}
          disabled={pending !== null}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-sm bg-ink text-white font-medium hover:bg-black transition-colors disabled:opacity-50"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.42.36.8 1.08.8 2.18v3.23c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
          </svg>
          {pending === 'github' ? 'Redirecting…' : 'Continue with GitHub'}
        </button>

        <button
          onClick={() => go('google')}
          disabled={pending !== null}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-sm bg-paper border-[1.5px] border-border text-ink font-medium hover:border-rust transition-colors disabled:opacity-50"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.99.66-2.26 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
            <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
            <path fill="#EA4335" d="M12 4.75c1.62 0 3.06.56 4.21 1.65l3.15-3.15A11 11 0 0 0 2.18 7.05L5.84 9.9C6.71 7.3 9.14 4.75 12 4.75Z" />
          </svg>
          {pending === 'google' ? 'Redirecting…' : 'Continue with Google'}
        </button>
      </div>

      <p className="text-xs text-ink-faint mt-6 text-center">
        Reviewers you invite don&apos;t need an account — they just open your link and submit.
        Sign-in is only for designers who own the work.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main data-novus-page="login" className="min-h-screen bg-cream flex flex-col">
      <Header />
      <div className="flex-1 max-w-md mx-auto w-full px-6 py-16">
        <Suspense fallback={<div className="shimmer h-80 w-full" />}>
          <LoginCard />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
