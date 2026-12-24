import type { CEFRLevel } from '@/lib/placement';
import {
  CEFR_BAND_THRESHOLDS,
  type AssessmentQuestion,
  type AssessmentSkill,
} from '@/lib/assessment/types';

export const ADAPTIVE_START_THETA = -0.25; // Midpoint of B1 Intermediate
export const ADAPTIVE_MIN_QUESTIONS = 20;
export const ADAPTIVE_MAX_QUESTIONS = 45;
export const ADAPTIVE_TARGET_SE = 0.34;
export const ADAPTIVE_MIN_PER_SKILL = 4;

export type AdaptiveResponse = {
  questionId: string;
  skill: AssessmentSkill;
  level: CEFRLevel;
  difficulty: number;
  discrimination: number;
  isCorrect: boolean;
};

export type AdaptiveAbilityEstimate = {
  theta: number;
  standardError: number;
  estimatedLevel: CEFRLevel;
  confidencePercent: number;
  shouldStop: boolean;
  stopReason: 'min_not_reached' | 'skill_coverage_pending' | 'se_not_reached' | 'confidence_reached' | 'max_reached';
};

/** 2PL IRT probability of a correct response P(correct | theta, a, b). */
export function irtProbability(theta: number, discrimination: number, difficulty: number): number {
  const z = discrimination * (theta - difficulty);
  if (z > 20) return 0.999999;
  if (z < -20) return 0.000001;
  return 1 / (1 + Math.exp(-z));
}

/** Fisher item information I(theta) = a^2 * P * (1 - P). */
export function fisherInformation(theta: number, discrimination: number, difficulty: number): number {
  const p = irtProbability(theta, discrimination, difficulty);
  return discrimination * discrimination * p * (1 - p);
}

/** Map continuous IRT theta to CEFR level A1–C2. */
export function thetaToCefr(theta: number): CEFRLevel {
  for (const band of CEFR_BAND_THRESHOLDS) {
    if (theta >= band.minTheta) return band.level;
  }
  return 'A1';
}

/** Map continuous IRT theta [-2.6, +2.6] to 0–100 psychometric performance index. */
export function thetaToScore100(theta: number): number {
  // Logistic-smoothed linear scale centered at B1/B2 boundary (~55)
  const normalized = (theta + 2.55) / 5.1;
  return Math.max(5, Math.min(100, Math.round(normalized * 100)));
}

/**
 * Expected A Posteriori (EAP) Bayesian ability estimation on a fixed 61-point quadrature grid
 * over [-3.0, +3.0] with Normal(priorMean = -0.25, priorSd = 1.25) prior.
 *
 * Properties:
 * - Guaranteed finite and smooth even on all-correct or all-wrong sequences.
 * - Single responses never trigger erratic multi-level jumps.
 * - Naturally yields posterior Standard Error SE(theta) for stopping decisions.
 */
