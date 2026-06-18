import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getSession, setSummary } from '@/lib/store';
import { generateVisionCritique } from '@/lib/grok';

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const authed = await auth();
    if (!authed?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const session = await getSession(params.id);
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    if (session.ownerId !== authed.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const hasImage = session.assets?.some((a) => a.kind === 'image' && a.dataUrl);
    if (!hasImage) {
      return NextResponse.json(
        { error: 'AI critique needs at least one uploaded image. PDFs and Figma links can’t be analyzed directly.' },
        { status: 400 }
      );
    }

    const summary = await generateVisionCritique(
      {
        designTitle: session.designTitle,
        goal: session.goal,
        targetUser: session.targetUser,
        fidelity: session.fidelity,
        designType: session.designType,
        feedbackFocus: session.feedbackFocus,
        doNotCritique: session.doNotCritique,
      },
      session.assets
    );

    await setSummary(params.id, summary);
    return NextResponse.json({ success: true, summary });
  } catch (e) {
    console.error('AI critique error:', e);
    return NextResponse.json({ error: 'Failed to generate AI critique' }, { status: 500 });
  }
}
