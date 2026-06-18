import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { auth } from '@/lib/auth';
import { createSession, getProject } from '@/lib/store';
import { Session } from '@/lib/types';

export async function POST(req: NextRequest) {
  const authed = await auth();
  if (!authed?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();

    // A session must belong to a project the requester owns.
    const project = await getProject(body.projectId);
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 400 });
    }
    if (project.ownerId !== authed.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const id = nanoid(10);
    const session: Session = {
      id,
      createdAt: new Date().toISOString(),
      status: 'open',
      ownerId: authed.user.id,
      projectId: project.id,
      designerName: body.designerName || authed.user.name || 'Designer',
      designTitle: body.designTitle,
      assets: Array.isArray(body.assets) ? body.assets : [],
      goal: body.goal,
      targetUser: body.targetUser,
      fidelity: body.fidelity,
      designType: body.designType,
      feedbackFocus: body.feedbackFocus,
      doNotCritique: body.doNotCritique || '',
      reviewers: body.reviewers || [],
      feedback: [],
    };
    await createSession(session);
    return NextResponse.json({
      id,
      reviewerUrl: `/session/${id}`,
      summaryUrl: `/session/${id}/summary`,
    });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
  }
}