export function estimateAbilityEAP(
  responses: readonly AdaptiveResponse[],
  options?: {
    priorMean?: number;
    priorSd?: number;
    measuredSkills?: readonly AssessmentSkill[];
    minQuestions?: number;
    maxQuestions?: number;
    targetSe?: number;
  },
): AdaptiveAbilityEstimate {
  const priorMean = options?.priorMean ?? ADAPTIVE_START_THETA;
  const priorSd = options?.priorSd ?? 1.25;
  const minQ = options?.minQuestions ?? ADAPTIVE_MIN_QUESTIONS;
  const maxQ = options?.maxQuestions ?? ADAPTIVE_MAX_QUESTIONS;
  const targetSe = options?.targetSe ?? ADAPTIVE_TARGET_SE;
  const measuredSkills = options?.measuredSkills ?? ['grammar', 'vocabulary', 'reading'];

  if (responses.length === 0) {
    return {
      theta: priorMean,
      standardError: priorSd,
      estimatedLevel: thetaToCefr(priorMean),
      confidencePercent: 10,
      shouldStop: false,
      stopReason: 'min_not_reached',
    };
  }

  const gridCount = 61;
  const minGrid = -3.0;
  const maxGrid = 3.0;
  const step = (maxGrid - minGrid) / (gridCount - 1);

  const logWeights: number[] = [];
  const points: number[] = [];
  let maxLogW = -Infinity;

  for (let i = 0; i < gridCount; i++) {
    const t = minGrid + i * step;
    points.push(t);
    const zPrior = (t - priorMean) / priorSd;
    let logW = -0.5 * zPrior * zPrior;

    for (const r of responses) {
      const p = irtProbability(t, r.discrimination, r.difficulty);
      logW += r.isCorrect ? Math.log(Math.max(1e-9, p)) : Math.log(Math.max(1e-9, 1 - p));
    }

    logWeights.push(logW);
    if (logW > maxLogW) maxLogW = logW;
  }

  let sumW = 0;
  const weights = logWeights.map((lw) => {
    const w = Math.exp(lw - maxLogW);
    sumW += w;
    return w;
  });

  let mean = priorMean;
  let variance = priorSd * priorSd;
  if (sumW > 0) {
    mean = 0;
    for (let i = 0; i < gridCount; i++) {
      mean += (weights[i] / sumW) * points[i];
    }
    variance = 0;
    for (let i = 0; i < gridCount; i++) {
      const diff = points[i] - mean;
      variance += (weights[i] / sumW) * diff * diff;
    }
  }

  const theta = Math.round(mean * 1000) / 1000;
  const standardError = Math.round(Math.sqrt(Math.max(0.01, variance)) * 1000) / 1000;
  const confidencePercent = Math.max(10, Math.min(99, Math.round((1 - Math.min(1, standardError / 1.25)) * 100)));

  // Check multi-skill coverage before allowing early stop
  const skillCounts = new Map<AssessmentSkill, number>();
  for (const r of responses) {
    skillCounts.set(r.skill, (skillCounts.get(r.skill) ?? 0) + 1);
  }
  const hasSkillCoverage = measuredSkills.every(
    (skill) => (skillCounts.get(skill) ?? 0) >= Math.min(ADAPTIVE_MIN_PER_SKILL, Math.floor(minQ / measuredSkills.length)),
  );

  let shouldStop = false;
  let stopReason: AdaptiveAbilityEstimate['stopReason'] = 'min_not_reached';

  if (responses.length >= maxQ) {
    shouldStop = true;
    stopReason = 'max_reached';
  } else if (responses.length < minQ) {
    shouldStop = false;
    stopReason = 'min_not_reached';
  } else if (!hasSkillCoverage) {
    shouldStop = false;
    stopReason = 'skill_coverage_pending';
  } else if (standardError <= targetSe) {
    shouldStop = true;
    stopReason = 'confidence_reached';
  } else {
    shouldStop = false;
    stopReason = 'se_not_reached';
  }

  return {
    theta,
    standardError,
    estimatedLevel: thetaToCefr(theta),
    confidencePercent,
    shouldStop,
    stopReason,
  };
}

