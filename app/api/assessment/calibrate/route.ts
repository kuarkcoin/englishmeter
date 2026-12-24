import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type AggregateRow = {
  attempts: number;
  correct: number;
  sumThetaCorrect: number;
  sumThetaIncorrect: number;
  updatedAt: number;
};

// Bounded anonymous in-memory calibration buffer (no PII, no user IDs, no IP logging).
const aggregates = new Map<string, AggregateRow>();
const MAX_TRACKED_ITEMS = 5000;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const responses = Array.isArray(body?.responses) ? body.responses : [];
    if (!responses.length || responses.length > 150) {
      return NextResponse.json({ ok: false, error: 'Invalid batch size' }, { status: 400 });
    }

    const now = Date.now();
    let accepted = 0;

    for (const entry of responses) {
      const itemId = typeof entry?.itemId === 'string' && /^[a-z0-9_-]{2,80}$/i.test(entry.itemId)
        ? entry.itemId
        : null;
      const isCorrect = typeof entry?.isCorrect === 'boolean' ? entry.isCorrect : null;
      const theta = typeof entry?.theta === 'number' && Number.isFinite(entry.theta)
        ? Math.max(-3.5, Math.min(3.5, entry.theta))
        : null;

      if (!itemId || isCorrect === null || theta === null) continue;

      if (!aggregates.has(itemId) && aggregates.size >= MAX_TRACKED_ITEMS) {
        const oldestKey = aggregates.keys().next().value;
        if (oldestKey) aggregates.delete(oldestKey);
      }

      const prev = aggregates.get(itemId) ?? {
        attempts: 0,
        correct: 0,
        sumThetaCorrect: 0,
        sumThetaIncorrect: 0,
        updatedAt: now,
      };
      aggregates.set(itemId, {
        attempts: prev.attempts + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        sumThetaCorrect: prev.sumThetaCorrect + (isCorrect ? theta : 0),
        sumThetaIncorrect: prev.sumThetaIncorrect + (isCorrect ? 0 : theta),
        updatedAt: now,
      });
      accepted += 1;
    }

    return NextResponse.json({ ok: true, accepted });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid payload' }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    trackedItems: aggregates.size,
  });
}
