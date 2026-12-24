import { CEFR_LEVELS, type CEFRLevel } from '@/lib/placement';
import { a1Questions } from '@/data/levels/a1_questions';
import { a2Questions } from '@/data/levels/a2_questions';
import { b1Questions } from '@/data/levels/b1_questions';
import { b2Questions } from '@/data/levels/b2_questions';
import { c1Questions } from '@/data/levels/c1_questions';
import { c2Questions } from '@/data/levels/c2_questions';
import { CHALLENGE_GRAMMAR } from '@/data/challenge/grammar';
import { CHALLENGE_VOCABULARY } from '@/data/challenge/vocabulary';
import { CHALLENGE_READING } from '@/data/challenge/reading';
import { PRACTICE_TESTS } from '@/lib/practice-catalog';
import levelBankJson from '@/data/english_test_questions.json';
import vocabBankJson from '@/data/vocabulary_b1_c1_test.json';
import grammarTopicsJson from '@/data/grammar_topic_tests.json';
import ydsReadingJson from '@/data/yds_reading.json';
import { C2_READING_PASSAGES, C2_READING_QUESTIONS } from '@/data/assessment/c2_reading';
import { ASSESSMENT_SUPPLEMENT_BANK } from '@/data/assessment/c2_supplement';
import { LISTENING_BANK } from '@/data/assessment/listening_bank';
import {
  ASSESSMENT_SPECS,
  LEVEL_DIFFICULTY_BASE,
  type AssessmentPassage,
  type AssessmentQuestion,
  type AssessmentSkill,
  type AssessmentTestId,
  getAssessmentSpec,
} from '@/lib/assessment/types';
import { calibrateItemParameters, type ItemCalibrationRecord } from '@/lib/assessment/calibration';

export const BANK_TARGET_PER_LEVEL: Record<AssessmentSkill, number> = {
  grammar: 200,
  vocabulary: 200,
  reading: 100,
  listening: 100,
};

