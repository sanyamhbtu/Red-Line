import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getSession, updateSession } from '@/lib/store';
import { Session } from '@/lib/types';

/**
 * GET returns the full session to its owner. To everyone else (invited
 * reviewers, who aren't logged in) it returns a sanitized version with the
 * other reviewers' feedback and the AI summary stripped out — the reviewer
 * form only needs the design + brief, and reports stay private to the owner.
 */
export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getSession(params.id);
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

    const auth_ = await auth();
    const isOwner = auth_?.user?.id && auth_.user.id === session.ownerId;
    if (isOwner) return NextResponse.json(session);

    const publicView: Session = {
      ...session,
      feedback: [],
      summary: undefined,
    };
    return NextResponse.json(publicView);
  } catch (e) {
    return NextResponse.json({ error: 'Failed to load session' }, { status: 500 });
  }
}

/** Owner-only — only the designer who created the session may change it. */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth_ = await auth();
  if (!auth_?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const existing = await getSession(params.id);
  if (!existing) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  if (existing.ownerId !== auth_.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const updated = await updateSession(params.id, body);
  return NextResponse.json(updated);
}
