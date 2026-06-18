'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { InfoTip } from '@/components/ui/InfoTip';
import { DesignAsset, DesignType, FidelityLevel, Project, Reviewer } from '@/lib/types';
import { isFigmaUrl, makeFigmaAsset } from '@/lib/assets';

const DESIGN_TYPES: { value: DesignType; label: string }[] = [
  { value: 'mobile-app', label: 'Mobile App' },
  { value: 'web-app', label: 'Web App' },
  { value: 'landing-page', label: 'Landing Page' },
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'component', label: 'Component' },
  { value: 'other', label: 'Other' },
];

const FIDELITY: { value: FidelityLevel; label: string }[] = [
  { value: 'rough-sketch', label: 'Rough Sketch' },
  { value: 'wireframe', label: 'Wireframe' },
  { value: 'mid-fi', label: 'Mid-Fi' },
  { value: 'high-fi', label: 'High-Fi' },
  { value: 'final', label: 'Final' },
];

const ROLES = ['Product Manager', 'Developer', 'Stakeholder', 'Designer', 'Executive', 'Other'];

function Toggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 text-sm rounded-sm border-[1.5px] transition-colors ${
        active
          ? 'bg-rust text-white border-rust'
          : 'bg-paper text-ink-muted border-border hover:border-rust'
      }`}
    >
      {children}
    </button>
  );
}

export default function NewSessionPage() {
  const router = useRouter();
  const { data: authSession, status: authStatus } = useSession();

  const [step, setStep] = useState(1);

  // Project the critique belongs to
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState('');
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [creatingProject, setCreatingProject] = useState(false);

  // Step 1
  const [designerName, setDesignerName] = useState('');
  const [designTitle, setDesignTitle] = useState('');
  const [designType, setDesignType] = useState<DesignType | ''>('');
  const [fidelity, setFidelity] = useState<FidelityLevel | ''>('');
  const [assets, setAssets] = useState<DesignAsset[]>([]);
  const [figmaInput, setFigmaInput] = useState('');

  // Step 2
  const [goal, setGoal] = useState('');
  const [targetUser, setTargetUser] = useState('');
  const [feedbackFocus, setFeedbackFocus] = useState('');
  const [doNotCritique, setDoNotCritique] = useState('');

  // Step 3
  const [reviewers, setReviewers] = useState<Reviewer[]>([]);
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState(ROLES[0]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [topError, setTopError] = useState('');
  const [created, setCreated] = useState<{ id: string; reviewerUrl: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Require login, then load the user's projects and preselect from ?project=.
  useEffect(() => {
    if (authStatus === 'unauthenticated') {
      router.replace('/login?callbackUrl=/new');
    }
  }, [authStatus, router]);

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    if (authSession?.user?.name) setDesignerName((n) => n || authSession.user.name!);
    fetch('/api/projects')
      .then((r) => (r.ok ? r.json() : []))
      .then((list: Project[]) => {
        setProjects(list);
        const fromUrl =
          typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('project')
            : null;
        const preset = list.find((p) => p.id === fromUrl)?.id || list[0]?.id || '';
        setProjectId(preset);
      })
      .finally(() => setProjectsLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authStatus]);

  async function createProjectInline() {
    if (!newProjectName.trim()) return;
    setCreatingProject(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjectName }),
      });
      if (!res.ok) throw new Error('failed');
      const project: Project = await res.json();
      if (typeof pendo !== 'undefined') {
        pendo.track('project_created', {
          projectId: project.id,
          hasDescription: false,
          source: 'session_setup',
        });
      }
      setProjects((list) => [project, ...list]);
      setProjectId(project.id);
      setNewProjectName('');
    } catch {
      setErrors((e) => ({ ...e, project: 'Could not create the project. Try again.' }));
    } finally {
      setCreatingProject(false);
    }
  }

  const ACCEPTED = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

  function handleFiles(files: FileList | File[]) {
    Array.from(files).forEach((file) => {
      if (!ACCEPTED.includes(file.type)) {
        setErrors((e) => ({ ...e, assets: `${file.name}: only PNG, JPG, WebP or PDF` }));
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        setErrors((e) => ({ ...e, assets: `${file.name} is over 4MB — please compress it or use a smaller export` }));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setAssets((list) => [
          ...list,
          {
            id: Math.random().toString(36).slice(2, 10),
            kind: file.type === 'application/pdf' ? 'pdf' : 'image',
            name: file.name,
            dataUrl: reader.result as string,
            mimeType: file.type,
          },
        ]);
        setErrors((e) => ({ ...e, assets: '' }));
      };
      reader.readAsDataURL(file);
    });
  }

  function addFigma() {
    if (!figmaInput.trim()) return;
    if (!isFigmaUrl(figmaInput)) {
      setErrors((e) => ({ ...e, assets: 'That doesn’t look like a figma.com link' }));
      return;
    }
    setAssets((list) => [...list, makeFigmaAsset(figmaInput)]);
    setFigmaInput('');
    setErrors((e) => ({ ...e, assets: '' }));
  }

  function removeAsset(id: string) {
    setAssets((list) => list.filter((a) => a.id !== id));
  }

  function validateStep(s: number): boolean {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!projectId) e.project = 'Pick or create a project for this critique';
      if (!designerName.trim()) e.designerName = 'Your name is required';
      if (!designTitle.trim()) e.designTitle = 'A session title is required';
      if (!designType) e.designType = 'Pick a design type';
      if (!fidelity) e.fidelity = 'Pick a fidelity level';
      if (assets.length === 0) e.assets = 'Add at least one design (image, PDF, or Figma link)';
    }
    if (s === 2) {
      if (!goal.trim()) e.goal = 'Describe what this design is trying to achieve';
      if (!targetUser.trim()) e.targetUser = 'Who is this for?';
      if (!feedbackFocus.trim()) e.feedbackFocus = 'Tell reviewers what to focus on';
    }
    if (s === 3) {
      if (reviewers.length === 0) e.reviewers = 'Add at least one reviewer';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (validateStep(step)) setStep((s) => s + 1);
  }

  function addReviewer() {
    if (!revName.trim()) return;
    setReviewers((r) => [
      ...r,
      {
        id: Math.random().toString(36).slice(2, 10),
        name: revName.trim(),
        role: revRole,
        addedAt: new Date().toISOString(),
        hasSubmitted: false,
      },
    ]);
    setRevName('');
    setErrors((e) => ({ ...e, reviewers: '' }));
  }

  async function submit() {
    if (!validateStep(3)) return;
    setSubmitting(true);
    setTopError('');
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          designerName,
          designTitle,
          assets,
          goal,
          targetUser,
          fidelity,
          designType,
          feedbackFocus,
          doNotCritique,
          reviewers,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      if (typeof pendo !== 'undefined') {
        pendo.track('session_created', {
          sessionId: data.id,
          projectId,
          designType,
          fidelity,
          assetCount: assets.length,
          imageCount: assets.filter((a) => a.kind === 'image').length,
          pdfCount: assets.filter((a) => a.kind === 'pdf').length,
          figmaCount: assets.filter((a) => a.kind === 'figma').length,
          reviewerCount: reviewers.length,
          hasDoNotCritique: Boolean(doNotCritique.trim()),
        });
      }
      setCreated({ id: data.id, reviewerUrl: data.reviewerUrl });
    } catch {
      setTopError('Something went wrong creating your session. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  function copyLink() {
    if (!created) return;
    const full = `${window.location.origin}${created.reviewerUrl}`;
    navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // ===== Success state =====
  if (created) {
    const fullUrl = typeof window !== 'undefined' ? `${window.location.origin}${created.reviewerUrl}` : created.reviewerUrl;
    return (
      <main data-novus-page="new-session" className="min-h-screen bg-cream flex flex-col">
        <Header />
        <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-16">
          <div className="paper-card p-8 border-l-4 border-l-forest">
            <span className="stamp-badge positive">Live</span>
            <h1 className="font-display text-[32px] font-semibold text-ink mt-4">Your session is live!</h1>
            <p className="text-ink-muted mt-2">Share this link with your reviewers. No account needed — they just open it and submit.</p>

            <p className="label-text mt-8 mb-2">Reviewer link</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                readOnly
                value={fullUrl}
                className="flex-1 bg-cream border-[1.5px] border-border rounded-sm px-3.5 py-2.5 font-mono-ui text-[13px] text-ink"
              />
              <Button onClick={copyLink} data-novus="copy-reviewer-link">
                {copied ? 'Copied ✓' : 'Copy link'}
              </Button>
            </div>

            <div className="mt-8 pt-6 border-t border-border">
              <Link href={`/session/${created.id}/summary`}>
                <Button variant="secondary">Go to your dashboard →</Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main data-novus-page="new-session" className="min-h-screen bg-cream flex flex-col">
      <Header />
      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-10">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-2 flex-1">
              <div
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  n <= step ? 'bg-rust' : 'bg-border'
                }`}
              />
            </div>
          ))}
        </div>
        <p className="label-text">
          Step {step} of 3 — {step === 1 ? 'The Design' : step === 2 ? 'The Brief' : 'Your Reviewers'}
        </p>

        <h1 className="font-display text-[36px] font-semibold text-ink mt-2">New Critique Session</h1>
        <p className="text-ink-muted mt-2 mb-8">
          Fill in the brief before your reviewers arrive. The more context you give, the better their feedback.
        </p>

        {topError && (
          <div className="redline-warning mb-6" style={{ color: 'var(--rust)' }}>
            {topError}
          </div>
        )}

        <form data-novus-form="new-session-form" onSubmit={(e) => e.preventDefault()}>
          {/* ===== STEP 1 ===== */}
          {step === 1 && (
            <div className="space-y-6">
              {/* Project picker — every critique lives inside a project folder */}
              <div className="paper-card p-5">
                <div className="flex items-center gap-1.5 mb-2">
                  <p className="label-text">Project</p>
                  <InfoTip text="Critiques are grouped into project folders on your dashboard. Pick an existing project or create a new one." />
                </div>
                {!projectsLoaded ? (
                  <div className="shimmer h-11 w-full" />
                ) : projects.length > 0 ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={projectId}
                      onChange={(e) => setProjectId(e.target.value)}
                      className="flex-1 bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                    <input
                      placeholder="…or new project name"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), createProjectInline())}
                      className="flex-1 bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
                    />
                    <Button variant="secondary" onClick={createProjectInline} loading={creatingProject}>
                      Add
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      placeholder="Name your first project — e.g. Mobile App Redesign"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), createProjectInline())}
                      className="flex-1 bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
                    />
                    <Button variant="secondary" onClick={createProjectInline} loading={creatingProject}>
                      Create project
                    </Button>
                  </div>
                )}
                {errors.project && <p className="text-xs text-rust mt-1.5">{errors.project}</p>}
              </div>

              <Input
                label="Your name"
                info="Your name as the designer. Reviewers will see 'Brief set by [you]', so they know whose work they're reviewing."
                placeholder="e.g. Priya Mehta"
                value={designerName}
                onChange={(e) => setDesignerName(e.target.value)}
                error={errors.designerName}
              />
              <Input
                label="Session title"
                info="A short, clear name for what's being reviewed, e.g. 'Checkout flow — Sprint 4'. This headline appears on the reviewer page and the final report."
                placeholder='e.g. "Checkout flow redesign — Sprint 4"'
                value={designTitle}
                onChange={(e) => setDesignTitle(e.target.value)}
                error={errors.designTitle}
              />

              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <p className="label-text">Design type</p>
                  <InfoTip text="Pick the closest format. It tells reviewers and the AI what kind of product they're looking at, so the feedback fits the context." />
                </div>
                <div className="flex flex-wrap gap-2">
                  {DESIGN_TYPES.map((d) => (
                    <Toggle key={d.value} active={designType === d.value} onClick={() => setDesignType(d.value)}>
                      {d.label}
                    </Toggle>
                  ))}
                </div>
                {errors.designType && <p className="text-xs text-rust mt-1.5">{errors.designType}</p>}
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <p className="label-text">Fidelity level</p>
                  <InfoTip text="How finished is this design? Lets reviewers calibrate — nobody nitpicks pixel spacing on a rough sketch, or ignores it on a final." />
                </div>
                <div className="flex flex-wrap gap-2">
                  {FIDELITY.map((f) => (
                    <Toggle key={f.value} active={fidelity === f.value} onClick={() => setFidelity(f.value)}>
                      {f.label}
                    </Toggle>
                  ))}
                </div>
                {errors.fidelity && <p className="text-xs text-rust mt-1.5">{errors.fidelity}</p>}
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <p className="label-text">The designs</p>
                  <InfoTip text="Add one or more screens. Images (PNG/JPG/WebP) and PDFs are shown to reviewers. The ⚡ AI critique button works on images only — not PDFs or Figma." />
                </div>
                <label
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
                  }}
                  className="block border-2 border-dashed border-border rounded-sm min-h-[140px] flex flex-col items-center justify-center text-center p-6 cursor-pointer hover:border-rust transition-colors bg-paper"
                >
                  <p className="text-ink font-medium">Drop designs here or click to upload</p>
                  <p className="label-text mt-2">PNG, JPG, WebP, PDF · multiple files OK · Max 4MB each</p>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,application/pdf"
                    multiple
                    className="hidden"
                    onChange={(e) => e.target.files?.length && handleFiles(e.target.files)}
                  />
                </label>

                {/* Figma link */}
                <div className="mt-3">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <p className="label-text">…or paste a Figma share link</p>
                    <InfoTip text="In Figma: Share → Copy link, with 'Anyone with the link' turned on. Reviewers see the live, zoomable file embedded right here. Note: AI can't read Figma — export a frame as PNG if you want AI critique." />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      placeholder="https://www.figma.com/design/…"
                      value={figmaInput}
                      onChange={(e) => setFigmaInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFigma())}
                      className="flex-1 bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
                    />
                    <Button variant="secondary" onClick={addFigma}>Add Figma</Button>
                  </div>
                  <p className="text-xs text-ink-faint mt-1">
                    In Figma: Share → Copy link. Make sure link sharing is on (&ldquo;Anyone with the link&rdquo;).
                  </p>
                </div>

                {/* Added assets */}
                {assets.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                    {assets.map((a) => (
                      <div key={a.id} className="paper-card p-2 relative">
                        <button
                          type="button"
                          onClick={() => removeAsset(a.id)}
                          className="absolute top-1 right-1 z-10 w-6 h-6 rounded-full bg-paper border border-border text-ink-faint hover:text-rust leading-none"
                          aria-label="Remove"
                        >
                          ×
                        </button>
                        {a.kind === 'image' && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={a.dataUrl} alt={a.name} className="w-full h-24 object-cover rounded-sm" />
                        )}
                        {a.kind === 'pdf' && (
                          <div className="w-full h-24 flex items-center justify-center bg-cream rounded-sm">
                            <span className="font-display text-2xl text-rust">PDF</span>
                          </div>
                        )}
                        {a.kind === 'figma' && (
                          <div className="w-full h-24 flex items-center justify-center bg-cream rounded-sm">
                            <span className="font-display text-2xl text-forest">Figma</span>
                          </div>
                        )}
                        <p className="text-[11px] text-ink-muted mt-1 truncate">{a.name}</p>
                      </div>
                    ))}
                  </div>
                )}

                {errors.assets && <p className="text-xs text-rust mt-1.5">{errors.assets}</p>}
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={next}>Next: The Brief →</Button>
              </div>
            </div>
          )}

          {/* ===== STEP 2 ===== */}
          {step === 2 && (
            <div className="space-y-6">
              <Textarea
                label="What is this design trying to achieve?"
                info="The job this design must do, e.g. 'Increase checkout completion for first-time mobile buyers'. All feedback — human and AI — is judged against this goal, so be concrete."
                rows={3}
                placeholder="Increase checkout completion rate for first-time mobile buyers"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                showCount
                maxLength={400}
                error={errors.goal}
              />
              <Input
                label="Who is this designed for?"
                info="Describe the real user — age, context, how familiar they are with the product. Reviewers are asked to think as this person, not as themselves."
                placeholder="First-time buyers on mobile, 25–40 years old"
                value={targetUser}
                onChange={(e) => setTargetUser(e.target.value)}
                error={errors.targetUser}
              />
              <Textarea
                label="What should reviewers focus on?"
                info="The part you most want eyes on. Reviewers and the AI prioritise this area first, e.g. 'the flow from cart to confirmation — is the next step always obvious?'"
                rows={3}
                placeholder="The flow from cart to confirmation. Is the next step always obvious?"
                value={feedbackFocus}
                onChange={(e) => setFeedbackFocus(e.target.value)}
                showCount
                maxLength={400}
                error={errors.feedbackFocus}
              />
              <Textarea
                label="What should reviewers NOT critique?"
                info="Anything off the table — placeholder copy, stock images, non-final colors. Keeps reviewers from spending feedback on things you already plan to change."
                rows={2}
                placeholder="Placeholder copy and images — those will be replaced. Color palette is not final."
                value={doNotCritique}
                onChange={(e) => setDoNotCritique(e.target.value)}
                hint="Optional — but helps reviewers stay focused."
                showCount
                maxLength={300}
              />

              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStep(1)}>← Back</Button>
                <Button onClick={next}>Next: Your Reviewers →</Button>
              </div>
            </div>
          )}

          {/* ===== STEP 3 ===== */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="paper-card p-5">
                <div className="flex items-center gap-1.5 mb-3">
                  <p className="label-text">Add a reviewer</p>
                  <InfoTip text="List the people you'll invite. They don't need an account — they just open your link and answer 5 guided questions. Add a row per reviewer, then send the link." />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    placeholder="Reviewer name"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addReviewer())}
                    className="flex-1 bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
                  />
                  <select
                    value={revRole}
                    onChange={(e) => setRevRole(e.target.value)}
                    className="bg-paper border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink focus:border-rust focus:outline-none"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <Button onClick={addReviewer}>Add →</Button>
                </div>
              </div>

              {reviewers.length > 0 && (
                <div className="space-y-2">
                  {reviewers.map((r) => (
                    <div key={r.id} className="paper-card px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-ink">{r.name}</span>
                        <Badge variant="info">{r.role}</Badge>
                      </div>
                      <button
                        onClick={() => setReviewers((list) => list.filter((x) => x.id !== r.id))}
                        className="text-ink-faint hover:text-rust transition-colors text-lg leading-none"
                        aria-label="Remove reviewer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {errors.reviewers && <p className="text-xs text-rust">{errors.reviewers}</p>}

              <p className="text-sm text-ink-faint">
                Reviewers don&apos;t need an account. They&apos;ll receive a direct link to submit their critique.
              </p>

              <div className="flex justify-between items-center pt-2">
                <Button variant="ghost" onClick={() => setStep(2)}>← Back</Button>
              </div>

              <Button
                onClick={submit}
                loading={submitting}
                size="lg"
                className="w-full"
                data-novus="create-session-submit"
              >
                Create session &amp; get sharing link →
              </Button>
            </div>
          )}
        </form>
      </div>
      <Footer />
    </main>
  );
}