export const BANK_TOTAL_TARGET = 3600;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h = Math.imul(h ^ input.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  const rand = createRng(seed);
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizePromptKey(prompt: string, passageTitle?: string): string {
  const combined = `${passageTitle ?? ''} ${prompt}`;
  return combined
    .toLowerCase()
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function normalizeLevel(raw?: string): CEFRLevel | null {
  if (!raw) return null;
  const upper = raw.trim().toUpperCase();
  return (CEFR_LEVELS as readonly string[]).includes(upper) ? (upper as CEFRLevel) : null;
}

function humanizeTopic(raw?: string, fallback = 'General English'): string {
  if (!raw || !raw.trim()) return fallback;
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

function deriveDifficulty(level: CEFRLevel, id: string): number {
  const base = LEVEL_DIFFICULTY_BASE[level];
  // Small deterministic within-level spread [-0.22, +0.22] so adaptive IRT can fine-tune within a band.
  const jitter = ((hashString(id) % 45) - 22) / 100;
  return Math.round((base + jitter) * 100) / 100;
}

function deriveDiscrimination(skill: AssessmentSkill, id: string): number {
  const base = skill === 'reading' || skill === 'listening' ? 1.15 : 1.25;
  const jitter = ((hashString(`disc:${id}`) % 25) - 12) / 100;
  return Math.round((base + jitter) * 100) / 100;
}

function makeChoices(
  rawOptions: readonly { text: string; isCorrect: boolean }[],
  seedKey: string,
): AssessmentQuestion['choices'] | null {
  const cleaned: { text: string; isCorrect: boolean }[] = [];
  const seenText = new Set<string>();

  for (const opt of rawOptions) {
    const text = String(opt.text ?? '').trim();
    if (!text) return null;
    const lower = text.toLowerCase();
    if (seenText.has(lower)) continue;
    seenText.add(lower);
    cleaned.push({ text, isCorrect: Boolean(opt.isCorrect) });
  }

  if (cleaned.length < 2) return null;
  if (cleaned.filter((c) => c.isCorrect).length !== 1) return null;

  return shuffleWithSeed(cleaned, hashString(seedKey)).map((choice, idx) => ({
    id: String.fromCharCode(65 + idx),
    text: choice.text,
    isCorrect: choice.isCorrect,
  }));
}

let cachedBank: readonly AssessmentQuestion[] | null = null;

function buildUnifiedBank(): readonly AssessmentQuestion[] {
  const items: AssessmentQuestion[] = [];
  const seenIds = new Set<string>();
  const seenPromptKeys = new Set<string>();

  const pushItem = (candidate: Omit<AssessmentQuestion, 'difficulty' | 'discrimination'>) => {
    const prompt = candidate.prompt.trim();
    if (!prompt || candidate.choices.length < 2) return;
    if (candidate.choices.filter((c) => c.isCorrect).length !== 1) return;
    if (seenIds.has(candidate.id)) return;

    const promptKey = normalizePromptKey(prompt, candidate.passage?.title ?? candidate.audio?.title);
    if (!promptKey || seenPromptKeys.has(promptKey)) return;

    seenIds.add(candidate.id);
    seenPromptKeys.add(promptKey);

    items.push({
      ...candidate,
      prompt,
      difficulty: deriveDifficulty(candidate.level, candidate.id),
      discrimination: deriveDiscrimination(candidate.skill, candidate.id),
    });
  };

  // 1. Curated supplemental & C2 banks + Listening bank (added first for priority quality)
  for (const item of ASSESSMENT_SUPPLEMENT_BANK) {
    const choices = makeChoices(
      item.options.map((text, idx) => ({ text, isCorrect: idx === item.correctIndex })),
      item.id,
    );
    if (!choices) continue;
    pushItem({
      id: item.id,
      skill: item.skill,
      level: item.level,
      topic: item.topic,
      prompt: item.prompt,
      choices,
      explanation: item.explanation,
      source: 'assessment-curated',
    });
  }

  const c2PassageMap = new Map<string, AssessmentPassage>(C2_READING_PASSAGES.map((p) => [p.id, p]));
  for (const item of C2_READING_QUESTIONS) {
    const passage = c2PassageMap.get(item.passageId);
    const choices = makeChoices(
      item.options.map((text, idx) => ({ text, isCorrect: idx === item.correctIndex })),
      item.id,
    );
    if (!passage || !choices) continue;
    pushItem({
      id: item.id,
      skill: 'reading',
      level: 'C2',
      topic: item.topic,
      prompt: item.prompt,
      passage,
      choices,
      explanation: item.explanation,
      source: 'assessment-c2-reading',
    });
  }

  for (const item of LISTENING_BANK) {
    const choices = makeChoices(
      item.options.map((text, idx) => ({ text, isCorrect: idx === item.correctIndex })),
      item.id,
    );
    if (!choices) continue;
    pushItem({
      id: item.id,
      skill: 'listening',
      level: item.level,
      topic: item.topic,
      prompt: item.prompt,
      audio: item.audio,
      choices,
      explanation: item.explanation,
      source: 'assessment-listening',
    });
  }

  // 2. Level curriculum questions (A1–C2, 1,340 verified grammar items with topic tags)
  const levelSources = [
    ...a1Questions,
    ...a2Questions,
    ...b1Questions,
    ...b2Questions,
    ...c1Questions,
    ...c2Questions,
  ];
  for (const q of levelSources) {
    const level = normalizeLevel(q.level);
    if (!level) continue;
    const id = `cur-${q.id}`;
    const choices = makeChoices(
      q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex })),
      id,
    );
    if (!choices) continue;
    pushItem({
      id,
      skill: 'grammar',
      level,
      topic: humanizeTopic(q.topic, 'Grammar'),
      prompt: q.question,
      choices,
      explanation: q.explanation,
      source: `levels-${level.toLowerCase()}`,
    });
  }

  // 3. Challenge banks (Grammar, Vocabulary, Reading A1–C1)
  for (const q of CHALLENGE_GRAMMAR) {
    const level = normalizeLevel(q.level);
    if (!level) continue;
    const id = `ch-${q.id}`;
    const choices = makeChoices(
      q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer })),
      id,
    );
    if (!choices) continue;
    pushItem({
      id,
      skill: 'grammar',
      level,
      topic: 'Core Grammar Structures',
      prompt: q.prompt,
      choices,
      explanation: q.explanation,
      source: 'challenge-grammar',
    });
  }

  for (const q of CHALLENGE_VOCABULARY) {
    const level = normalizeLevel(q.level);
    if (!level) continue;
    const id = `ch-${q.id}`;
    const choices = makeChoices(
      q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer })),
      id,
    );
    if (!choices) continue;
    pushItem({
      id,
      skill: 'vocabulary',
      level,
      topic: 'Contextual Vocabulary',
      prompt: q.prompt,
      choices,
      explanation: q.explanation,
      source: 'challenge-vocabulary',
    });
  }

  for (const q of CHALLENGE_READING) {
    const level = normalizeLevel(q.level);
    if (!level) continue;
    const id = `ch-${q.id}`;
    const choices = makeChoices(
      q.options.map((text, idx) => ({ text, isCorrect: idx === q.answer })),
      id,
    );
    if (!choices) continue;
    pushItem({
      id,
      skill: 'reading',
      level,
      topic: 'Reading Comprehension',
      prompt: q.prompt,
      passage: q.passage
        ? { id: q.passage.id || `${id}-p`, title: q.passage.title || 'Reading Passage', text: q.passage.text }
        : undefined,
      choices,
      explanation: q.explanation,
      source: 'challenge-reading',
    });
  }

  // 4. Practice catalog (Reading, Thematic Vocabulary, Word Formation, Business, Cambridge, IELTS, TOEIC)
  for (const test of PRACTICE_TESTS) {
    if (test.category === 'kids') continue;
    const level = normalizeLevel(test.level);
    if (!level) continue;

    let skill: AssessmentSkill;
    if (test.category === 'reading' || test.category === 'toeic-reading') {
      skill = 'reading';
    } else if (
      test.category === 'vocabulary' ||
      test.category === 'word-formation' ||
      test.category === 'business-english'
    ) {
      skill = 'vocabulary';
    } else {
      skill = 'grammar';
    }

    const passageById = new Map((test.passages ?? []).map((p) => [p.id, p]));
    const topicLabel = test.title.replace(/^[A-C][12]\s+/i, '').trim() || humanizeTopic(test.category);

    for (const q of test.questions) {
      const id = `prac-${test.category}-${q.id}`;
      const choices = makeChoices(
        q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex })),
        id,
      );
      if (!choices) continue;
      const passage = q.passageId ? passageById.get(q.passageId) : undefined;
      pushItem({
        id,
        skill,
        level,
        topic: topicLabel,
        prompt: q.prompt,
        passage,
        choices,
        explanation: q.explanation,
        source: `practice-${test.category}`,
      });
    }
  }

  // 5. Vocabulary B1–C2 JSON bank
  (vocabBankJson as Array<{ level?: string; prompt?: string; choices?: { text: string; isCorrect?: boolean }[]; explanation?: string }>).forEach((q, idx) => {
    const level = normalizeLevel(q.level);
    if (!level || !q.prompt || !Array.isArray(q.choices)) return;
    const id = `vb-${level.toLowerCase()}-${idx + 1}`;
    const choices = makeChoices(
      q.choices.map((c) => ({ text: c.text, isCorrect: c.isCorrect === true })),
      id,
    );
    if (!choices) return;
    pushItem({
      id,
      skill: 'vocabulary',
      level,
      topic: `${level} Lexical Range`,
      prompt: q.prompt,
      choices,
      explanation: q.explanation?.trim() || 'Review the sentence context to confirm the precise meaning and collocation.',
      source: 'vocabulary-b1-c1-json',
    });
  });

  // 6. Grammar Topic Tests JSON (C1)
  (grammarTopicsJson as Array<{ level?: string; tags?: string[]; prompt?: string; A?: string; B?: string; C?: string; D?: string; correct?: string; explanation?: string }>).forEach((q, idx) => {
    const level = normalizeLevel(q.level) ?? 'C1';
    if (!q.prompt || !q.correct) return;
    const id = `gt-${idx + 1}`;
    const correctKey = q.correct.trim().toUpperCase();
    const rawOpts = (['A', 'B', 'C', 'D'] as const)
      .filter((k) => Boolean(q[k]))
      .map((k) => ({ text: String(q[k]), isCorrect: k === correctKey }));
    const choices = makeChoices(rawOpts, id);
    if (!choices) return;
    pushItem({
      id,
      skill: 'grammar',
      level,
      topic: humanizeTopic(q.tags?.[0], 'Advanced Grammar'),
      prompt: q.prompt,
      choices,
      explanation: q.explanation?.trim() || 'Check how tense, agreement, and clause structure align in this sentence.',
      source: 'grammar-topic-json',
    });
  });

  // 7. Existing english_test_questions.json (350 verified A1–C2 items)
  (levelBankJson as Array<{ level?: string; prompt?: string; choices?: { text: string; isCorrect?: boolean }[]; explanation?: string }>).forEach((q, idx) => {
    const level = normalizeLevel(q.level);
    if (!level || !q.prompt || !Array.isArray(q.choices)) return;
    const id = `pl-${level.toLowerCase()}-${idx + 1}`;
    const choices = makeChoices(
      q.choices.map((c) => ({ text: c.text, isCorrect: c.isCorrect === true })),
      id,
    );
    if (!choices) return;
    // Heuristic classification for mixed placement items: meaning/synonym/phrasal items -> vocabulary, structural items -> grammar.
    const isVocab = /\b(meaning|synonym|opposite|closest in meaning|collocation|idiom|vocabulary|word best fits)\b/i.test(
      `${q.prompt} ${q.explanation ?? ''}`,
    );
    pushItem({
      id,
      skill: isVocab ? 'vocabulary' : 'grammar',
      level,
      topic: isVocab ? 'Vocabulary & Usage' : `${level} Grammar Foundations`,
      prompt: q.prompt,
      choices,
      explanation: q.explanation?.trim() || 'Review the sentence structure and context.',
      source: 'english-test-questions-json',
    });
  });

  // 8. YDS Reading passages (40 academic C1/C2 reading questions)
  (ydsReadingJson as Array<{ passageId?: number | string; title?: string; text?: string; questions?: Array<{ prompt: string; A?: string; B?: string; C?: string; D?: string; E?: string; correct: string; explanation?: string }> }>).forEach((passage, pIdx) => {
    if (!passage.text || !Array.isArray(passage.questions)) return;
    const level: CEFRLevel = pIdx % 2 === 0 ? 'C1' : 'C2';
    const passageObj: AssessmentPassage = {
      id: `yds-r-p-${passage.passageId ?? pIdx + 1}`,
      title: passage.title?.trim() || `Academic Reading Passage ${pIdx + 1}`,
      text: passage.text.trim(),
    };
    passage.questions.forEach((q, qIdx) => {
      const id = `ydsr-${pIdx + 1}-${qIdx + 1}`;
      const correctKey = String(q.correct || '').trim().toUpperCase();
      const rawOpts = (['A', 'B', 'C', 'D', 'E'] as const)
        .filter((k) => Boolean(q[k]))
        .map((k) => ({ text: String(q[k]), isCorrect: k === correctKey }));
      const choices = makeChoices(rawOpts, id);
      if (!choices) return;
      pushItem({
        id,
        skill: 'reading',
        level,
        topic: 'Academic Reading Comprehension',
        prompt: q.prompt,
        passage: passageObj,
        choices,
        explanation: q.explanation?.trim() || 'Refer back to the supporting detail in the passage.',
        source: 'yds-reading-json',
      });
    });
  });

  return items;
}

