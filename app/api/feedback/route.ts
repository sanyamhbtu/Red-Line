import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { getSessionStatus, addFeedback } from '@/lib/store';
import { FeedbackEntry } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Check existence/status without loading the whole session — keeps this
    // path light even when many reviewers submit at the same time.
    const status = await getSessionStatus(body.sessionId);
    if (status === null) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    if (status !== 'open') return NextResponse.json({ error: 'Session is closed' }, { status: 400 });

    const entry: FeedbackEntry = {
      id: nanoid(8),
      reviewerId: body.reviewerId || nanoid(8),
      reviewerName: body.reviewerName,
      reviewerRole: body.reviewerRole,
      submittedAt: new Date().toISOString(),
      firstImpression: body.firstImpression,
      workingWell: body.workingWell,
      potentialConfusion: body.potentialConfusion,
      userFeelingSection: body.userFeelingSection,
      suggestionIfDesigner: body.suggestionIfDesigner,
      priorityRating: body.priorityRating,
      vaguenessFlagged: body.vaguenessFlagged || false,
      vaguenessWarning: body.vaguenessWarning,
    };

    // Atomic insert — concurrent reviewers never overwrite each other.
    await addFeedback(body.sessionId, entry);
    return NextResponse.json({ success: true, entryId: entry.id });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to save feedback' }, { status: 500 });
  }
}
