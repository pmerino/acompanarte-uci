// Pure module: no React Native imports and no "@/" alias, so that it can be
// run directly by Node's test runner.

export const ROLES = ['family', 'patient', 'professional', 'other'] as const;
export const CLARITY = ['yes', 'partly', 'no'] as const;
export const SECTIONS = ['conditions', 'devices', 'info', 'help', 'safety', 'other'] as const;
export const COMMENT_MAX = 500;
const VERSION_MAX = 20;

export type Role = (typeof ROLES)[number];
export type Clarity = (typeof CLARITY)[number];
export type Section = (typeof SECTIONS)[number];

export interface FeedbackAnswers {
  role: Role | null;
  /** 1..5 */
  usefulness: number | null;
  clarity: Clarity | null;
  bestSection: Section | null;
  comment: string;
}

/** Row sent to the app_feedback table. Column names match the database. */
export interface FeedbackPayload {
  language: 'es' | 'en';
  app_version: string;
  role: Role | null;
  usefulness: number;
  clarity: Clarity | null;
  best_section: Section | null;
  comment: string | null;
}

export function canSubmit(answers: FeedbackAnswers): boolean {
  const u = answers.usefulness;
  return u !== null && Number.isInteger(u) && u >= 1 && u <= 5;
}

/** Truncates by code points, which is how Postgres char_length counts. */
function truncate(text: string, max: number): string {
  const chars = Array.from(text);
  return chars.length <= max ? text : chars.slice(0, max).join('');
}

export function buildPayload(
  answers: FeedbackAnswers,
  language: string,
  appVersion: string
): FeedbackPayload {
  if (!canSubmit(answers)) {
    throw new Error('Feedback cannot be submitted without a usefulness rating');
  }
  const comment = truncate(answers.comment.trim(), COMMENT_MAX).trim();
  return {
    language: language.toLowerCase().startsWith('en') ? 'en' : 'es',
    app_version: truncate(appVersion.trim(), VERSION_MAX) || 'unknown',
    role: answers.role,
    usefulness: answers.usefulness as number,
    clarity: answers.clarity,
    best_section: answers.bestSection,
    comment: comment === '' ? null : comment,
  };
}
