'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Session } from '@/lib/types';

const LOADING_MESSAGES = [
  'Reading all responses…',
  'Finding the patterns…',
  'Writing your report…',
  'Almost there…',
];

const PRIORITY_BADGE: Record<string, 'error' | 'warning' | 'success'> = {
  high: 'error',
  medium: 'warning',
  low: 'success',
};

export default function SummaryPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { data: authSession, status: authStatus } = useSession();

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(0);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Mirror of the latest status so the poll can decide whether to keep fetching
  // without reading it from inside a setState updater (a React anti-pattern).
  const statusRef = useRef<string | null>(null);

  async function load() {
    try {
      const res = await fetch(`/api/sessions/${id}`);
      if (!res.ok) throw new Error('nf');
      const data: Session = await res.json();
      setSession(data);
      statusRef.current = data.status;
      if (data.status !== 'open' && pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  // Require login — this dashboard is owner-only.
  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.replace(`/login?callbackUrl=/session/${id}/summary`);
    }
  }, [authStatus, id, router]);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    load();
    pollRef.current = setInterval(() => {
      // Only keep polling while the session is still open for feedback.
      if (statusRef.current === 'open' || statusRef.current === null) load();
    }, 5000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, authStatus]);

  useEffect(() => {
    if (!summarizing) return;
    const t = setInterval(() => setLoadingMsg((m) => (m + 1) % LOADING_MESSAGES.length), 3000);
    return () => clearInterval(t);
  }, [summarizing]);

  async function summarize() {
    setError('');
    setSummarizing(true);
    setLoadingMsg(0);
    try {
      const res = await fetch(`/api/summarize/${id}`, { method: 'POST' });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed');
      }
      if (typeof pendo !== 'undefined') {
        pendo.track('summary_report_generated', {
          sessionId: id,
          feedbackCount: session?.feedback?.length ?? 0,
          designType: session?.designType ?? '',
          fidelity: session?.fidelity ?? '',
          reviewerCount: session?.reviewers?.length ?? 0,
        });
      }
      await load();
    } catch (e: any) {
      setError(e.message === 'No feedback to summarize' ? 'No feedback yet — wait for reviewers to submit.' : 'Failed to generate the report. Please try again.');
    } finally {
      setSummarizing(false);
    }
  }

  async function aiCritique() {
    setError('');
    setSummarizing(true);
    setLoadingMsg(0);
    try {
      const res = await fetch(`/api/ai-critique/${id}`, { method: 'POST' });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed');
      }
      if (typeof pendo !== 'undefined') {
        pendo.track('ai_critique_generated', {
          sessionId: id,
          imageCount: session?.assets?.filter((a) => a.kind === 'image').length ?? 0,
          designType: session?.designType ?? '',
          fidelity: session?.fidelity ?? '',
          totalAssetCount: session?.assets?.length ?? 0,
        });
      }
      await load();
    } catch (e: any) {
      setError(e.message?.includes('image') ? e.message : 'Failed to generate the AI critique. Please try again.');
    } finally {
      setSummarizing(false);
    }
  }

  function copyLink() {
    navigator.clipboard.writeText(`${window.location.origin}/session/${id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <main data-novus-page="session-summary" className="min-h-screen bg-cream">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-10 space-y-4">
          <div className="shimmer h-10 w-1/2" />
          <div className="shimmer h-48 w-full" />
        </div>
      </main>
    );
  }

  if (notFound || !session) {
    return (
      <main data-novus-page="session-summary" className="min-h-screen bg-cream">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-20">
          <div className="paper-card p-8 text-center border-l-4 border-l-rust">
            <h1 className="font-display text-2xl text-ink">Session not found</h1>
          </div>
        </div>
      </main>
    );
  }

  // Owner-only: a logged-in user who isn't the owner can't see this dashboard.
  if (authSession?.user?.id && session.ownerId && authSession.user.id !== session.ownerId) {
    return (
      <main data-novus-page="session-summary" className="min-h-screen bg-cream">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-20">
          <div className="paper-card p-8 text-center border-l-4 border-l-rust">
            <h1 className="font-display text-2xl text-ink">This dashboard is private</h1>
            <p className="text-ink-muted mt-2">
              Only the designer who created this critique can manage it and see its report.
            </p>
            <div className="mt-6">
              <Link href="/dashboard">
                <Button variant="secondary">Go to your dashboard →</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const submittedCount = session.feedback.length;
  const isSummarized = session.status === 'summarized' && session.summary;
  const hasImage = session.assets?.some((a) => a.kind === 'image' && a.dataUrl);

  return (
    <main data-novus-page="session-summary" className="min-h-screen bg-cream">
      <Header />
      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="font-display text-[36px] font-semibold text-ink">{session.designTitle}</h1>
        <div className="flex flex-wrap gap-2 mt-3">
          <Badge variant="gold">{session.fidelity}</Badge>
          <Badge variant="info">{session.designType}</Badge>
          <Badge variant="default">{new Date(session.createdAt).toLocaleDateString()}</Badge>
          <Badge variant="success">{submittedCount} submitted</Badge>
        </div>

        {error && <div className="redline-warning mt-6">{error}</div>}

        {/* ===== OPEN STATE ===== */}
        {!isSummarized && (
          <div className="mt-8 space-y-8">
            {/* Reviewer status */}
            <div className="paper-card p-6">
              <h2 className="font-display text-xl text-ink mb-4">Reviewer status</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="label-text text-left border-b border-border">
                      <th className="pb-2 font-medium">Name</th>
                      <th className="pb-2 font-medium">Role</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {session.reviewers.length === 0 && (
                      <tr><td colSpan={3} className="py-4 text-ink-faint">No reviewers added.</td></tr>
                    )}
                    {session.reviewers.map((r) => (
                      <tr key={r.id} className="border-b border-border/60">
                        <td className="py-3 text-ink">{r.name}</td>
                        <td className="py-3 text-ink-muted">{r.role}</td>
                        <td className="py-3">
                          {r.hasSubmitted ? (
                            <Badge variant="success">Submitted</Badge>
                          ) : (
                            <span className="label-text">Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Share link */}
            <div className="paper-card p-6">
              <p className="label-text mb-2">Reviewer link</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  readOnly
                  value={typeof window !== 'undefined' ? `${window.location.origin}/session/${id}` : ''}
                  className="flex-1 bg-cream border-[1.5px] border-border rounded-sm px-3.5 py-2.5 font-mono-ui text-[13px] text-ink"
                />
                <Button onClick={copyLink} data-novus="copy-reviewer-link">
                  {copied ? 'Copied ✓' : 'Copy'}
                </Button>
              </div>
            </div>

            {/* AI vision critique + Close & summarize */}
            <div className="paper-card p-6">
              {summarizing ? (
                <div className="text-center py-6">
                  <div className="inline-block w-6 h-6 border-2 border-rust border-t-transparent rounded-full animate-spin" />
                  <p className="font-display text-lg text-ink mt-4">{LOADING_MESSAGES[loadingMsg]}</p>
                </div>
              ) : (
                <>
                  {/* AI critique — analyzes the uploaded image directly */}
                  <div className="border border-rust-light bg-rust-pale rounded-sm p-4 mb-5">
                    <p className="font-display text-lg text-ink">⚡ Get an AI critique now</p>
                    <p className="text-sm text-ink-muted mt-1">
                      Skip the wait — let AI look at your design and generate a full report directly. No reviewers needed.
                    </p>
                    <Button
                      onClick={aiCritique}
                      size="lg"
                      className="w-full mt-3"
                      disabled={!hasImage}
                      data-novus="ai-vision-critique"
                    >
                      Generate AI critique →
                    </Button>
                    <p className="text-xs text-ink-faint mt-2 text-center">
                      {hasImage
                        ? 'Analyzes your uploaded image(s). This also closes the session.'
                        : 'Needs at least one uploaded image — PDFs and Figma links can’t be analyzed directly.'}
                    </p>
                  </div>

                  <div className="ruled-divider !my-2">or use human reviewers</div>

                  <Button
                    onClick={summarize}
                    variant="secondary"
                    size="lg"
                    className="w-full mt-4"
                    disabled={submittedCount === 0}
                    data-novus="close-and-summarize"
                  >
                    Close session &amp; summarize {submittedCount} review{submittedCount === 1 ? '' : 's'} →
                  </Button>
                  <p className="text-xs text-ink-faint mt-3 text-center">
                    Once you close the session, reviewers can no longer submit.
                  </p>
                </>
              )}
            </div>
          </div>
        )}

        {/* ===== SUMMARIZED STATE ===== */}
        {isSummarized && session.summary && (
          <div className="mt-8 space-y-10">
            {/* Overall reading */}
            <div className="paper-card p-6 border-l-4 border-l-forest" style={{ background: 'var(--gold-pale)' }}>
              <p className="label-text mb-2">AI Overall Reading</p>
              <p className="font-display italic text-[20px] leading-relaxed text-ink">
                {session.summary.aiOverallReading}
              </p>
            </div>

            {/* Agree */}
            {session.summary.agreePoints.length > 0 && (
              <div>
                <h2 className="font-display text-2xl text-forest mb-4">Agreed on</h2>
                <ul className="space-y-2">
                  {session.summary.agreePoints.map((p, i) => (
                    <li key={i} className="flex gap-3 text-ink">
                      <span className="text-forest font-bold">✓</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Debate */}
            {session.summary.debatePoints.length > 0 && (
              <div>
                <h2 className="font-display text-2xl text-rust mb-4">Points of debate</h2>
                <ul className="space-y-2">
                  {session.summary.debatePoints.map((p, i) => (
                    <li key={i} className="flex gap-3 text-ink">
                      <span className="text-rust font-bold">⚡</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Themes */}
            <div>
              <h2 className="font-display text-2xl text-ink mb-4">Key themes</h2>
              <div className="grid md:grid-cols-2 gap-5">
                {session.summary.themes.map((t) => (
                  <div key={t.id} className="paper-card p-5">
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant="info">{t.category}</Badge>
                      <span className={`stamp-badge ${t.severity}`}>{t.severity}</span>
                    </div>
                    <h3 className="font-display text-lg text-ink">{t.title}</h3>
                    <p className="text-sm text-ink-muted mt-2 leading-relaxed">{t.summary}</p>
                    <p className="font-mono-ui text-[12px] text-ink-faint mt-3">
                      Based on {t.feedbackCount} reviewer observations
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Open questions */}
            {session.summary.openQuestions.length > 0 && (
              <div>
                <h2 className="font-display text-2xl text-ink mb-4">Open questions</h2>
                <ol className="space-y-3">
                  {session.summary.openQuestions.map((q, i) => (
                    <li key={i} className="flex gap-4">
                      <span className="font-display text-2xl font-bold text-rust leading-none">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="text-ink pt-1">{q}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Action items */}
            <div>
              <h2 className="font-display text-2xl text-ink mb-4">Action items</h2>
              <div className="space-y-3">
                {session.summary.actionItems.map((a) => (
                  <div key={a.id} className="paper-card p-5">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge variant={PRIORITY_BADGE[a.priority]}>{a.priority}</Badge>
                      <Badge variant="default">{a.suggestedOwner}</Badge>
                    </div>
                    <p className="font-semibold text-ink">{a.action}</p>
                    <p className="text-sm text-ink-muted mt-1">{a.rationale}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom buttons */}
            <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
              <Link href={`/session/${id}/report`}>
                <Button data-novus="view-full-report">View full printable report →</Button>
              </Link>
              <Button variant="secondary" onClick={copyLink} data-novus="copy-reviewer-link">
                {copied ? 'Copied ✓' : 'Copy session link'}
              </Button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
