import { CEFR_LEVELS, type CEFRLevel } from '@/lib/placement';
import {
  CEFR_BAND_THRESHOLDS,
  type AssessmentQuestion,
  type AssessmentSkill,
  type AssessmentTestId,
} from '@/lib/assessment/types';
import {
  estimateAbilityEAP,
  thetaToCefr,
  thetaToScore100,
  type AdaptiveResponse,
} from '@/lib/assessment/adaptive';

export type SkillScoreSummary = {
  skill: AssessmentSkill;
  measured: boolean;
  correct: number;
  incorrect: number;
  unanswered: number;
  total: number;
  accuracyPercent: number | null;
  score100: number | null;
  estimatedLevel: CEFRLevel | null;
};

export type LevelBreakdown = {
  level: CEFRLevel;
  correct: number;
  answered: number;
  total: number;
  percentage: number;
};

export type TopicPerformance = {
  topic: string;
  skill: AssessmentSkill;
  level: CEFRLevel;
  correct: number;
  total: number;
  percentage: number;
};

export type AssessmentEvaluation = {
  reportId: string;
  testId: AssessmentTestId;
  testTitle: string;
  completedAt: number;
  durationSeconds: number;
  isAdaptive: boolean;
  /** Psychometric IRT theta & standard error. */
  theta: number;
  standardError: number;
  confidenceLevel: 'high' | 'medium' | 'low';
  /** CEFR level derived from difficulty-weighted IRT + foundation check (not raw % alone). */
  estimatedLevel: CEFRLevel;
  cefrBandName: string;
  cefrBandNameTr: string;
  /** 0–100 composite performance index weighted by item difficulty & measured skills. */
  performanceScore: number;
  rawAccuracyPercent: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
  /** Only measured skills receive scores; unmeasured skills stay null. */
  measuredSkills: AssessmentSkill[];
  unmeasuredSkills: AssessmentSkill[];
  speakingWritingAssessed: false;
  skillScores: Record<AssessmentSkill, SkillScoreSummary>;
  levelBreakdown: LevelBreakdown[];
  strongTopics: TopicPerformance[];
  weakTopics: TopicPerformance[];
};

const ALL_ASSESSMENT_SKILLS: readonly AssessmentSkill[] = ['grammar', 'vocabulary', 'reading', 'listening'];

