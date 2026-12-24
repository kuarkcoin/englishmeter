import { a1Questions } from '@/data/levels/a1_questions';
import { kidsTests } from '@/data/practice/kids';
import { thematicVocabularyTests } from '@/data/practice/thematic-vocabulary';
import dailyVerbsRaw from '@/data/daily_verbs.json';
import type { QuestionCategory, QuestQuestion } from './types';

interface DailyVerbEntry {
  word: string;
  meaning: string;
  sentenceEn?: string;
  sentenceTr?: string;
}

const DAILY_VERBS: DailyVerbEntry[] = Array.isArray(dailyVerbsRaw)
  ? (dailyVerbsRaw as DailyVerbEntry[]).filter(
      (item) =>
        typeof item?.word === 'string' &&
        item.word.trim().length > 0 &&
        typeof item?.meaning === 'string' &&
        item.meaning.trim().length > 0
    )
  : [];

function toConciseOneSentence(explanation: string, fallbackAnswer: string): string {
  const cleaned = String(explanation ?? '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return `The correct answer is "${fallbackAnswer}".`;
  }
  const match = cleaned.match(/^[^.!?]+[.!?]/);
  if (match && match[0].length >= 18) {
    return match[0].trim();
  }
  return cleaned.length > 160 ? `${cleaned.slice(0, 157).trimEnd()}...` : cleaned;
}

function buildTtsText(prompt: string, correctOption: string): string {
  if (prompt.includes('___')) {
    return prompt.replace(/_+/g, correctOption).replace(/\s+/g, ' ').trim();
  }
  return correctOption;
}

function classifyA1Question(prompt: string, topic: string): QuestionCategory {
  if (prompt.includes('___')) return 'fill_in_blanks';
  if (
    topic === 'numbers' ||
    topic === 'days-months' ||
    topic === 'telling-the-time' ||
    topic === 'basic-directions'
  ) {
    return 'vocabulary';
  }
  return 'grammar';
}

function normalizeFourOptions(options: readonly string[], correctIndex: number): {
  options: [string, string, string, string];
  correctIndex: number;
} | null {
  if (!Array.isArray(options) || options.length < 4) return null;
  if (correctIndex < 0 || correctIndex >= options.length) return null;
  const trimmed = options.slice(0, 4).map((o) => String(o).trim());
  if (trimmed.some((o) => !o)) return null;
  return {
    options: [trimmed[0], trimmed[1], trimmed[2], trimmed[3]],
    correctIndex,
  };
}

let cachedEnglishPool: QuestQuestion[] | null = null;
let cachedTurkishVocabPool: QuestQuestion[] | null = null;

/**
 * Builds the English-only A1/Starter question pool from existing EnglishMeter banks.
 * Combines a1_questions (340) + A1 thematic vocabulary (60) + starter kids vocabulary (60) = 460 unique questions.
 */
export function getEnglishOnlyA1Pool(): QuestQuestion[] {
  if (cachedEnglishPool) return cachedEnglishPool;

  const uniqueMap = new Map<string, QuestQuestion>();

  // 1. A1 grammar & fill-in-the-blanks (340 questions)
  for (const q of a1Questions) {
    const normalized = normalizeFourOptions(q.options, q.correctIndex);
    if (!normalized) continue;
    const correctAnswer = normalized.options[normalized.correctIndex];
    const id = `a1:${q.id}`;
    if (uniqueMap.has(id)) continue;
    uniqueMap.set(id, {
      id,
      prompt: q.question.trim(),
      options: normalized.options,
      correctIndex: normalized.correctIndex,
      explanation: toConciseOneSentence(q.explanation, correctAnswer),
      category: classifyA1Question(q.question, q.topic),
      cefrLevel: 'A1',
      topic: q.topic,
      ttsText: buildTtsText(q.question, correctAnswer),
      isTurkishAssisted: false,
    });
  }

  // 2. A1 thematic vocabulary (60 questions)
  for (const test of thematicVocabularyTests) {
    if (test.level !== 'A1') continue;
    for (const q of test.questions) {
      const normalized = normalizeFourOptions(q.options, q.correctIndex);
      if (!normalized) continue;
      const correctAnswer = normalized.options[normalized.correctIndex];
      const id = `vocab:${q.id}`;
      if (uniqueMap.has(id)) continue;
      uniqueMap.set(id, {
        id,
        prompt: q.prompt.trim(),
        options: normalized.options,
        correctIndex: normalized.correctIndex,
        explanation: toConciseOneSentence(q.explanation, correctAnswer),
        category: q.prompt.includes('___') ? 'fill_in_blanks' : 'vocabulary',
        cefrLevel: 'A1',
        topic: test.slug,
        ttsText: buildTtsText(q.prompt, correctAnswer),
        isTurkishAssisted: false,
      });
    }
  }

  // 3. Starter kids vocabulary (60 questions)
  for (const test of kidsTests) {
    for (const q of test.questions) {
      const normalized = normalizeFourOptions(q.options, q.correctIndex);
      if (!normalized) continue;
      const correctAnswer = normalized.options[normalized.correctIndex];
      const id = `starter:${q.id}`;
      if (uniqueMap.has(id)) continue;
      uniqueMap.set(id, {
        id,
        prompt: q.prompt.trim(),
        options: normalized.options,
        correctIndex: normalized.correctIndex,
        explanation: toConciseOneSentence(q.explanation, correctAnswer),
        category: 'vocabulary',
        cefrLevel: 'A1',
        topic: test.slug,
        ttsText: correctAnswer,
        isTurkishAssisted: false,
      });
    }
  }

  cachedEnglishPool = Array.from(uniqueMap.values());
  return cachedEnglishPool;
}

