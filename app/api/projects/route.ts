import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { auth } from '@/lib/auth';
import { createProject, getProjectsByOwner } from '@/lib/store';
import { Project } from '@/lib/types';

const PROJECT_COLORS = ['#B85C38', '#2D4A3E', '#C4943A', '#8B5E1A', '#4A4440'];

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const projects = await getProjectsByOwner(session.user.id);
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = (body.name || '').trim();
    if (!name) {
      return NextResponse.json({ error: 'Project name is required' }, { status: 400 });
    }
    // Deterministic-but-varied color based on how many projects already exist.
    const existing = await getProjectsByOwner(session.user.id);
    const project: Project = {
      id: nanoid(10),
      ownerId: session.user.id,
      name,
      description: (body.description || '').trim() || undefined,
      color: PROJECT_COLORS[existing.length % PROJECT_COLORS.length],
      createdAt: new Date().toISOString(),
    };
    await createProject(project);
    return NextResponse.json(project, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}