export function generateReportId(attemptId: string, completedAt: number): string {
  const datePart = new Date(completedAt).toISOString().slice(0, 10).replace(/-/g, '');
  let hash = 2166136261;
  const seed = `${attemptId}:${completedAt}`;
  for (let i = 0; i < seed.length; i++) {
    hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `EM-${datePart}-${code}`;
}

export function isChoiceCorrect(question: AssessmentQuestion, choiceId?: string): boolean {
  if (!choiceId) return false;
  const selected = question.choices.find(
    (c) => c.id.trim().toUpperCase() === choiceId.trim().toUpperCase(),
  );
  return selected?.isCorrect === true;
}

/**
 * Evaluates any completed EnglishMeter Level Assessment (Quick, Standard, Comprehensive,
 * Skill-based, or Adaptive) using difficulty-weighted 2PL IRT estimation.
 *
 * Key integrity rules:
 * - Never assigns a score or CEFR estimate to unmeasured skills.
 * - Explicitly marks `speakingWritingAssessed: false`.
 * - Accounts for item difficulty, discrimination, unanswered penalty, and lower-level stability
 *   rather than relying on raw accuracy percentage alone.
 */
export function evaluateAssessment(params: {
  attemptId: string;
  testId: AssessmentTestId;
  testTitle: string;
  isAdaptive: boolean;
  questions: readonly AssessmentQuestion[];
  answers: Readonly<Record<string, string>>;
  durationSeconds: number;
  completedAt?: number;
}): AssessmentEvaluation {
  const completedAt = params.completedAt ?? Date.now();
  const questions = params.questions;

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const irtResponses: AdaptiveResponse[] = [];
  const bySkillQuestions = new Map<AssessmentSkill, AssessmentQuestion[]>();
  const topicBuckets = new Map<string, { topic: string; skill: AssessmentSkill; level: CEFRLevel; correct: number; total: number }>();

  for (const q of questions) {
    const list = bySkillQuestions.get(q.skill) ?? [];
    list.push(q);
    bySkillQuestions.set(q.skill, list);

    const chosen = params.answers[q.id];
    const answered = Boolean(chosen);
    const correct = isChoiceCorrect(q, chosen);

    if (!answered) {
      unansweredCount += 1;
    } else if (correct) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
    }

    // Unanswered items in timed assessments count as incorrect in ability estimation
    // so skipping hard questions cannot inflate the CEFR estimate.
    irtResponses.push({
      questionId: q.id,
      skill: q.skill,
      level: q.level,
      difficulty: q.difficulty,
      discrimination: q.discrimination,
      isCorrect: correct,
    });

    const tKey = `${q.skill}::${q.topic}`;
    const bucket = topicBuckets.get(tKey) ?? {
      topic: q.topic,
      skill: q.skill,
      level: q.level,
      correct: 0,
      total: 0,
    };
    bucket.total += 1;
    if (correct) bucket.correct += 1;
    topicBuckets.set(tKey, bucket);
  }

  const measuredSkills = ALL_ASSESSMENT_SKILLS.filter((s) => (bySkillQuestions.get(s)?.length ?? 0) > 0);
  const unmeasuredSkills = ALL_ASSESSMENT_SKILLS.filter((s) => !measuredSkills.includes(s));

  const overallEstimate = estimateAbilityEAP(irtResponses, {
    measuredSkills: measuredSkills.length ? measuredSkills : ['grammar'],
  });

  // Level breakdown across A1–C2
  const levelBreakdown: LevelBreakdown[] = CEFR_LEVELS.map((level) => {
    const group = questions.filter((q) => q.level === level);
    let correct = 0;
    let answered = 0;
    for (const q of group) {
      if (params.answers[q.id]) answered += 1;
      if (isChoiceCorrect(q, params.answers[q.id])) correct += 1;
    }
    return {
      level,
      correct,
      answered,
      total: group.length,
      percentage: group.length > 0 ? Math.round((correct / group.length) * 100) : 0,
    };
  });

  // Foundation stability guard: if a test includes at least 3 A1 items and the user scores < 40% on A1,
  // cap estimated level to A2 max to prevent lucky high-level guesses from overstating CEFR.
  let adjustedTheta = overallEstimate.theta;
  const a1Stats = levelBreakdown.find((b) => b.level === 'A1');
  if (a1Stats && a1Stats.total >= 3 && a1Stats.percentage < 40) {
    adjustedTheta = Math.min(adjustedTheta, -0.8);
  }

  // If almost nothing was answered (< 5 answered items), keep estimate conservative at A1 and low confidence
  const totalAnswered = correctCount + incorrectCount;
  if (totalAnswered < 5) {
    adjustedTheta = Math.min(adjustedTheta, -1.8);
  }

  const estimatedLevel = thetaToCefr(adjustedTheta);
  const bandInfo = CEFR_BAND_THRESHOLDS.find((b) => b.level === estimatedLevel) ?? CEFR_BAND_THRESHOLDS[CEFR_BAND_THRESHOLDS.length - 1];

  // Weighted composite performance score (0-100):
  // 75% difficulty-calibrated IRT index + 25% difficulty-weighted item mastery
  let maxWeighted = 0;
  let earnedWeighted = 0;
  for (const r of irtResponses) {
    // Harder items carry higher weight (1.0 at A1 up to 2.2 at C2)
    const itemWeight = 1 + Math.max(0, (r.difficulty + 2.2) / 3.7);
    maxWeighted += itemWeight;
    if (r.isCorrect) earnedWeighted += itemWeight;
  }
  const weightedMastery100 = maxWeighted > 0 ? (earnedWeighted / maxWeighted) * 100 : 0;
  const irtIndex100 = thetaToScore100(adjustedTheta);
  const rawScore100 = totalAnswered === 0 ? 0 : Math.round(irtIndex100 * 0.72 + weightedMastery100 * 0.28);
  const performanceScore = Math.max(0, Math.min(100, rawScore100));

  // Per-skill summaries — STRICTLY null for unmeasured skills
  const skillScores = {} as Record<AssessmentSkill, SkillScoreSummary>;
  for (const skill of ALL_ASSESSMENT_SKILLS) {
    const group = bySkillQuestions.get(skill) ?? [];
    if (group.length === 0) {
      skillScores[skill] = {
        skill,
        measured: false,
        correct: 0,
        incorrect: 0,
        unanswered: 0,
        total: 0,
        accuracyPercent: null,
        score100: null,
        estimatedLevel: null,
      };
      continue;
    }

    let sCorrect = 0;
    let sIncorrect = 0;
    let sUnanswered = 0;
    const sResponses: AdaptiveResponse[] = [];
    for (const q of group) {
      const ans = params.answers[q.id];
      const ok = isChoiceCorrect(q, ans);
      if (!ans) sUnanswered += 1;
      else if (ok) sCorrect += 1;
      else sIncorrect += 1;
      sResponses.push({
        questionId: q.id,
        skill: q.skill,
        level: q.level,
        difficulty: q.difficulty,
        discrimination: q.discrimination,
        isCorrect: ok,
      });
    }
    const sEstimate = estimateAbilityEAP(sResponses, { measuredSkills: [skill] });
    const sAcc = Math.round((sCorrect / group.length) * 100);
    const sIrt = thetaToScore100(sEstimate.theta);
    const sScore = sCorrect + sIncorrect === 0 ? 0 : Math.round(sIrt * 0.65 + sAcc * 0.35);

    skillScores[skill] = {
      skill,
      measured: true,
      correct: sCorrect,
      incorrect: sIncorrect,
      unanswered: sUnanswered,
      total: group.length,
      accuracyPercent: sAcc,
      score100: Math.max(0, Math.min(100, sScore)),
      estimatedLevel: thetaToCefr(sEstimate.theta),
    };
  }

  const allTopics: TopicPerformance[] = Array.from(topicBuckets.values()).map((b) => ({
    ...b,
    percentage: Math.round((b.correct / b.total) * 100),
  }));

  const strongTopics = allTopics
    .filter((t) => t.percentage >= 75)
    .sort((a, b) => b.percentage - a.percentage || b.total - a.total)
    .slice(0, 6);

  const weakTopics = allTopics
    .filter((t) => t.percentage < 70)
    .sort((a, b) => a.percentage - b.percentage || b.total - a.total)
    .slice(0, 6);

  const confidenceLevel: AssessmentEvaluation['confidenceLevel'] =
    totalAnswered < 12
      ? 'low'
      : overallEstimate.standardError <= 0.38
        ? 'high'
        : overallEstimate.standardError <= 0.55
          ? 'medium'
          : 'low';

  return {
    reportId: generateReportId(params.attemptId, completedAt),
    testId: params.testId,
    testTitle: params.testTitle,
    completedAt,
    durationSeconds: Math.max(0, Math.round(params.durationSeconds)),
    isAdaptive: params.isAdaptive,
    theta: Math.round(adjustedTheta * 1000) / 1000,
    standardError: overallEstimate.standardError,
    confidenceLevel,
    estimatedLevel,
    cefrBandName: bandInfo.name,
    cefrBandNameTr: bandInfo.nameTr,
    performanceScore,
    rawAccuracyPercent: questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0,
    correctCount,
    incorrectCount,
    unansweredCount,
    totalQuestions: questions.length,
    measuredSkills,
    unmeasuredSkills,
    speakingWritingAssessed: false,
    skillScores,
    levelBreakdown,
    strongTopics,
    weakTopics,
  };
}
