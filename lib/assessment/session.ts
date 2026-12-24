import type { AssessmentQuestion, AssessmentTestId } from '@/lib/assessment/types';
import type { AdaptiveResponse } from '@/lib/assessment/adaptive';
import type { AssessmentEvaluation } from '@/lib/assessment/scoring';

export const ASSESSMENT_SESSIONS_KEY = 'em_assessment_sessions_v1';
export const ASSESSMENT_HISTORY_KEY = 'em_assessment_history_v1';
export const ASSESSMENT_SEEN_IDS_KEY = 'em_seen_assessment_q_v1';
export const ASSESSMENT_CHANGED_EVENT = 'em-assessment-changed';

const MAX_ACTIVE_SESSIONS = 6;
const MAX_HISTORY_RECORDS = 30;
const MAX_SEEN_IDS = 1200;

export type AssessmentSession = {
  version: 1;
  attemptId: string;
  testId: AssessmentTestId;
  testSlug: string;
  testTitle: string;
  isAdaptive: boolean;
  status: 'active' | 'completed';
  startedAt: number;
  updatedAt: number;
  durationSeconds: number;
  deadlineAt: number;
  sessionSeed: number;
  currentIndex: number;
  questions: AssessmentQuestion[];
  answers: Record<string, string>;
  adaptiveResponses?: AdaptiveResponse[];
  evaluation?: AssessmentEvaluation;
};

export type AssessmentHistoryEntry = {
  attemptId: string;
  reportId: string;
  testId: AssessmentTestId;
  testTitle: string;
  completedAt: number;
  durationSeconds: number;
  estimatedLevel: AssessmentEvaluation['estimatedLevel'];
  performanceScore: number;
  rawAccuracyPercent: number;
  totalQuestions: number;
  correctCount: number;
  measuredSkills: AssessmentEvaluation['measuredSkills'];
  skillScores: {
    grammar: number | null;
    vocabulary: number | null;
    reading: number | null;
    listening: number | null;
  };
};

type BrowserStorage = Pick<Storage, 'getItem' | 'setItem'>;

