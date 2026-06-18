export type FidelityLevel = 'rough-sketch' | 'wireframe' | 'mid-fi' | 'high-fi' | 'final';
export type DesignType = 'mobile-app' | 'web-app' | 'landing-page' | 'dashboard' | 'component' | 'other';
export type SessionStatus = 'open' | 'closed' | 'summarized';
export type Priority = 'high' | 'medium' | 'low';
export type SuggestedOwner = 'designer' | 'pm' | 'dev' | 'team';
export type ThemeCategory = 'flow' | 'hierarchy' | 'copy' | 'accessibility' | 'consistency' | 'user-goal';
export type Severity = 'positive' | 'minor' | 'moderate' | 'significant';

export type AssetKind = 'image' | 'pdf' | 'figma';

export interface DesignAsset {
  id: string;
  kind: AssetKind;
  name: string;                 // filename, or a label for a Figma link
  dataUrl?: string;             // base64 data URL for image / pdf
  mimeType?: string;            // "image/png" | "application/pdf" | ...
  figmaUrl?: string;            // original Figma share link (kind === 'figma')
  figmaEmbedUrl?: string;       // computed Figma embed URL
}

export interface Project {
  id: string;                   // nanoid(10)
  ownerId: string;              // user id of the designer who owns it
  name: string;                 // e.g. "Mobile App Redesign"
  description?: string;
  color?: string;               // accent used for the folder card
  createdAt: string;            // ISO timestamp
}

export interface Session {
  id: string;                   // nanoid(10)
  createdAt: string;            // ISO timestamp
  status: SessionStatus;

  // Ownership & grouping
  ownerId: string;              // user id of the designer who created it
  projectId: string;            // the Project this critique belongs to

  // Designer's setup
  designerName: string;
  designTitle: string;
  assets: DesignAsset[];        // one or more designs: images, PDFs, Figma links

  goal: string;
  targetUser: string;
  fidelity: FidelityLevel;
  designType: DesignType;
  feedbackFocus: string;
  doNotCritique: string;

  reviewers: Reviewer[];
  feedback: FeedbackEntry[];
  summary?: SummaryReport;
}

export interface Reviewer {
  id: string;
  name: string;
  role: string;
  addedAt: string;
  hasSubmitted: boolean;
}

export interface FeedbackEntry {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerRole: string;
  submittedAt: string;

  firstImpression: string;
  workingWell: string;
  potentialConfusion: string;
  userFeelingSection: string;
  suggestionIfDesigner: string;
  priorityRating: 1 | 2 | 3;

  vaguenessFlagged: boolean;
  vaguenessWarning?: string;
}

export interface SummaryReport {
  generatedAt: string;
  aiOverallReading: string;
  themes: CritiqueTheme[];
  actionItems: ActionItem[];
  openQuestions: string[];
  agreePoints: string[];
  debatePoints: string[];
}

export interface CritiqueTheme {
  id: string;
  title: string;
  category: ThemeCategory;
  summary: string;
  severity: Severity;
  feedbackCount: number;
}

export interface ActionItem {
  id: string;
  action: string;
  rationale: string;
  priority: Priority;
  suggestedOwner: SuggestedOwner;
}

export interface VaguenessIssue {
  field: string;
  message: string;
}

export interface VaguenessResult {
  valid: boolean;
  issues: VaguenessIssue[];
}
