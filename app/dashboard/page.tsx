import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getProjectsByOwner, getSessionsByProject } from '@/lib/store';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Session } from '@/lib/types';
import { NewProjectButton } from './NewProjectButton';

export const dynamic = 'force-dynamic';

const STATUS_BADGE: Record<string, { variant: 'success' | 'warning' | 'info'; label: string }> = {
  open: { variant: 'warning', label: 'Open' },
  closed: { variant: 'info', label: 'Closed' },
  summarized: { variant: 'success', label: 'Report ready' },
};

function ReportRow({ s }: { s: Session }) {
  const badge = STATUS_BADGE[s.status] ?? STATUS_BADGE.open;
  const isSummarized = s.status === 'summarized' && s.summary;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-border/60 last:border-b-0">
      <div className="min-w-0">
        <p className="font-medium text-ink truncate">{s.designTitle}</p>
        <p className="font-mono-ui text-[12px] text-ink-faint mt-0.5">
          {new Date(s.createdAt).toLocaleDateString()} · {s.feedback.length} review
          {s.feedback.length === 1 ? '' : 's'} · {s.designType}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Badge variant={badge.variant}>{badge.label}</Badge>
        {isSummarized ? (
          <Link href={`/session/${s.id}/report`}>
            <Button size="sm">View report →</Button>
          </Link>
        ) : (
          <Link href={`/session/${s.id}/summary`}>
            <Button size="sm" variant="secondary">Open →</Button>
          </Link>
        )}
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/dashboard');
  }

  const projects = await getProjectsByOwner(session.user.id);
  const projectsWithSessions = await Promise.all(
    projects.map(async (p) => ({ project: p, sessions: await getSessionsByProject(p.id) }))
  );

  const totalReports = projectsWithSessions.reduce(
    (n, { sessions }) => n + sessions.filter((s) => s.status === 'summarized').length,
    0
  );

  const firstName = (session.user.name || '').split(' ')[0];

  return (
    <main data-novus-page="dashboard" className="min-h-screen bg-cream flex flex-col">
      <Header />
      <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label-text">Reviewer dashboard</p>
            <h1 className="font-display text-[36px] font-semibold text-ink mt-1">
              {firstName ? `Welcome back, ${firstName}` : 'Your projects'}
            </h1>
            <p className="text-ink-muted mt-1">
              {projects.length} project{projects.length === 1 ? '' : 's'} · {totalReports} report
              {totalReports === 1 ? '' : 's'} ready
            </p>
          </div>
          <NewProjectButton />
        </div>

        {/* Empty state */}
        {projects.length === 0 ? (
          <div className="paper-card p-10 text-center mt-10">
            <h2 className="font-display text-2xl text-ink">No projects yet</h2>
            <p className="text-ink-muted mt-2 max-w-md mx-auto">
              Create a project to group your critique sessions. Each project becomes a folder —
              all of its reports live neatly inside.
            </p>
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            {projectsWithSessions.map(({ project, sessions }) => (
              <section
                key={project.id}
                className="paper-card lift overflow-hidden"
                style={{ borderLeft: `4px solid ${project.color || 'var(--rust)'}` }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 p-6 pb-4">
                  <div className="flex items-start gap-3">
                    {/* folder glyph */}
                    <div
                      className="w-9 h-9 rounded-sm flex items-center justify-center shrink-0 text-white text-lg"
                      style={{ background: project.color || 'var(--rust)' }}
                      aria-hidden
                    >
                      🗂
                    </div>
                    <div>
                      <h2 className="font-display text-xl text-ink">{project.name}</h2>
                      {project.description && (
                        <p className="text-sm text-ink-muted mt-0.5">{project.description}</p>
                      )}
                      <p className="font-mono-ui text-[12px] text-ink-faint mt-1">
                        {sessions.length} session{sessions.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <Link href={`/new?project=${project.id}`}>
                    <Button size="sm" variant="secondary" data-novus="new-critique-in-project">
                      + New critique
                    </Button>
                  </Link>
                </div>

                <div className="px-6 pb-5">
                  {sessions.length === 0 ? (
                    <p className="text-sm text-ink-faint py-3 border-t border-border/60">
                      No critiques in this project yet.
                    </p>
                  ) : (
                    <div className="border-t border-border/60">
                      {sessions.map((s) => (
                        <ReportRow key={s.id} s={s} />
                      ))}
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