/**
 * Builds optional Turkish-assisted vocabulary questions using the first 120 everyday verbs
 * from EnglishMeter's daily_verbs.json.
 */
export function getTurkishAssistedVocabPool(): QuestQuestion[] {
  if (cachedTurkishVocabPool) return cachedTurkishVocabPool;

  const baseEntries = DAILY_VERBS.slice(0, 120);
  const questions: QuestQuestion[] = [];

  for (let i = 0; i < baseEntries.length; i += 1) {
    const entry = baseEntries[i];
    // Deterministic distractor selection across the verb list (later shuffled on draw)
    const distractors: string[] = [];
    for (let step = 1; distractors.length < 3 && step < baseEntries.length; step += 1) {
      const candidate = baseEntries[(i + step * 7) % baseEntries.length];
      if (
        candidate.word !== entry.word &&
        candidate.meaning !== entry.meaning &&
        !distractors.includes(candidate.meaning)
      ) {
        distractors.push(candidate.meaning);
      }
    }
    if (distractors.length < 3) continue;

    const sentenceHint = entry.sentenceEn ? ` Example: "${entry.sentenceEn}"` : '';
    questions.push({
      id: `tr-vocab:${entry.word.toLowerCase().replace(/\s+/g, '-')}-${i}`,
      prompt: `What does "${entry.word}" mean in Turkish?`,
      options: [entry.meaning, distractors[0], distractors[1], distractors[2]],
      correctIndex: 0,
      explanation: `"${entry.word}" means "${entry.meaning}".${sentenceHint}`,
      category: 'turkish_vocab',
      cefrLevel: 'A1',
      topic: 'turkish-vocab',
      ttsText: entry.word,
      isTurkishAssisted: true,
    });
  }

  cachedTurkishVocabPool = questions;
  return cachedTurkishVocabPool;
}

export function shuffleQuestionOptions(
  question: QuestQuestion,
  rng: () => number = Math.random
): QuestQuestion {
  const tagged = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));

  for (let i = tagged.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = tagged[i];
    tagged[i] = tagged[j];
    tagged[j] = tmp;
  }

  const nextCorrectIndex = tagged.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: [tagged[0].text, tagged[1].text, tagged[2].text, tagged[3].text],
    correctIndex: nextCorrectIndex >= 0 ? nextCorrectIndex : 0,
  };
}

export interface QuestionDrawOptions {
  turkishVocabEnabled: boolean;
  usedInBattleIds: Set<string>;
  recentlyAskedIds: Set<string>;
  missedQuestionIds: string[];
  rng?: () => number;
}

/**
 * Draws the next unique question for battle:
 * - Never repeats a question inside the same battle.
 * - Prioritizes previously missed questions (spaced review across later battles) ~35% of the time.
 * - Prefers unseen questions before recycling older answered questions.
 * - Always randomizes the position of the correct answer.
 */
export function drawBattleQuestion(opts: QuestionDrawOptions): QuestQuestion {
  const rng = opts.rng ?? Math.random;
  const englishPool = getEnglishOnlyA1Pool();
  const fullPool = opts.turkishVocabEnabled
    ? [...englishPool, ...getTurkishAssistedVocabPool()]
    : englishPool;

  // 1. Check missed questions from previous battles that haven't been used in THIS battle
  const missedSet = new Set(opts.missedQuestionIds);
  const availableMissed = fullPool.filter(
    (q) => missedSet.has(q.id) && !opts.usedInBattleIds.has(q.id)
  );
  if (availableMissed.length > 0 && rng() < 0.35) {
    const pick = availableMissed[Math.floor(rng() * availableMissed.length)];
    return shuffleQuestionOptions(pick, rng);
  }

  // 2. If Turkish vocab mode is enabled, offer a balanced ~30% Turkish vocab mix
  if (opts.turkishVocabEnabled && rng() < 0.3) {
    const trPool = getTurkishAssistedVocabPool().filter(
      (q) => !opts.usedInBattleIds.has(q.id) && !opts.recentlyAskedIds.has(q.id)
    );
    if (trPool.length > 0) {
      const pick = trPool[Math.floor(rng() * trPool.length)];
      return shuffleQuestionOptions(pick, rng);
    }
  }

  // 3. Prefer fresh questions not asked in this battle or recent history
  const fresh = fullPool.filter(
    (q) => !opts.usedInBattleIds.has(q.id) && !opts.recentlyAskedIds.has(q.id)
  );
  if (fresh.length > 0) {
    const pick = fresh[Math.floor(rng() * fresh.length)];
    return shuffleQuestionOptions(pick, rng);
  }

  // 4. Fallback: any question not yet used in THIS battle
  const notInBattle = fullPool.filter((q) => !opts.usedInBattleIds.has(q.id));
  if (notInBattle.length > 0) {
    const pick = notInBattle[Math.floor(rng() * notInBattle.length)];
    return shuffleQuestionOptions(pick, rng);
  }

  // 5. Extreme fallback (only if a battle lasted 460+ questions)
  const fallback = fullPool[Math.floor(rng() * fullPool.length)];
  return shuffleQuestionOptions(fallback, rng);
}