function getStorage(storage?: BrowserStorage): BrowserStorage | null {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readAssessmentSessions(storage?: BrowserStorage): AssessmentSession[] {
  const target = getStorage(storage);
  if (!target) return [];
  try {
    const parsed = JSON.parse(target.getItem(ASSESSMENT_SESSIONS_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (s): s is AssessmentSession =>
          Boolean(s) &&
          s.version === 1 &&
          typeof s.attemptId === 'string' &&
          typeof s.testId === 'string' &&
          Array.isArray(s.questions) &&
          s.questions.length > 0 &&
          (s.status === 'active' || s.status === 'completed'),
      )
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_ACTIVE_SESSIONS);
  } catch {
    return [];
  }
}

export function getAssessmentSession(attemptId: string, storage?: BrowserStorage): AssessmentSession | null {
  return readAssessmentSessions(storage).find((s) => s.attemptId === attemptId) ?? null;
}

export function saveAssessmentSession(session: AssessmentSession, storage?: BrowserStorage): boolean {
  const target = getStorage(storage);
  if (!target) return false;
  try {
    const existing = readAssessmentSessions(target).filter((s) => s.attemptId !== session.attemptId);
    const next = [{ ...session, updatedAt: Date.now() }, ...existing].slice(0, MAX_ACTIVE_SESSIONS);
    target.setItem(ASSESSMENT_SESSIONS_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(ASSESSMENT_CHANGED_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function deleteAssessmentSession(attemptId: string, storage?: BrowserStorage): void {
  const target = getStorage(storage);
  if (!target) return;
  try {
    const next = readAssessmentSessions(target).filter((s) => s.attemptId !== attemptId);
    target.setItem(ASSESSMENT_SESSIONS_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(ASSESSMENT_CHANGED_EVENT));
  } catch {
    // Ignore storage error.
  }
}

export function readAssessmentHistory(storage?: BrowserStorage): AssessmentHistoryEntry[] {
  const target = getStorage(storage);
  if (!target) return [];
  try {
    const parsed = JSON.parse(target.getItem(ASSESSMENT_HISTORY_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (h): h is AssessmentHistoryEntry =>
          Boolean(h) &&
          typeof h.attemptId === 'string' &&
          typeof h.reportId === 'string' &&
          typeof h.estimatedLevel === 'string' &&
          typeof h.performanceScore === 'number',
      )
      .sort((a, b) => b.completedAt - a.completedAt)
      .slice(0, MAX_HISTORY_RECORDS);
  } catch {
    return [];
  }
}

export function recordAssessmentHistory(
  attemptId: string,
  evaluation: AssessmentEvaluation,
  storage?: BrowserStorage,
): AssessmentHistoryEntry[] {
  const target = getStorage(storage);
  const entry: AssessmentHistoryEntry = {
    attemptId,
    reportId: evaluation.reportId,
    testId: evaluation.testId,
    testTitle: evaluation.testTitle,
    completedAt: evaluation.completedAt,
    durationSeconds: evaluation.durationSeconds,
    estimatedLevel: evaluation.estimatedLevel,
    performanceScore: evaluation.performanceScore,
    rawAccuracyPercent: evaluation.rawAccuracyPercent,
    totalQuestions: evaluation.totalQuestions,
    correctCount: evaluation.correctCount,
    measuredSkills: evaluation.measuredSkills,
    skillScores: {
      grammar: evaluation.skillScores.grammar.score100,
      vocabulary: evaluation.skillScores.vocabulary.score100,
      reading: evaluation.skillScores.reading.score100,
      listening: evaluation.skillScores.listening.score100,
    },
  };

  if (!target) return [entry];
  try {
    const existing = readAssessmentHistory(target).filter((item) => item.attemptId !== attemptId);
    const next = [entry, ...existing].slice(0, MAX_HISTORY_RECORDS);
    target.setItem(ASSESSMENT_HISTORY_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(ASSESSMENT_CHANGED_EVENT));
    return next;
  } catch {
    return [entry];
  }
}

export function readSeenAssessmentIds(storage?: BrowserStorage): Set<string> {
  const target = getStorage(storage);
  if (!target) return new Set();
  try {
    const parsed = JSON.parse(target.getItem(ASSESSMENT_SEEN_IDS_KEY) || '[]');
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string'));
  } catch {
    return new Set();
  }
}

export function rememberSeenAssessmentIds(ids: readonly string[], storage?: BrowserStorage): void {
  const target = getStorage(storage);
  if (!target || !ids.length) return;
  try {
    const existing = Array.from(readSeenAssessmentIds(target));
    const merged = Array.from(new Set([...existing, ...ids])).slice(-MAX_SEEN_IDS);
    target.setItem(ASSESSMENT_SEEN_IDS_KEY, JSON.stringify(merged));
  } catch {
    // Non-critical.
  }
}

export function syncAssessmentMistakesToBank(
  questions: readonly AssessmentQuestion[],
  answers: Readonly<Record<string, string>>,
  testSlug: string,
  testTitle: string,
  attemptId: string,
  storage?: BrowserStorage,
): void {
  const target = getStorage(storage);
  if (!target) return;
  try {
    const raw = target.getItem('my_mistakes');
    let mistakeList: any[] = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(mistakeList)) mistakeList = [];

    for (const q of questions) {
      const userAnswerId = answers[q.id];
      if (!userAnswerId) continue;
      const correctChoice = q.choices.find((c) => c.isCorrect);
      const isCorrect = correctChoice?.id.toUpperCase() === userAnswerId.toUpperCase();
      const mistakeKey = `${testSlug}::${q.id}`;
      if (isCorrect) {
        mistakeList = mistakeList.filter((m) => m?.key !== mistakeKey);
      } else if (!mistakeList.some((m) => m?.key === mistakeKey)) {
        mistakeList.push({
          key: mistakeKey,
          questionId: q.id,
          id: q.id,
          attemptId,
          testSlug,
          testTitle,
          level: q.level,
          prompt: q.passage ? `${q.passage.title}\n\n${q.passage.text}\n\n${q.prompt}` : q.prompt,
          choices: q.choices,
          explanation: q.explanation,
          myWrongAnswer: userAnswerId,
          savedAt: new Date().toISOString(),
        });
      }
    }

    target.setItem('my_mistakes', JSON.stringify(mistakeList.slice(-300)));
  } catch {
    // Non-critical.
  }
}