const DEFAULT_SKILL_WEIGHTS: Record<AssessmentSkill, number> = {
  grammar: 0.4,
  vocabulary: 0.36,
  reading: 0.24,
  listening: 0.25,
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h = Math.imul(h ^ input.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

/**
 * Selects the next optimal item for the adaptive exam:
 * 1. Balances skill coverage according to target ratios (Grammar / Vocabulary / Reading).
 * 2. Smoothly targets current theta (dampened so no erratic difficulty jumps occur).
 * 3. Uses Fisher Information + top-K randomesque selection for variety.
 * 4. Prioritizes unseen questions across attempts (`previouslySeenIds`).
 */
export function selectNextAdaptiveQuestion(params: {
  bank: readonly AssessmentQuestion[];
  responses: readonly AdaptiveResponse[];
  askedIds: ReadonlySet<string>;
  previouslySeenIds?: ReadonlySet<string>;
  allowedSkills?: readonly AssessmentSkill[];
  sessionSeed: number;
}): { question: AssessmentQuestion | null; estimate: AdaptiveAbilityEstimate } {
  const allowedSkills = params.allowedSkills ?? ['grammar', 'vocabulary', 'reading'];
  const estimate = estimateAbilityEAP(params.responses, { measuredSkills: allowedSkills });

  if (estimate.shouldStop) {
    return { question: null, estimate };
  }

  // Determine which skill is most behind its target ratio
  const totalAsked = params.responses.length;
  const skillCounts = new Map<AssessmentSkill, number>();
  for (const r of params.responses) {
    skillCounts.set(r.skill, (skillCounts.get(r.skill) ?? 0) + 1);
  }

  const totalWeight = allowedSkills.reduce((sum, s) => sum + (DEFAULT_SKILL_WEIGHTS[s] ?? 0.33), 0);
  let targetSkill = allowedSkills[0];
  let maxDeficit = -Infinity;

  // Start item 1 at B1 grammar or vocabulary so the test feels crisp and immediate
  if (totalAsked === 0) {
    targetSkill = allowedSkills.includes('grammar') ? 'grammar' : allowedSkills[0];
  } else {
    for (const skill of allowedSkills) {
      const targetShare = (DEFAULT_SKILL_WEIGHTS[skill] ?? 0.33) / totalWeight;
      const expected = targetShare * (totalAsked + 1);
      const actual = skillCounts.get(skill) ?? 0;
      const deficit = expected - actual;
      if (deficit > maxDeficit) {
        maxDeficit = deficit;
        targetSkill = skill;
      }
    }
  }

  const eligibleAll = params.bank.filter(
    (q) => allowedSkills.includes(q.skill) && !params.askedIds.has(q.id),
  );
  if (!eligibleAll.length) {
    return { question: null, estimate: { ...estimate, shouldStop: true, stopReason: 'max_reached' } };
  }

  const skillPool = eligibleAll.filter((q) => q.skill === targetSkill);
  const pool = skillPool.length ? skillPool : eligibleAll;

  // Prefer questions not seen in previous attempts on this browser
  const seenPrev = params.previouslySeenIds ?? new Set<string>();
  const unseenPool = pool.filter((q) => !seenPrev.has(q.id));
  const candidatePool = unseenPool.length >= 3 ? unseenPool : pool;

  // Smooth target theta: prevent sudden swings beyond +/-0.75 from previous item difficulty
  let targetTheta = estimate.theta;
  if (params.responses.length > 0) {
    const lastDifficulty = params.responses[params.responses.length - 1].difficulty;
    const maxStep = 0.85;
    targetTheta = Math.max(lastDifficulty - maxStep, Math.min(lastDifficulty + maxStep, targetTheta));
  }

  // Score candidates by Fisher Information at targetTheta, with mild diversity penalty on repeated topics
  const recentTopics = new Set(params.responses.slice(-3).map((r) => r.questionId));
  const scored = candidatePool
    .map((q) => {
      const info = fisherInformation(targetTheta, q.discrimination, q.difficulty);
      const proximity = 1 / (1 + Math.abs(q.difficulty - targetTheta));
      const score = info * 0.75 + proximity * 0.25 - (recentTopics.has(q.id) ? 0.5 : 0);
      return { question: q, score };
    })
    .sort((a, b) => b.score - a.score);

  // Randomesque exposure control: pick deterministically-seeded among top 5 candidates
  const topK = Math.min(5, scored.length);
  const pickIndex = hashSeed(`${params.sessionSeed}:${totalAsked}:${targetSkill}`) % topK;
  const chosen = scored[pickIndex]?.question ?? scored[0]?.question ?? null;

  return { question: chosen, estimate };
}