export function getAssessmentBank(
  calibration?: Readonly<Record<string, ItemCalibrationRecord>>,
): readonly AssessmentQuestion[] {
  if (!cachedBank) {
    cachedBank = buildUnifiedBank();
  }
  if (!calibration || Object.keys(calibration).length === 0) {
    return cachedBank;
  }
  return cachedBank.map((item) => {
    const rec = calibration[item.id];
    if (!rec) return item;
    const updated = calibrateItemParameters(item.difficulty, item.discrimination, rec);
    return {
      ...item,
      difficulty: updated.difficulty,
      discrimination: updated.discrimination,
    };
  });
}

export type BankCoverageStats = {
  totalVerified: number;
  targetTotal: number;
  byLevel: Record<CEFRLevel, Record<AssessmentSkill, number> & { total: number }>;
  bySkill: Record<AssessmentSkill, number>;
};

export function getAssessmentBankStats(): BankCoverageStats {
  const bank = getAssessmentBank();
  const byLevel = Object.fromEntries(
    CEFR_LEVELS.map((level) => [
      level,
      { grammar: 0, vocabulary: 0, reading: 0, listening: 0, total: 0 },
    ]),
  ) as BankCoverageStats['byLevel'];
  const bySkill: Record<AssessmentSkill, number> = {
    grammar: 0,
    vocabulary: 0,
    reading: 0,
    listening: 0,
  };

  for (const item of bank) {
    byLevel[item.level][item.skill] += 1;
    byLevel[item.level].total += 1;
    bySkill[item.skill] += 1;
  }

  return {
    totalVerified: bank.length,
    targetTotal: BANK_TOTAL_TARGET,
    byLevel,
    bySkill,
  };
}

