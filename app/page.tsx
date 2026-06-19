'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Footer } from '@/components/layout/Footer';
import { Reveal } from '@/components/ui/Reveal';

export default function LandingPage() {
  return (
    <main data-novus-page="landing" className="min-h-screen bg-cream">
      {/* Top bar */}
      <header className="border-b border-border bg-paper sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-display text-xl font-semibold text-ink">Redline</span>
          <nav className="flex items-center gap-6">
            <a href="#how-it-works" className="link-underline hidden sm:inline text-sm text-ink-muted hover:text-rust transition-colors">How it works</a>
            <a href="#features" className="link-underline hidden sm:inline text-sm text-ink-muted hover:text-rust transition-colors">Features</a>
            <Link href="/login" className="link-underline text-sm text-ink-muted hover:text-rust transition-colors">Log in</Link>
            <Link href="/new">
              <Button size="sm" data-novus="start-critique-cta">Start a critique →</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* ============ SECTION 1 — HERO ============ */}
      <section data-novus-section="hero" className="max-w-6xl mx-auto px-6">
        <div className="ruled-divider mt-10 mb-12">Design Critique Tool</div>

        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 items-center pb-8">
          {/* Left — copy */}
          <div>
            <h1 className="font-display text-[40px] sm:text-[56px] leading-[1.08] font-bold text-ink">
              Stop <em className="italic text-rust">guessing</em> what<br className="hidden sm:block" /> your feedback means.
            </h1>
            <p className="mt-6 text-[18px] leading-relaxed text-ink-muted max-w-[580px]">
              Design critique sessions are broken. Reviewers say &ldquo;make it pop,&rdquo; the most
              senior person dominates, and nothing gets documented. Redline guides every reviewer
              to give feedback that actually helps.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/new">
                <Button size="lg" data-novus="start-critique-cta">Start a critique →</Button>
              </Link>
              <a href="#how-it-works" className="text-[15px] font-medium text-ink hover:text-rust transition-colors">
                See how it works ↓
              </a>
            </div>
          </div>

          {/* Right — app mockup */}
          <div className="hidden lg:block">
            <div className="paper-card lift p-5 rotate-[0.6deg]">
              <div className="flex items-center justify-between mb-4">
                <span className="label-text">Your Critique · Q3</span>
                <span className="stamp-badge significant">Reviewing</span>
              </div>
              <p className="font-display text-lg text-ink mb-2">What might confuse a user?</p>
              <div className="bg-cream border-[1.5px] border-border rounded-sm px-3.5 py-2.5 text-[15px] text-ink-muted">
                The button looks fine to me, make it pop a bit more
                <span className="inline-block w-[2px] h-4 bg-rust ml-0.5 align-middle animate-pulse" />
              </div>
              <div className="redline-warning mt-3">
                <span className="font-medium">◦ Redline AI:</span> Try naming the specific element and
                explaining why it creates that feeling.
              </div>
              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <span className="font-mono-ui text-[13px] text-ink-faint">5 questions · anonymous</span>
                <span className="stamp-badge minor">Draft</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="border-t border-border mt-4 py-6">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 label-text text-center">
            <span>847 critiques run</span><span className="text-border-dark">·</span>
            <span>3,200+ reviewers</span><span className="text-border-dark">·</span>
            <span className="text-rust">0 &ldquo;make it pop&rdquo; accepted</span><span className="text-border-dark">·</span>
            <span>4.8/5 designer satisfaction</span><span className="text-border-dark">·</span>
            <span>Free during beta</span>
          </div>
        </div>
      </section>

      {/* ============ SECTION 2 — THE PROBLEM ============ */}
      <section data-novus-section="problem" className="max-w-6xl mx-auto px-6 py-20">
        <p className="label-text">The Problem</p>
        <h2 className="font-display text-[36px] leading-tight font-semibold text-ink mt-2 max-w-3xl">
          This is what your critique sessions look like <em className="italic text-rust">right now.</em>
        </h2>

        <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-stretch mt-12">
          {/* Before */}
          <Reveal className="paper-card lift p-6">
            <div className="flex items-center justify-between mb-5">
              <span className="font-display text-xl text-ink">Before Redline</span>
              <span className="stamp-badge moderate">example</span>
            </div>
            <div className="space-y-4">
              {[
                { i: 'JM', c: '#B85C38', m: 'looks good, maybe make the blue more blue?' },
                { i: 'CEO', c: '#2D4A3E', m: 'needs to POP more. also my wife thought the logo was too small' },
                { i: 'SR', c: '#C4943A', m: 'idk it just feels off to me' },
                { i: 'TK', c: '#8C8480', m: "I don't like the font but I can't explain why" },
              ].map((msg, idx) => (
                <div key={idx} className="flex gap-3">
                  <div
                    className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold"
                    style={{ background: msg.c }}
                  >
                    {msg.i}
                  </div>
                  <div className="bg-cream border border-border rounded-sm px-3 py-2 text-sm text-ink-muted">
                    {msg.m}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Divider arrow */}
          <div className="hidden lg:flex flex-col items-center justify-center">
            <span className="font-display text-3xl text-rust">→</span>
          </div>

          {/* After */}
          <Reveal delay={120} className="paper-card lift p-6">
            <div className="flex items-center justify-between mb-5">
              <span className="font-display text-xl text-ink">After Redline</span>
              <span className="stamp-badge positive">structured</span>
            </div>
            <div className="space-y-5">
              <div>
                <p className="label-text mb-1">What&apos;s Working</p>
                <p className="text-sm text-ink">
                  The checkout progress bar at the top gives users a clear sense of how far they are —
                  this directly reduces abandonment anxiety for first-time buyers.
                </p>
              </div>
              <div>
                <p className="label-text mb-1">Potential Confusion</p>
                <p className="text-sm text-ink">
                  The &ldquo;Continue&rdquo; button on step 2 is below the fold on mobile. A user who doesn&apos;t
                  scroll might think the form is complete and wait indefinitely.
                </p>
              </div>
              <div className="pt-3 border-t border-border">
                <span className="stamp-badge positive">◦ Reviewed by Redline AI</span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Pull quote */}
        <blockquote className="max-w-3xl mx-auto mt-16 text-center">
          <p className="font-display italic text-[22px] leading-relaxed text-ink">
            &ldquo;The designer is left completely guessing what to change. They might spend hours executing
            a totally different interpretation of &lsquo;making it pop&rsquo;, only to be told it&apos;s still wrong
            in the next meeting.&rdquo;
          </p>
          <cite className="label-text not-italic block mt-4">— Jakob Nielsen, Nielsen Norman Group</cite>
        </blockquote>
      </section>

      {/* ============ SECTION 3 — HOW IT WORKS ============ */}
      <section data-novus-section="how-it-works" id="how-it-works" className="bg-paper border-y border-border">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <p className="label-text">How It Works</p>
          <h2 className="font-display text-[36px] leading-tight font-semibold text-ink mt-2">
            Four steps. <em className="italic text-rust">One honest critique.</em>
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
            {[
              { n: '01', t: 'Set the brief', d: 'Upload your design and fill in what it’s trying to achieve, who it’s for, what stage it’s at, and what reviewers should NOT focus on. Good context is half the critique.' },
              { n: '02', t: 'Reviewers get guided prompts', d: 'Each reviewer answers five structured questions. If they type “make it pop,” Redline flags it and asks them to be more specific.' },
              { n: '03', t: 'AI finds the patterns', d: 'After all reviewers submit, AI clusters observations into themes, surfaces what everyone agreed on, and highlights the debates worth having.' },
              { n: '04', t: 'Take away a real report', d: 'A shareable page with prioritised action items, suggested owners, and open questions. The critique becomes a document, not a memory.' },
            ].map((step, i) => (
              <Reveal key={step.n} delay={i * 90} className="border-t-2 border-rust pt-4">
                <span className="font-display text-[48px] leading-none font-bold text-rust">{step.n}</span>
                <h3 className="font-sans text-[18px] font-semibold text-ink mt-3">{step.t}</h3>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{step.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SECTION 4 — FEATURES ============ */}
      <section data-novus-section="features" id="features" className="max-w-6xl mx-auto px-6 py-20">
        <p className="label-text">What Makes It Different</p>
        <h2 className="font-display text-[36px] leading-tight font-semibold text-ink mt-2 max-w-3xl">
          Built around one idea: <em className="italic text-rust">good feedback is a skill.</em>
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {[
            { s: '◦', t: 'HiPPO Blocker', d: 'All reviewer feedback is anonymous until the designer chooses to reveal names. The VP’s opinion carries the same weight as the intern’s — at least until the designer decides otherwise.' },
            { s: '✶', t: 'Vagueness Filter', d: 'AI reads every submission before it goes through. “Make it pop” doesn’t make the cut. Reviewers get a warm, specific prompt to be more precise.' },
            { s: '⸬', t: 'Intent-First Setup', d: 'Designers set the scope before reviewers see anything. No more critiquing button colors on a wireframe that was never about colors.' },
            { s: '◦', t: 'Async + Sync Ready', d: 'Reviewers submit when they have time. The AI clusters everything before your live session so you start with themes, not raw opinions.' },
            { s: '✶', t: 'Framework Enforced', d: 'Every piece of feedback follows Observation → Impact → Suggestion. Not because reviewers know the framework, but because the form makes it the only path forward.' },
            { s: '⸬', t: 'One-Link Report', d: 'A shareable page that lives at a URL. Print it, send it, drop it in Notion. The critique becomes a permanent record.' },
          ].map((f, i) => (
            <Reveal key={f.t} delay={(i % 3) * 90} className="paper-card lift p-6">
              <span className="font-display text-2xl text-rust">{f.s}</span>
              <h3 className="font-sans text-[18px] font-semibold text-ink mt-3">{f.t}</h3>
              <p className="text-sm text-ink-muted mt-2 leading-relaxed">{f.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ============ SECTION 5 — TESTIMONIALS ============ */}
      <section data-novus-section="testimonials" className="bg-paper border-y border-border">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <p className="label-text">What Designers Say</p>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {[
              { q: 'We used to spend 20 minutes arguing about button colors. Now we get structured themes in 5. The AI won’t accept “I don’t like it” and honestly neither will I anymore.', a: 'Priya M.', r: 'Senior Product Designer' },
              { q: 'I shared the action report with our PM and she printed it out. First time she could actually see what came out of a design review.', a: 'Tom K.', r: 'UX Lead' },
              { q: 'The HiPPO thing is real. Anonymous first means our junior designers’ observations make it into the session without getting drowned out.', a: 'Anya R.', r: 'Design Director' },
            ].map((t, i) => (
              <Reveal key={t.a} delay={i * 100} as="div" className="paper-card lift p-6 flex flex-col">
                <span className="font-display text-3xl text-rust-light leading-none">&ldquo;</span>
                <p className="font-display italic text-[17px] leading-relaxed text-ink mt-1 flex-1">{t.q}</p>
                <div className="mt-5 pt-4 border-t border-border">
                  <p className="text-sm font-semibold text-ink">{t.a}</p>
                  <p className="label-text mt-0.5">{t.r}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ SECTION 6 — FINAL CTA ============ */}
      <section data-novus-section="final-cta" className="max-w-3xl mx-auto px-6 py-24 text-center">
        <Reveal>
          <h2 className="font-display text-[40px] leading-tight font-bold text-ink">
            Run your next critique <em className="italic text-rust">the right way.</em>
          </h2>
          <p className="mt-5 text-[18px] text-ink-muted">
            Free during beta. No account needed to review. Just share a link.
          </p>
          <div className="mt-8 flex justify-center">
            <Link href="/new">
              <Button size="lg" data-novus="start-critique-cta">Start a critique →</Button>
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  );
}
