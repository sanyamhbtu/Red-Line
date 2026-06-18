'use client';

import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import { Button } from '../ui/Button';

interface HeaderProps {
  showCTA?: boolean;
}

export function Header({ showCTA = false }: HeaderProps) {
  const { data: session, status } = useSession();
  const user = session?.user;

  return (
    <header className="border-b border-border bg-paper">
      <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="font-display text-xl font-semibold text-ink hover:text-rust transition-colors">
          Redline
        </Link>

        <div className="flex items-center gap-4">
          {showCTA && (
            <Link href="/new">
              <Button size="sm" data-novus="start-critique-cta">Start a critique →</Button>
            </Link>
          )}

          {status === 'loading' ? (
            <div className="shimmer h-8 w-20 rounded-sm" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard"
                className="text-sm text-ink-muted hover:text-rust transition-colors hidden sm:inline"
              >
                Dashboard
              </Link>
              <div className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || 'You'}
                    className="w-8 h-8 rounded-full border border-border"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-rust text-white flex items-center justify-center text-sm font-medium">
                    {(user.name || user.email || '?').charAt(0).toUpperCase()}
                  </div>
                )}
                <button
                  onClick={() => {
                    if (typeof pendo !== 'undefined') pendo.clearSession();
                    signOut({ callbackUrl: '/' });
                  }}
                  className="text-sm text-ink-faint hover:text-rust transition-colors"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => signIn(undefined, { callbackUrl: '/dashboard' })}
              className="text-sm text-ink-muted hover:text-rust transition-colors"
            >
              Log in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
