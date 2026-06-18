'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { InfoTip } from '@/components/ui/InfoTip';
import { AssetViewer } from '@/components/AssetViewer';
import { Session, VaguenessIssue } from '@/lib/types';

const ROLES = ['Product Manager', 'Developer', 'Stakeholder', 'Designer', 'Executive', 'Other'];

const FIELD_LABELS: Record<string, string> = {
  firstImpression: 'First impression',
  workingWell: "What's working",
  potentialConfusion: 'Potential confusion',
  userFeelingSection: 'User feeling',
  suggestionIfDesigner: 'Your suggestion',
};

export default function ReviewerPage() {
  const params = useParams();
  const id = params.id as string;

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // identity
  const [identified, setIdentified] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState(ROLES[0]);

  // answers
  const [firstImpression, setFirstImpression] = useState('');
  const [workingWell, setWorkingWell] = useState('');
  const [potentialConfusion, setPotentialConfusion] = useState('');
  const [userFeelingSection, setUserFeelingSection] = useState('');
  const [suggestionIfDesigner, setSuggestionIfDesigner] = useState('');
  const [priorityRating, setPriorityRating] = useState<1 | 2 | 3 | 0>(0);

  const [issues, setIssues] = useState<VaguenessIssue[]>([]);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  // The vagueness check nudges ONCE. After that, the next submit always goes
  // through — we never trap the reviewer in a loop of "be more specific".
  const [checkedOnce, setCheckedOnce] = useState(false);

  useEffect(() => {
    fetch(`/api/sessions/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error('not found');
        return r.json();
      })
      .then((data: Session) => setSession(data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const issueFor = (field: string) => issues.find((i) => i.field === field)?.message;

  async function handleSubmit(opts: { recheck?: boolean } = {}) {
    setError('');
    if (priorityRating === 0) {
      setError('Please rate how significant the issues are.');
      return;
    }
    const fields = { firstImpression, workingWell, potentialConfusion, userFeelingSection, suggestionIfDesigner };

    // Run the AI check only on the very first attempt, or if the reviewer
    // explicitly asks to re-check after editing. Otherwise submit straight away.
    const shouldCheck = !checkedOnce || opts.recheck;
    if (shouldCheck) {
      setChecking(true);
      try {
        const res = await fetch('/api/validate-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields }),
        });
        const result = await res.json();
        setChecking(false);
        if (!result.valid && result.issues?.length) {
          if (typeof pendo !== 'undefined') {
            pendo.track('feedback_vagueness_detected', {
              sessionId: id,
              issueCount: result.issues.length,
              flaggedFields: result.issues.map((i: VaguenessIssue) => i.field).join(','),
            });
          }
          setIssues(result.issues);
          setCheckedOnce(true); // from now on, the primary button just submits
          const firstField = result.issues[0].field;
          document.getElementById(`q-${firstField}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        setIssues([]); // passed — clear any prior suggestions
      } catch {
        setChecking(false);
        // AI unavailable — never block the reviewer, just submit
      }
    }

    const wasFlagged = issues.length > 0;
    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: id,
          reviewerName: name,
          reviewerRole: role,
          ...fields,
          priorityRating,
          vaguenessFlagged: wasFlagged,
          vaguenessWarning: wasFlagged ? issues.map((i) => i.message).join(' ') : undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed');
      }
      if (typeof pendo !== 'undefined') {
        pendo.track('feedback_submitted', {
          sessionId: id,
          reviewerRole: role,
          priorityRating,
          vaguenessFlagged: wasFlagged,
          checkedOnce,
        });
      }
      setSubmitted(true);
    } catch (e: any) {
      setError(e.message === 'Session is closed' ? 'This session is closed — no more submissions.' : 'Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // ===== Loading =====
  if (loading) {
    return (
      <main data-novus-page="reviewer-session" className="min-h-screen bg-cream">
        <Header />
        <div className="max-w-[680px] mx-auto px-6 py-10 space-y-4">
          <div className="shimmer h-8 w-2/3" />
          <div className="shimmer h-40 w-full" />
          <div className="shimmer h-64 w-full" />
        </div>
      </main>
    );
  }

  // ===== Not found =====
  if (notFound || !session) {
    return (
      <main data-novus-page="reviewer-session" className="min-h-screen bg-cream">
        <Header />
        <div className="max-w-[680px] mx-auto px-6 py-20">
          <div className="paper-card p-8 text-center border-l-4 border-l-rust">
            <h1 className="font-display text-2xl text-ink">Session not found</h1>
            <p className="text-ink-muted mt-2">This critique link is invalid or has expired.</p>
          </div>
        </div>
      </main>
    );
  }

  // ===== Closed =====
  if (session.status !== 'open') {
    return (
      <main data-novus-page="reviewer-session" className="min-h-screen bg-cream">
        <Header />
        <div className="max-w-[680px] mx-auto px-6 py-20">
          <div className="paper-card p-8 text-center">
            <span className="stamp-badge moderate">Closed</span>
            <h1 className="font-display text-2xl text-ink mt-4">This session is closed</h1>
            <p className="text-ink-muted mt-2">The designer has closed this critique and is no longer accepting feedback.</p>
          </div>
        </div>
      </main>
    );
  }

  // ===== Already submitted =====
  if (submitted) {
    return (
      <main data-novus-page="reviewer-session" className="min-h-screen bg-cream">
        <Header />
        <div className="max-w-[680px] mx-auto px-6 py-20">
          <div className="paper-card p-8 text-center border-l-4 border-l-forest">
            <span className="stamp-badge positive">✓ Submitted</span>
            <h1 className="font-display text-[28px] text-ink mt-4">Critique submitted.</h1>
            <p className="text-ink-muted mt-2">Thanks for taking the time to give specific, useful feedback.</p>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main data-novus-page="reviewer-session" className="min-h-screen bg-cream">
      <Header />
      <div className="max-w-[680px] mx-auto px-6 py-8">
        {/* Session info */}
        <div className="paper-card p-6">
          <h1 className="font-display text-[28px] font-semibold text-ink">{session.designTitle}</h1>
          <div className="flex flex-wrap gap-2 mt-3">
            <Badge variant="gold">{session.fidelity}</Badge>
            <Badge variant="info">{session.designType}</Badge>
            <Badge variant="success">Open for feedback</Badge>
          </div>
          <p className="text-sm text-ink-faint mt-3">Brief set by {session.designerName}</p>
        </div>

        {/* Briefing */}
        <div className="paper-card p-6 mt-6 space-y-4">
          <div>
            <p className="label-text">Goal</p>
            <p className="text-ink mt-1">{session.goal}</p>
          </div>
          <div className="border-t border-border pt-4">
            <p className="label-text">Target User</p>
            <p className="text-ink mt-1">{session.targetUser}</p>
          </div>
          <div className="border-t border-border pt-4">
            <p className="label-text">Focus On</p>
            <p className="text-ink mt-1">{session.feedbackFocus}</p>
          </div>
          {session.doNotCritique && (
            <div className="border-t border-border pt-4">
              <p className="label-text">Please Ignore</p>
              <p className="text-ink mt-1">{session.doNotCritique}</p>
            </div>
          )}
        </div>

        {/* Designs */}
        {session.assets?.length > 0 && (
          <div className="mt-6">
            <AssetViewer assets={session.assets} />
          </div>
        )}

        {/* Identity gate */}
        {!identified ? (
          <div className="paper-card p-6 mt-6">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl text-ink">Who are you?</h2>
              <InfoTip text="Tells the designer who reviewed — but feedback stays anonymous until they choose to reveal names. Pick the role that best matches the perspective you're reviewing from." />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <Input
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <Button onClick={() => name.trim() && setIdentified(true)} disabled={!name.trim()}>
                Start reviewing →
              </Button>
            </div>
          </div>
        ) : (
          <form
            data-novus-form="reviewer-feedback-form"
            onSubmit={(e) => e.preventDefault()}
            className="mt-8"
          >
            <h2 className="font-display text-[28px] font-semibold text-ink">Your Critique</h2>
            <p className="text-sm text-ink-muted mt-1">
              Your feedback is anonymous until the designer chooses to reveal names. Take your time and be specific.
            </p>

            <div className="space-y-5 mt-6">
              {/* Q1 */}
              <div id="q-firstImpression" className="paper-card p-5">
                <Textarea
                  label="What did you notice first when you looked at this design?"
                  info="Name what your eye landed on first — a button, a heading, an image. Don't judge it yet, just name it. This reveals the design's real visual hierarchy."
                  hint="(Observation only — not whether you liked it, just what your eye went to first)"
                  rows={3}
                  value={firstImpression}
                  onChange={(e) => setFirstImpression(e.target.value)}
                />
                {issueFor('firstImpression') && <div className="redline-warning">{issueFor('firstImpression')}</div>}
              </div>

              {/* Q2 */}
              <div id="q-workingWell" className="paper-card p-5">
                <Textarea
                  label="What is working well, and why does it work?"
                  info="Name a specific element and explain why it helps the goal. 'The progress bar reduces checkout anxiety' is useful; 'looks clean' is not."
                  hint="(Be specific — name the element and explain why it serves the goal)"
                  rows={4}
                  value={workingWell}
                  onChange={(e) => setWorkingWell(e.target.value)}
                />
                {issueFor('workingWell') && <div className="redline-warning">{issueFor('workingWell')}</div>}
              </div>

              {/* Q3 */}
              <div id="q-potentialConfusion" className="paper-card p-5">
                <Textarea
                  label="Is there anything that might confuse a user? Where might they get stuck?"
                  info="Picture a real user who's less familiar than you. Point to the exact spot they'd hesitate and say why — e.g. 'the Continue button sits below the fold on mobile'."
                  hint="(Think of a real user, not yourself — someone less familiar with the product)"
                  rows={4}
                  value={potentialConfusion}
                  onChange={(e) => setPotentialConfusion(e.target.value)}
                />
                {issueFor('potentialConfusion') && <div className="redline-warning">{issueFor('potentialConfusion')}</div>}
              </div>

              {/* Q4 */}
              <div id="q-userFeelingSection" className="paper-card p-5">
                <Textarea
                  label="Pick one section or moment in the design. How might a user feel when they arrive there?"
                  info="Choose one screen or moment and describe the emotion it creates — confident, lost, rushed, reassured? This connects the visuals to the actual experience."
                  rows={3}
                  value={userFeelingSection}
                  onChange={(e) => setUserFeelingSection(e.target.value)}
                />
                {issueFor('userFeelingSection') && <div className="redline-warning">{issueFor('userFeelingSection')}</div>}
              </div>

              {/* Q5 */}
              <div id="q-suggestionIfDesigner" className="paper-card p-5">
                <Textarea
                  label="If you were the designer, what is one thing you would try? Why?"
                  info="Frame it as an experiment: 'I'd try X because Y'. This gives the designer a concrete next step instead of just naming a problem."
                  hint={'(Frame it as an experiment: "I would try X because Y")'}
                  rows={4}
                  value={suggestionIfDesigner}
                  onChange={(e) => setSuggestionIfDesigner(e.target.value)}
                />
                {issueFor('suggestionIfDesigner') && <div className="redline-warning">{issueFor('suggestionIfDesigner')}</div>}
              </div>

              {/* Priority */}
              <div className="paper-card p-5">
                <div className="flex items-center gap-1.5 mb-3">
                  <p className="label-text">Overall, how significant are the issues you noticed?</p>
                  <InfoTip text="Your overall read on how serious the problems are. This helps the designer triage what to fix first across all reviewers." />
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  {[
                    { v: 1, t: 'Minor', d: 'polish only' },
                    { v: 2, t: 'Moderate', d: 'worth revisiting' },
                    { v: 3, t: 'Significant', d: 'core flow needs attention' },
                  ].map((p) => (
                    <button
                      key={p.v}
                      type="button"
                      onClick={() => setPriorityRating(p.v as 1 | 2 | 3)}
                      className={`text-left p-4 rounded-sm border-[1.5px] transition-colors ${
                        priorityRating === p.v ? 'bg-rust-pale border-rust' : 'bg-paper border-border hover:border-rust'
                      }`}
                    >
                      <p className="font-semibold text-ink">{p.t}</p>
                      <p className="text-xs text-ink-muted mt-0.5">{p.d}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {issues.length > 0 && (
              <div className="redline-warning mt-6">
                A few <strong>optional suggestions</strong> to sharpen your feedback (highlighted above).
                Edit them if you like — or just hit Submit and it&apos;ll go through. You won&apos;t be asked again.
              </div>
            )}

            {error && (
              <div className="redline-warning mt-4">{error}</div>
            )}

            <div className="mt-6 flex flex-col gap-3">
              <Button
                onClick={() => handleSubmit()}
                loading={checking || submitting}
                size="lg"
                className="w-full"
                data-novus="submit-review"
              >
                {checking ? 'Checking your feedback…' : 'Submit critique →'}
              </Button>
              {checkedOnce && issues.length > 0 && (
                <Button
                  variant="ghost"
                  onClick={() => handleSubmit({ recheck: true })}
                  loading={checking}
                  data-novus="recheck-feedback"
                >
                  I edited my answers — re-check them
                </Button>
              )}
            </div>
          </form>
        )}
      </div>

      <Footer />
    </main>
  );
}
