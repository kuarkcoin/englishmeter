/**
 * Anonymous item calibration store (no PII, no user identifiers, no free-text answers).
 * Tracks item response counts and average examinee ability (theta) so item difficulty (b)
 * and discrimination (a) can be empirically refined over time.
 */

export const ITEM_CALIBRATION_STORAGE_KEY = 'em_item_calibration_v1';

export type ItemCalibrationRecord = {
  itemId: string;
  attempts: number;
  correct: number;
  sumThetaCorrect: number;
  sumThetaIncorrect: number;
  updatedAt: number;
};

export type CalibratedItemParameters = {
  difficulty: number;
  discrimination: number;
  sampleSize: number;
};

type BrowserStorage = Pick<Storage, 'getItem' | 'setItem'>;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function readCalibrationStore(storage?: BrowserStorage): Record<string, ItemCalibrationRecord> {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!target) return {};
    const parsed = JSON.parse(target.getItem(ITEM_CALIBRATION_STORAGE_KEY) || '{}');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, ItemCalibrationRecord> = {};
    for (const [id, rec] of Object.entries(parsed as Record<string, any>)) {
      if (
        typeof id === 'string' &&
        rec &&
        typeof rec === 'object' &&
        Number.isSafeInteger(rec.attempts) &&
        rec.attempts > 0 &&
        Number.isSafeInteger(rec.correct) &&
        rec.correct >= 0 &&
        rec.correct <= rec.attempts &&
        Number.isFinite(rec.sumThetaCorrect) &&
        Number.isFinite(rec.sumThetaIncorrect)
      ) {
        out[id] = {
          itemId: id,
          attempts: rec.attempts,
          correct: rec.correct,
          sumThetaCorrect: rec.sumThetaCorrect,
          sumThetaIncorrect: rec.sumThetaIncorrect,
          updatedAt: Number.isFinite(rec.updatedAt) ? rec.updatedAt : Date.now(),
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function recordAnonymousItemResponses(
  responses: readonly { itemId: string; isCorrect: boolean; estimatedTheta: number }[],
  storage?: BrowserStorage,
): Record<string, ItemCalibrationRecord> {
  const store = readCalibrationStore(storage);
  const now = Date.now();

  for (const item of responses) {
    if (!item.itemId || !Number.isFinite(item.estimatedTheta)) continue;
    const prev = store[item.itemId] ?? {
      itemId: item.itemId,
      attempts: 0,
      correct: 0,
      sumThetaCorrect: 0,
      sumThetaIncorrect: 0,
      updatedAt: now,
    };
    store[item.itemId] = {
      itemId: item.itemId,
      attempts: prev.attempts + 1,
      correct: prev.correct + (item.isCorrect ? 1 : 0),
      sumThetaCorrect: prev.sumThetaCorrect + (item.isCorrect ? item.estimatedTheta : 0),
      sumThetaIncorrect: prev.sumThetaIncorrect + (item.isCorrect ? 0 : item.estimatedTheta),
      updatedAt: now,
    };
  }

  // Bound local storage footprint to 600 most recently updated items.
  const trimmedEntries = Object.entries(store)
    .sort((a, b) => b[1].updatedAt - a[1].updatedAt)
    .slice(0, 600);
  const nextStore = Object.fromEntries(trimmedEntries);

  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    target?.setItem(ITEM_CALIBRATION_STORAGE_KEY, JSON.stringify(nextStore));
  } catch {
    // Storage failures never interrupt assessment completion.
  }

  return nextStore;
}

/**
 * Empirical Bayes shrinkage update for IRT 2PL (difficulty b, discrimination a).
 * Requires at least 10 anonymous responses before drifting meaningfully from anchor priors.
 */
export function calibrateItemParameters(
  priorDifficulty: number,
  priorDiscrimination: number,
  record?: ItemCalibrationRecord,
): CalibratedItemParameters {
  if (!record || record.attempts < 5) {
    return {
      difficulty: priorDifficulty,
      discrimination: priorDiscrimination,
      sampleSize: record?.attempts ?? 0,
    };
  }

  // Smooth p-value with Beta(2, 2) prior to avoid logit infinities at 0% or 100%.
  const smoothedP = (record.correct + 2) / (record.attempts + 4);
  const meanTheta = (record.sumThetaCorrect + record.sumThetaIncorrect) / record.attempts;
  const empiricalDifficulty = meanTheta - Math.log(smoothedP / (1 - smoothedP));

  // Weight grows smoothly from 0 -> 0.7 as sample size increases (prior strength = 25).
  const weight = Math.min(0.7, record.attempts / (record.attempts + 25));
  const difficulty = clamp(priorDifficulty * (1 - weight) + empiricalDifficulty * weight, -2.8, 2.8);

  let discrimination = priorDiscrimination;
  const incorrectCount = record.attempts - record.correct;
  if (record.correct >= 3 && incorrectCount >= 3) {
    const meanCorrect = record.sumThetaCorrect / record.correct;
    const meanIncorrect = record.sumThetaIncorrect / incorrectCount;
    const separation = meanCorrect - meanIncorrect;
    // Higher positive theta separation between right and wrong examinees indicates higher discrimination.
    const empiricalA = clamp(0.65 + separation * 0.45, 0.5, 2.0);
    discrimination = clamp(priorDiscrimination * (1 - weight) + empiricalA * weight, 0.5, 2.0);
  }

  return {
    difficulty: Math.round(difficulty * 1000) / 1000,
    discrimination: Math.round(discrimination * 1000) / 1000,
    sampleSize: record.attempts,
  };
}

/** Fire-and-forget anonymous telemetry beacon to calibration API (best-effort, non-blocking). */
export function submitAnonymousCalibrationBeacon(
  responses: readonly { itemId: string; isCorrect: boolean; estimatedTheta: number }[],
): void {
  if (typeof window === 'undefined' || !responses.length) return;
  try {
    const payload = JSON.stringify({
      responses: responses.slice(0, 120).map((r) => ({
        itemId: r.itemId,
        isCorrect: Boolean(r.isCorrect),
        theta: Math.round(r.estimatedTheta * 100) / 100,
      })),
    });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/assessment/calibrate', blob);
    } else {
      void fetch('/api/assessment/calibrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Non-critical telemetry.
  }
}
