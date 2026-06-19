import { redirect } from 'next/navigation';
import { getSession } from '@/lib/store';
import { auth } from '@/lib/auth';
import { getQuestionsForRole } from '@/lib/critiqueQuestions';
import { PrintButton } from './PrintButton';

export const dynamic = 'force-dynamic';

const PRIORITY_COLOR: Record<string, string> = {
  high: '#B85C38',
  medium: '#C4943A',
  low: '#2D4A3E',
};

export default async function ReportPage({ params }: { params: { id: string } }) {
  const session = await getSession(params.id);

  if (!session) {
    return (
      <main data-novus-page="session-report" style={{ background: 'white', minHeight: '100vh' }}>
        <div style={{ maxWidth: 820, margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28 }}>Report not found</h1>
          <p style={{ color: '#4A4440' }}>This session does not exist.</p>
        </div>
      </main>
    );
  }

  // Reports are private to the designer who owns the work.
  const authed = await auth();
  if (!authed?.user?.id) {
    redirect(`/login?callbackUrl=/session/${params.id}/report`);
  }
  if (authed.user.id !== session.ownerId) {
    return (
      <main data-novus-page="session-report" style={{ background: 'white', minHeight: '100vh' }}>
        <div style={{ maxWidth: 820, margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28 }}>Report is private</h1>
          <p style={{ color: '#4A4440' }}>
            Only the designer who owns this critique can view its report.
          </p>
        </div>
      </main>
    );
  }

  const s = session.summary;

  return (
    <main data-novus-page="session-report" style={{ background: 'white', minHeight: '100vh', color: '#1A1612' }}>
      {/* Force white background for this page (and print) */}
      <style>{`body { background: white !important; }`}</style>

      <div style={{ maxWidth: 820, margin: '0 auto', padding: '40px 32px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24 }}>
          <div>
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, margin: 0 }}>Redline</p>
            <p className="label-text" style={{ marginTop: 4 }}>Design Critique Report</p>
          </div>
          <div className="no-print">
            <PrintButton />
          </div>
        </div>

        {/* Metadata + thumbnail */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24, marginTop: 28, paddingTop: 24, borderTop: '1px solid #D4C9BC' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, fontWeight: 600, margin: 0 }}>
              {session.designTitle}
            </h1>
            <table style={{ marginTop: 12, fontSize: 13, color: '#4A4440', borderSpacing: 0 }}>
              <tbody>
                <tr><td style={{ paddingRight: 16, color: '#8C8480' }}>Designer</td><td>{session.designerName}</td></tr>
                <tr><td style={{ paddingRight: 16, color: '#8C8480' }}>Date</td><td>{new Date(session.createdAt).toLocaleDateString()}</td></tr>
                <tr><td style={{ paddingRight: 16, color: '#8C8480' }}>Fidelity</td><td>{session.fidelity}</td></tr>
                <tr><td style={{ paddingRight: 16, color: '#8C8480' }}>Type</td><td>{session.designType}</td></tr>
                <tr><td style={{ paddingRight: 16, color: '#8C8480' }}>Reviewers</td><td>{session.feedback.length}</td></tr>
              </tbody>
            </table>
          </div>
          {(() => {
            const thumb = session.assets?.find((a) => a.kind === 'image');
            if (thumb?.dataUrl) {
              // eslint-disable-next-line @next/next/no-img-element
              return (
                <img
                  src={thumb.dataUrl}
                  alt={session.designTitle}
                  style={{ maxWidth: 200, maxHeight: 160, border: '1px solid #D4C9BC', borderRadius: 4, objectFit: 'contain' }}
                />
              );
            }
            const count = session.assets?.length ?? 0;
            return (
              <div style={{ fontSize: 12, color: '#8C8480', textAlign: 'right' }}>
                {count} design{count === 1 ? '' : 's'} attached
              </div>
            );
          })()}
        </div>

        {/* Intent brief */}
        <section style={{ marginTop: 32 }}>
          <p className="label-text">Intent Brief</p>
          <div style={{ marginTop: 12, fontSize: 14, lineHeight: 1.6 }}>
            <p style={{ margin: '0 0 10px' }}><strong>Goal:</strong> {session.goal}</p>
            <p style={{ margin: '0 0 10px' }}><strong>Target user:</strong> {session.targetUser}</p>
            <p style={{ margin: '0 0 10px' }}><strong>Focus:</strong> {session.feedbackFocus}</p>
            {session.doNotCritique && <p style={{ margin: 0 }}><strong>Do not critique:</strong> {session.doNotCritique}</p>}
          </div>
        </section>

        {session.assets?.length > 0 && (
          <section style={{ marginTop: 20 }}>
            <p className="label-text">Designs reviewed</p>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20, fontSize: 13, lineHeight: 1.7 }}>
              {session.assets.map((a) => (
                <li key={a.id}>
                  {a.name} <span style={{ color: '#8C8480' }}>({a.kind})</span>
                  {a.kind === 'figma' && a.figmaUrl && (
                    <> — <a href={a.figmaUrl}>{a.figmaUrl}</a></>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!s ? (
          <div style={{ marginTop: 40, padding: 24, border: '1px solid #D4C9BC', borderRadius: 4, textAlign: 'center', color: '#4A4440' }}>
            This session has not been summarized yet. Close the session from the dashboard to generate the report.
          </div>
        ) : (
          <>
            {/* Overall reading */}
            <section style={{ marginTop: 32, padding: 20, borderLeft: '4px solid #2D4A3E', background: '#F5EDD8', borderRadius: 4 }}>
              <p className="label-text" style={{ marginBottom: 8 }}>AI Overall Reading</p>
              <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontSize: 18, lineHeight: 1.5, margin: 0 }}>
                {s.aiOverallReading}
              </p>
            </section>

            {/* Agree / Debate */}
            {s.agreePoints.length > 0 && (
              <section style={{ marginTop: 28 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#2D4A3E', margin: '0 0 8px' }}>Agreed on</h2>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7 }}>
                  {s.agreePoints.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </section>
            )}
            {s.debatePoints.length > 0 && (
              <section style={{ marginTop: 20 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: '#B85C38', margin: '0 0 8px' }}>Points of debate</h2>
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7 }}>
                  {s.debatePoints.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </section>
            )}

            {/* Themes */}
            <section style={{ marginTop: 28 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: '0 0 12px' }}>Key themes</h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {s.themes.map((t) => (
                  <div key={t.id} style={{ border: '1px solid #D4C9BC', borderRadius: 4, padding: 16 }}>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#8C8480', marginBottom: 6 }}>
                      {t.category} · {t.severity} · {t.feedbackCount} observations
                    </div>
                    <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, margin: '0 0 6px' }}>{t.title}</h3>
                    <p style={{ fontSize: 14, color: '#4A4440', margin: 0, lineHeight: 1.5 }}>{t.summary}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Action items table */}
            <section style={{ marginTop: 28 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: '0 0 12px' }}>Action items</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid #D4C9BC' }}>
                    <th style={{ padding: '8px 8px 8px 0' }}>Action</th>
                    <th style={{ padding: 8 }}>Priority</th>
                    <th style={{ padding: 8 }}>Owner</th>
                    <th style={{ padding: 8 }}>Rationale</th>
                  </tr>
                </thead>
                <tbody>
                  {s.actionItems.map((a) => (
                    <tr key={a.id} style={{ borderBottom: '1px solid #E5DCCF', verticalAlign: 'top' }}>
                      <td style={{ padding: '10px 8px 10px 0', fontWeight: 600 }}>{a.action}</td>
                      <td style={{ padding: 8 }}>
                        <span style={{ color: PRIORITY_COLOR[a.priority], fontWeight: 600, textTransform: 'uppercase', fontSize: 11 }}>
                          {a.priority}
                        </span>
                      </td>
                      <td style={{ padding: 8, textTransform: 'capitalize' }}>{a.suggestedOwner}</td>
                      <td style={{ padding: 8, color: '#4A4440' }}>{a.rationale}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* Open questions */}
            {s.openQuestions.length > 0 && (
              <section style={{ marginTop: 28 }}>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: '0 0 12px' }}>Open questions</h2>
                <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7 }}>
                  {s.openQuestions.map((q, i) => <li key={i}>{q}</li>)}
                </ol>
              </section>
            )}

            {/* Reviewer submissions (anonymized) */}
            <section style={{ marginTop: 28 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: '0 0 12px' }}>Reviewer submissions</h2>
              {session.feedback.map((f, i) => {
                // Re-derive the exact questions this reviewer answered, from their role.
                const qs = getQuestionsForRole(f.reviewerRole);
                return (
                  <details key={f.id} style={{ border: '1px solid #D4C9BC', borderRadius: 4, padding: '12px 16px', marginBottom: 8 }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
                      Reviewer {String.fromCharCode(65 + i)} · {f.reviewerRole} · priority {f.priorityRating}/3
                    </summary>
                    <div style={{ marginTop: 10, fontSize: 13, lineHeight: 1.6 }}>
                      {qs.map((q, qi) => (
                        <p key={q.key} style={{ margin: qi === qs.length - 1 ? 0 : '0 0 8px' }}>
                          <strong>{q.tag}:</strong> {f[q.key]}
                        </p>
                      ))}
                    </div>
                  </details>
                );
              })}
            </section>
          </>
        )}

        {/* Footer */}
        <footer style={{ marginTop: 48, paddingTop: 20, borderTop: '1px solid #D4C9BC', fontSize: 12, color: '#8C8480', textAlign: 'center' }}>
          Generated by Redline · red-line-one.vercel.app · {new Date().toLocaleDateString()}
        </footer>
      </div>
    </main>
  );
}