function distributeAcrossLevels(total: number): Record<CEFRLevel, number> {
  const base = Math.floor(total / CEFR_LEVELS.length);
  const remainder = total % CEFR_LEVELS.length;
  // Center remainder around B1, B2, A2, C1, A1, C2 for balanced mid-band discrimination
  const order: CEFRLevel[] = ['B1', 'B2', 'A2', 'C1', 'A1', 'C2'];
  const quotas = Object.fromEntries(CEFR_LEVELS.map((l) => [l, base])) as Record<CEFRLevel, number>;
  for (let i = 0; i < remainder; i++) {
    quotas[order[i]] += 1;
  }
  return quotas;
}

function pickFromPool(
  pool: readonly AssessmentQuestion[],
  count: number,
  seed: number,
  excludeIds: ReadonlySet<string>,
  usedIds: Set<string>,
): AssessmentQuestion[] {
  const available = pool.filter((q) => !usedIds.has(q.id));
  const unseen = shuffleWithSeed(
    available.filter((q) => !excludeIds.has(q.id)),
    seed,
  );
  const seen = shuffleWithSeed(
    available.filter((q) => excludeIds.has(q.id)),
    seed ^ 0x9e3779b9,
  );
  const picked = [...unseen, ...seen].slice(0, count);
  for (const q of picked) usedIds.add(q.id);
  return picked;
}

