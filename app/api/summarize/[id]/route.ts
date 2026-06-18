import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getSession, setSummary } from '@/lib/store';
import { generateSummary } from '@/lib/grok';

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const authed = await auth();
    if (!authed?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const session = await getSession(params.id);
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    if (session.ownerId !== authed.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (session.feedback.length === 0) return NextResponse.json({ error: 'No feedback to summarize' }, { status: 400 });

    const summary = await generateSummary(
      {
        designTitle: session.designTitle,
        goal: session.goal,
        targetUser: session.targetUser,
        fidelity: session.fidelity,
        feedbackFocus: session.feedbackFocus,
        doNotCritique: session.doNotCritique,
      },
      session.feedback
    );

    await setSummary(params.id, summary);
    return NextResponse.json({ success: true, summary });
  } catch (e) {
    console.error('Summarize error:', e);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
