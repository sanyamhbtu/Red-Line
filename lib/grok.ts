import OpenAI from 'openai';
import { VaguenessResult, SummaryReport, FeedbackEntry, DesignAsset } from './types';
import { getQuestionsForRole } from './critiqueQuestions';

// Groq's API is OpenAI-compatible — we just point the OpenAI SDK at it.
// (Groq = groq.com, free tier, keys start with "gsk_". Not to be confused
//  with xAI's Grok at api.x.ai.)
export const grok = new OpenAI({
  apiKey: process.env.GROK_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

const GROK_MODEL = process.env.GROK_MODEL || 'llama-3.3-70b-versatile';
// Vision-capable model (multimodal). Verify availability in your Groq console.
const GROK_VISION_MODEL = process.env.GROK_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct';

// Pull a JSON object out of a model response that may be wrapped in prose/fences.
function extractJson(text: string): any {
  const clean = text.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(clean);
  } catch {
    const start = clean.indexOf('{');
    const end = clean.lastIndexOf('}');
    if (start !== -1 && end !== -1) return JSON.parse(clean.slice(start, end + 1));
    throw new Error('No JSON found in model response');
  }
}

export async function checkFeedbackVagueness(fields: {
  firstImpression: string;
  workingWell: string;
  potentialConfusion: string;
  userFeelingSection: string;
  suggestionIfDesigner: string;
}): Promise<VaguenessResult> {
  const prompt = `You are reviewing feedback submitted in a structured design critique tool. Flag any responses that are too vague to be useful to the designer.

A response is TOO VAGUE if it:
- Is fewer than 15 words
- Uses phrases like "looks good", "nice", "I don't know", "not sure", "it just feels off", "make it pop", "doesn't work for me", "I like it", "I don't like it" — without any specific explanation
- Gives a personal opinion without connecting it to user behavior or the design's goal
- Doesn't reference any specific element of the design

A response is ACCEPTABLE if it:
- Names a specific element (button, navigation, form field, header, CTA, etc.)
- Connects the observation to user behavior, the stated goal, or design principles
- Gives a reason, not just a reaction

Feedback to review:
First impression: ${fields.firstImpression}
What's working: ${fields.workingWell}
Potential confusion: ${fields.potentialConfusion}
User feeling: ${fields.userFeelingSection}
Suggestion: ${fields.suggestionIfDesigner}

Return ONLY a JSON object, no markdown, no explanation:
{
  "valid": true,
  "issues": []
}
Or if there are issues:
{
  "valid": false,
  "issues": [
    { "field": "firstImpression", "message": "Try naming what specific element caught your eye first, and why it drew your attention." }
  ]
}

Only flag genuine problems. Be encouraging, not harsh. If short but specific, it's fine.`;

  const response = await grok.chat.completions.create({
    model: GROK_MODEL,
    max_tokens: 500,
    response_format: { type: 'json_object' },
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.choices[0]?.message?.content ?? '';
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean) as VaguenessResult;
}

export async function generateSummary(
  session: {
    designTitle: string;
    goal: string;
    targetUser: string;
    fidelity: string;
    feedbackFocus: string;
    doNotCritique: string;
  },
  feedback: FeedbackEntry[]
): Promise<SummaryReport> {
  const feedbackText = feedback
    .map((f, i) => {
      // Label each answer with the question that reviewer's role was actually
      // asked, so the model reads role-appropriate feedback in context.
      const qs = getQuestionsForRole(f.reviewerRole);
      const answers = qs.map((q) => `${q.tag}: ${(f[q.key] ?? '').toString()}`).join('\n');
      return `
--- Reviewer ${i + 1} (${f.reviewerRole}, priority: ${f.priorityRating}/3) ---
${answers}`;
    })
    .join('\n');

  const prompt = `You are analyzing the results of a structured design critique session.

DESIGN BRIEF:
Title: ${session.designTitle}
Goal: ${session.goal}
Target User: ${session.targetUser}
Fidelity: ${session.fidelity}
Feedback focus: ${session.feedbackFocus}
Do NOT critique: ${session.doNotCritique}

REVIEWER FEEDBACK (${feedback.length} reviewers):
${feedbackText}

Generate a structured critique summary. Return ONLY a JSON object — no markdown, no explanation:
{
  "aiOverallReading": "2-3 sentence synthesis of the overall critique. What is the main story? What should the designer take away?",
  "themes": [
    {
      "id": "theme-1",
      "title": "Short theme name (3-5 words)",
      "category": "flow|hierarchy|copy|accessibility|consistency|user-goal",
      "summary": "2-3 sentence explanation with specific examples from the feedback",
      "severity": "positive|minor|moderate|significant",
      "feedbackCount": 2
    }
  ],
  "actionItems": [
    {
      "id": "action-1",
      "action": "Specific actionable thing to try or explore",
      "rationale": "Why this matters, based on the feedback",
      "priority": "high|medium|low",
      "suggestedOwner": "designer|pm|dev|team"
    }
  ],
  "openQuestions": [
    "A question the team should discuss in the live session"
  ],
  "agreePoints": [
    "Something all or most reviewers agreed on"
  ],
  "debatePoints": [
    "Something reviewers disagreed on or gave conflicting feedback about"
  ]
}

Generate 2-5 themes, 3-6 action items, 2-4 open questions, 2-3 agree points, 1-2 debate points (if any). Be specific — reference actual elements from the feedback.`;

  const response = await grok.chat.completions.create({
    model: GROK_MODEL,
    max_tokens: 2000,
    response_format: { type: 'json_object' },
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.choices[0]?.message?.content ?? '';
  return {
    generatedAt: new Date().toISOString(),
    ...extractJson(text),
  } as SummaryReport;
}

/**
 * AI vision critique — the model actually LOOKS at the uploaded design image(s)
 * and produces a structured critique in the same SummaryReport shape, so it
 * renders in the existing dashboard/report UI. No human reviewers required.
 *
 * Only image assets can be sent to the vision model; PDFs and Figma links are
 * skipped (the caller should ensure at least one image exists).
 */
export async function generateVisionCritique(
  session: {
    designTitle: string;
    goal: string;
    targetUser: string;
    fidelity: string;
    designType: string;
    feedbackFocus: string;
    doNotCritique: string;
  },
  assets: DesignAsset[]
): Promise<SummaryReport> {
  const images = assets
    .filter((a) => a.kind === 'image' && a.dataUrl)
    .slice(0, 5); // vision models cap the number of images per request

  if (images.length === 0) {
    throw new Error('No image to analyze');
  }

  const prompt = `You are an expert product designer and UX reviewer. Look carefully at the attached design${images.length > 1 ? 's' : ''} and give a rigorous, specific critique grounded in what you actually see (layout, hierarchy, spacing, contrast, copy, CTAs, flow, accessibility).

DESIGN BRIEF:
Title: ${session.designTitle}
Goal: ${session.goal}
Target user: ${session.targetUser}
Design type: ${session.designType}
Fidelity: ${session.fidelity}
Focus on: ${session.feedbackFocus}
Do NOT critique: ${session.doNotCritique}

Respect the brief: prioritise the focus area, and do not critique anything in the "do not critique" list (e.g. placeholder copy/images if listed). Be concrete — reference specific elements you can see, not generic advice.

Return ONLY a JSON object — no markdown, no explanation:
{
  "aiOverallReading": "2-3 sentence honest synthesis of the design as it relates to the stated goal and user.",
  "themes": [
    {
      "id": "theme-1",
      "title": "Short theme name (3-5 words)",
      "category": "flow|hierarchy|copy|accessibility|consistency|user-goal",
      "summary": "2-3 sentences referencing a specific element you can see and its impact on the user.",
      "severity": "positive|minor|moderate|significant",
      "feedbackCount": 1
    }
  ],
  "actionItems": [
    {
      "id": "action-1",
      "action": "Specific change to try.",
      "rationale": "Why it matters, tied to the goal.",
      "priority": "high|medium|low",
      "suggestedOwner": "designer|pm|dev|team"
    }
  ],
  "openQuestions": ["A question worth confirming with the team or with real users."],
  "agreePoints": ["A clear strength of the design."],
  "debatePoints": ["A trade-off or risk worth a second opinion."]
}

Generate 3-5 themes, 3-6 action items, 2-4 open questions, 2-3 strengths, 0-2 debate points. Set feedbackCount to 1 for every theme.`;

  const response = await grok.chat.completions.create({
    model: GROK_VISION_MODEL,
    max_tokens: 2500,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          ...images.map((img) => ({
            type: 'image_url' as const,
            image_url: { url: img.dataUrl as string },
          })),
        ],
      },
    ],
  });

  const text = response.choices[0]?.message?.content ?? '';
  return {
    generatedAt: new Date().toISOString(),
    ...extractJson(text),
  } as SummaryReport;
}