/**
 * Selects a balanced, non-repeating question paper for any fixed assessment type.
 * Honors previously seen item IDs so retakes show fresh items whenever available.
 */
export function buildAssessmentPaper(
  testId: Exclude<AssessmentTestId, 'adaptive'>,
  options?: {
    seed?: number;
    excludeIds?: ReadonlySet<string>;
    calibration?: Readonly<Record<string, ItemCalibrationRecord>>;
  },
): AssessmentQuestion[] {
  const spec = getAssessmentSpec(testId);
  if (!spec) throw new Error(`Unknown assessment type: ${testId}`);

  const bank = getAssessmentBank(options?.calibration);
  const seed = options?.seed ?? (Date.now() & 0xffffffff);
  const excludeIds = options?.excludeIds ?? new Set<string>();
  const usedIds = new Set<string>();
  const selected: AssessmentQuestion[] = [];

  if (spec.skills.length === 1) {
    const skill = spec.skills[0];
    const quotas = distributeAcrossLevels(spec.questionCount);
    for (const [idx, level] of CEFR_LEVELS.entries()) {
      const pool = bank.filter((q) => q.skill === skill && q.level === level);
      selected.push(...pickFromPool(pool, quotas[level], seed + idx * 97, excludeIds, usedIds));
    }
    // Top up if any level pool had fewer items than quota
    if (selected.length < spec.questionCount) {
      const remaining = spec.questionCount - selected.length;
      const fallbackPool = bank.filter((q) => q.skill === skill && !usedIds.has(q.id));
      selected.push(...pickFromPool(fallbackPool, remaining, seed + 7919, excludeIds, usedIds));
    }
  } else {
    // Multi-skill balanced paper (Quick 25, Standard 50, Comprehensive 100)
    // Target skill split: 40% Grammar, 36% Vocabulary, 24% Reading
    const grammarCount = Math.round(spec.questionCount * 0.4);
    const vocabCount = Math.round(spec.questionCount * 0.36);
    const readingCount = spec.questionCount - grammarCount - vocabCount;
    const skillTargets: Array<[AssessmentSkill, number]> = [
      ['grammar', grammarCount],
      ['vocabulary', vocabCount],
      ['reading', readingCount],
    ];

    for (const [sIdx, [skill, target]] of skillTargets.entries()) {
      const quotas = distributeAcrossLevels(target);
      const pickedForSkill: AssessmentQuestion[] = [];
      for (const [lIdx, level] of CEFR_LEVELS.entries()) {
        const pool = bank.filter((q) => q.skill === skill && q.level === level);
        pickedForSkill.push(
          ...pickFromPool(pool, quotas[level], seed + sIdx * 1009 + lIdx * 131, excludeIds, usedIds),
        );
      }
      if (pickedForSkill.length < target) {
        const fallback = bank.filter((q) => q.skill === skill && !usedIds.has(q.id));
        pickedForSkill.push(
          ...pickFromPool(fallback, target - pickedForSkill.length, seed + sIdx * 3137, excludeIds, usedIds),
        );
      }
      selected.push(...pickedForSkill);
    }
  }

  // Group reading questions sharing the same passage together while gently progressing A1 -> C2
  const levelOrder = new Map<CEFRLevel, number>(CEFR_LEVELS.map((l, i) => [l, i]));
  const nonReading = selected.filter((q) => q.skill !== 'reading');
  const reading = selected.filter((q) => q.skill === 'reading');

  // Interleave Grammar & Vocabulary progressively by CEFR level, then present Reading passages cleanly
  nonReading.sort((a, b) => {
    const levelDiff = (levelOrder.get(a.level) ?? 0) - (levelOrder.get(b.level) ?? 0);
    if (levelDiff !== 0) return levelDiff;
    return hashString(`${seed}:${a.id}`) - hashString(`${seed}:${b.id}`);
  });
  reading.sort((a, b) => {
    const levelDiff = (levelOrder.get(a.level) ?? 0) - (levelOrder.get(b.level) ?? 0);
    if (levelDiff !== 0) return levelDiff;
    return (a.passage?.id ?? a.id).localeCompare(b.passage?.id ?? b.id);
  });

  // Shuffle choices per session so answer letters are fresh on each attempt
  return [...nonReading, ...reading].slice(0, spec.questionCount).map((q, idx) => ({
    ...q,
    choices: shuffleWithSeed(q.choices, seed + idx * 37).map((c, cIdx) => ({
      ...c,
      id: String.fromCharCode(65 + cIdx),
    })),
  }));
}

export { ASSESSMENT_SPECS };
