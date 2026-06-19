/**
 * Role-tailored critique questions.
 *
 * Every reviewer answers the SAME five data slots (firstImpression, workingWell,
 * potentialConfusion, userFeelingSection, suggestionIfDesigner) — that's what the
 * DB, the AI summary, and the vagueness check all read. What changes per role is
 * only the *wording* of the question shown for each slot, so a PM, a developer
 * and an executive each give feedback from their own expertise while the data
 * model stays identical.
 *
 * The report re-derives the exact question text from the reviewer's role, so each
 * answer is shown under the question that reviewer was actually asked.
 */

export type CritiqueFieldKey =
  | 'firstImpression'
  | 'workingWell'
  | 'potentialConfusion'
  | 'userFeelingSection'
  | 'suggestionIfDesigner';

export interface CritiqueQuestion {
  key: CritiqueFieldKey;
  tag: string; // short label for the "01 / 05 · <tag>" marker and the report
  label: string; // the full question shown to the reviewer
  info: string; // tooltip
  hint: string; // helper line under the label
  rows: number;
}

type QuestionSetKey = 'designer' | 'pm' | 'dev' | 'exec';

const SETS: Record<QuestionSetKey, CritiqueQuestion[]> = {
  // Designers / UX researchers — the general, experience-first lens.
  designer: [
    {
      key: 'firstImpression',
      tag: 'First impression',
      label: 'In your first 5 seconds, what stood out — and what does this screen seem to want you to do?',
      info: "The 5-second test. Name where your eye landed first and which action felt primary, before you start analyzing. What grabs attention reveals the design's real hierarchy and whether the main action is obvious.",
      hint: '(Snap judgment on purpose — what your eye went to, and the action it pushed you toward)',
      rows: 3,
    },
    {
      key: 'workingWell',
      tag: "What's working",
      label: "What's one thing that genuinely helps the user reach the goal — and how do you know it works?",
      info: "Specific praise is as useful as criticism — it tells the designer what to protect. Tie it to the goal or to how a user behaves, not to taste. 'The sticky Pay button keeps the next step in reach' beats 'looks clean'.",
      hint: '(Name the element and the reason it works — connect it to the goal or to user behavior)',
      rows: 4,
    },
    {
      key: 'potentialConfusion',
      tag: 'Where it leaks',
      label: 'Walk through it as a first-time user. Where would you hesitate, doubt, or get stuck?',
      info: "Imagine someone less familiar than you, on a phone, in a hurry. Narrate the exact moment they'd pause — that's where the design leaks. e.g. 'After tapping Confirm I wouldn't know if my payment actually went through'.",
      hint: '(Point to the exact moment and say why — narrate it as the user, not as yourself)',
      rows: 4,
    },
    {
      key: 'userFeelingSection',
      tag: 'The moment',
      label: 'Pick one moment in the flow. What is the user thinking and feeling right then?',
      info: 'Connects the pixels to the lived experience. Choose a single screen or step and name both the emotion and the thought behind it — reassured? rushed? suspicious of hidden fees? This surfaces problems a feature list never would.',
      hint: '(One specific moment — name the emotion and the thought driving it)',
      rows: 3,
    },
    {
      key: 'suggestionIfDesigner',
      tag: 'One bet',
      label: 'If you could change just one thing to move the goal, what would you try — and what would you expect to change?',
      info: "One concrete bet, not a wishlist. Frame it as an experiment with a prediction — the prediction is what makes it testable: 'I'd surface the total cost earlier, because I think the surprise at checkout is what causes drop-off'.",
      hint: '(An experiment with a prediction: "I\'d try X because I expect it to change Y")',
      rows: 4,
    },
  ],

  // Product managers — intent, metrics, assumptions, conversion.
  pm: [
    {
      key: 'firstImpression',
      tag: 'Intent vs need',
      label: 'In your first 5 seconds, what does this screen seem to want you to do — and does that match what the product needs you to do?',
      info: "Compare the action the UI pushes you toward against the action that actually drives the product's goal. A gap between them is a positioning problem.",
      hint: "(Does the design's intent line up with the product's intent?)",
      rows: 3,
    },
    {
      key: 'workingWell',
      tag: 'Signal & metric',
      label: "What's one thing that seems likely to help the user reach the goal — and what metric would confirm it's working?",
      info: 'Name the element and the metric you would watch to prove it works — conversion, completion rate, time-to-task, support tickets avoided.',
      hint: '(Tie the strength to a measurable signal)',
      rows: 4,
    },
    {
      key: 'potentialConfusion',
      tag: 'Riskiest assumption',
      label: 'What is the riskiest assumption this design makes about the user — and what breaks if that assumption is wrong?',
      info: 'Surface the belief the design is betting on (the user already has an account, knows the price, trusts the brand) and the cost if it turns out false.',
      hint: '(The assumption + what fails if it is wrong)',
      rows: 4,
    },
    {
      key: 'userFeelingSection',
      tag: 'Drop-off point',
      label: 'Which step in this flow is most likely to cause a drop-off — and why would a user leave at exactly that point?',
      info: 'Pinpoint the single step with the highest abandonment risk and the concrete reason a user bails there.',
      hint: '(One step + the reason for the leave)',
      rows: 3,
    },
    {
      key: 'suggestionIfDesigner',
      tag: 'Conversion bet',
      label: 'If you could change just one thing to improve conversion or completion, what would you bet on — and what result would you expect?',
      info: 'One change framed as a measurable bet with an expected outcome — the expected result is what makes it worth testing.',
      hint: '(The change + the result you would expect)',
      rows: 4,
    },
  ],

  // Developers / engineers — states, edge cases, feasibility, data.
  dev: [
    {
      key: 'firstImpression',
      tag: 'Missing state',
      label: 'Looking at this, what interaction or state is missing that a real user would need?',
      info: 'Loading, empty, disabled, success, hover/focus, offline — what state is not shown here but the build would have to handle?',
      hint: '(An interaction or state the design skipped)',
      rows: 3,
    },
    {
      key: 'workingWell',
      tag: 'Edge / error case',
      label: 'What edge case or error state has not been designed for — and what would a user see if it happened?',
      info: 'Network failure, invalid input, timeout, no results, partial data — what occurs, and what does the user actually see when it does?',
      hint: '(The edge case + what the user would see)',
      rows: 4,
    },
    {
      key: 'potentialConfusion',
      tag: 'Build risk',
      label: 'Which part of this would be hardest to build to the level of quality the design implies?',
      info: 'Call out the piece where the polished mockup hides real implementation cost or risk — animations, layout, performance, accessibility.',
      hint: '(The hardest part to build well + why)',
      rows: 4,
    },
    {
      key: 'userFeelingSection',
      tag: 'Data dependency',
      label: 'Where does this design depend on data or content that may not be available in the real product?',
      info: 'Long names, missing images, huge numbers, empty lists, untranslated copy — where does real data break this layout?',
      hint: '(The data/content assumption that may not hold)',
      rows: 3,
    },
    {
      key: 'suggestionIfDesigner',
      tag: 'Open question',
      label: 'If you were implementing this, what question would you have to ask the designer before you could start?',
      info: 'The one unresolved detail that would block you — behavior, spec, content source, or interaction the design leaves ambiguous.',
      hint: '(The blocking question you would need answered)',
      rows: 4,
    },
  ],

  // Executives / directors / stakeholders — trust, positioning, business risk.
  exec: [
    {
      key: 'firstImpression',
      tag: 'Trust at a glance',
      label: 'In 5 seconds — does this look like something your target customer would trust?',
      info: 'The gut credibility check. Does it read as professional, current, and on-brand to the customer you are trying to win?',
      hint: '(Your instant read on credibility — and why)',
      rows: 3,
    },
    {
      key: 'workingWell',
      tag: 'Positioning',
      label: 'Does this design reflect the positioning and value prop you want to lead with in the market?',
      info: 'Whether the design communicates the story and differentiation you want customers to take away first.',
      hint: '(Does it lead with the right value prop?)',
      rows: 4,
    },
    {
      key: 'potentialConfusion',
      tag: 'Business risk',
      label: 'What business risk does this design create — what could go wrong at scale?',
      info: 'Brand, legal, support load, churn, cost — the downside that only shows up once thousands of customers hit it.',
      hint: '(The risk + what it costs at scale)',
      rows: 4,
    },
    {
      key: 'userFeelingSection',
      tag: 'Competitive edge',
      label: "Is there anything here a competitor could use to say we're worse, slower, or more confusing than them?",
      info: 'View it through a rival pitch deck. What weakness would a competitor point to in a head-to-head comparison?',
      hint: '(The angle a competitor would attack)',
      rows: 3,
    },
    {
      key: 'suggestionIfDesigner',
      tag: 'Ship gate',
      label: "What one thing would you need to see changed before you'd be comfortable showing this to a customer or investor?",
      info: 'The single blocker between this and "ready to present" — the change that has to happen before it leaves the building.',
      hint: '(The one must-fix before it ships externally)',
      rows: 4,
    },
  ],
};

/** Map the app's role labels to a question set. */
export function getQuestionsForRole(role: string | undefined): CritiqueQuestion[] {
  switch ((role || '').toLowerCase()) {
    case 'product manager':
      return SETS.pm;
    case 'developer':
      return SETS.dev;
    case 'executive':
    case 'stakeholder':
      return SETS.exec;
    case 'designer':
      return SETS.designer;
    default:
      // "Other" and anything unrecognized get the general, experience-first set.
      return SETS.designer;
  }
}
