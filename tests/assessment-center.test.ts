import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CEFR_LEVELS } from '../lib/placement';
import {
  buildAssessmentPaper,
  getAssessmentBank,
  getAssessmentBankStats,
} from '../lib/assessment/bank';
import {
  ADAPTIVE_MAX_QUESTIONS,
  ADAPTIVE_MIN_QUESTIONS,
  ADAPTIVE_START_THETA,
  estimateAbilityEAP,
  selectNextAdaptiveQuestion,
  thetaToCefr,
  type AdaptiveResponse,
} from '../lib/assessment/adaptive';
import { evaluateAssessment } from '../lib/assessment/scoring';
import { buildPersonalizedStudyPlan } from '../lib/assessment/study-plan';
import { generateLevelReportPdfBytes } from '../lib/assessment/pdf-report';
import {
  calibrateItemParameters,
  recordAnonymousItemResponses,
} from '../lib/assessment/calibration';
import {
  ASSESSMENT_SEO_PAGES,
  ASSESSMENT_SEO_SLUGS,
} from '../lib/assessment/seo-pages';
import { generateMetadata as hubMetadata } from '../app/english-level-test/page';
import { generateMetadata as trHubMetadata } from '../app/tr/ingilizce-seviye-tespit-sinavi/page';
import { generateMetadata as seoPageMetadata } from '../app/english-level-test/[slug]/page';
import sitemap from '../app/sitemap';
import { SITE_URL } from '../lib/seo';
import {
  analyticsPath,
  configureAnalytics,
  initializeAnalytics,
  setAnalyticsConsent,
  trackAdaptiveTestCompleted,
  trackCefrLevelResult,
  trackLevelReportDownloaded,
  trackLevelTestAbandoned,
  trackLevelTestCompleted,
  trackLevelTestStarted,
  trackRecommendedTestStarted,
  trackStudyPlanStarted,
} from '../lib/analytics';

test('unified CEFR question bank validates, deduplicates, and populates all 7 fixed assessment formats', () => {
  const bank = getAssessmentBank();
  const stats = getAssessmentBankStats();

  assert.ok(bank.length >= 2500, `expected rich verified bank, got ${bank.length}`);
  assert.equal(new Set(bank.map((q) => q.id)).size, bank.length, 'unique question IDs');

  for (const level of CEFR_LEVELS) {
    assert.ok(stats.byLevel[level].grammar >= 60, `${level} grammar coverage`);
    assert.ok(stats.byLevel[level].vocabulary >= 30, `${level} vocabulary coverage`);
    assert.ok(stats.byLevel[level].reading >= 20, `${level} reading coverage`);
    assert.ok(stats.byLevel[level].listening >= 8, `${level} listening coverage`);
  }

  for (const q of bank) {
    assert.ok(q.prompt.trim().length > 0, `${q.id}: non-empty prompt`);
    assert.ok(q.choices.length >= 2, `${q.id}: >= 2 choices`);
    assert.equal(q.choices.filter((c) => c.isCorrect).length, 1, `${q.id}: exactly 1 correct`);
    assert.ok(q.explanation.trim().length > 0, `${q.id}: explanation`);
  }

  const expectedCounts: Record<'quick' | 'standard' | 'comprehensive' | 'grammar' | 'vocabulary' | 'reading' | 'listening', number> = {
    quick: 25,
    standard: 50,
    comprehensive: 100,
    grammar: 60,
    vocabulary: 60,
    reading: 40,
    listening: 40,
  };

  for (const [id, count] of Object.entries(expectedCounts) as Array<[keyof typeof expectedCounts, number]>) {
    const first = buildAssessmentPaper(id, { seed: 42 });
    assert.equal(first.length, count, `${id}: exact question count`);
    assert.equal(new Set(first.map((q) => q.id)).size, count, `${id}: unique items`);

    // Retaking with seen IDs excluded serves fresh questions wherever bank exceeds paper size
    const seen = new Set(first.map((q) => q.id));
    const retake = buildAssessmentPaper(id, { seed: 99, excludeIds: seen });
    assert.equal(retake.length, count, `${id}: retake exact count`);
    if (id !== 'listening') {
      const overlap = retake.filter((q) => seen.has(q.id)).length;
      assert.ok(overlap < count, `${id}: retake should rotate unseen questions (overlap=${overlap})`);
    }
  }
});

test('adaptive IRT engine starts at B1, adjusts smoothly without single-answer jumps, balances skills, and respects 20-45 stopping bounds', () => {
  const bank = getAssessmentBank();

  // Start at B1
  const initial = estimateAbilityEAP([]);
  assert.equal(initial.theta, ADAPTIVE_START_THETA);
  assert.equal(initial.estimatedLevel, 'B1');
  assert.equal(initial.shouldStop, false);

  // Single wrong or right answer must not jump more than 1 CEFR band
  const oneWrong = estimateAbilityEAP([
    { questionId: 'q1', skill: 'grammar', level: 'B1', difficulty: -0.25, discrimination: 1.2, isCorrect: false },
  ]);
  assert.ok(['A2', 'B1'].includes(oneWrong.estimatedLevel), `single wrong should stay B1/A2, got ${oneWrong.estimatedLevel}`);
  assert.ok(Math.abs(oneWrong.theta - ADAPTIVE_START_THETA) < 0.75, 'single response shift is smooth');

  const oneRight = estimateAbilityEAP([
    { questionId: 'q1', skill: 'grammar', level: 'B1', difficulty: -0.25, discrimination: 1.2, isCorrect: true },
  ]);
  assert.ok(['B1', 'B2'].includes(oneRight.estimatedLevel), `single right should stay B1/B2, got ${oneRight.estimatedLevel}`);

  // Simulate strong C1/C2 candidate
  const strongAsked = new Set<string>();
  const strongResponses: AdaptiveResponse[] = [];
  for (let step = 0; step < 50; step++) {
    const next = selectNextAdaptiveQuestion({
      bank,
      responses: strongResponses,
      askedIds: strongAsked,
      allowedSkills: ['grammar', 'vocabulary', 'reading'],
      sessionSeed: 777,
    });
    if (!next.question || next.estimate.shouldStop) break;
    strongAsked.add(next.question.id);
    // Answers everything up to C1 right, C2 mostly right
    const isCorrect = next.question.difficulty <= 1.8 ? true : step % 2 === 0;
    strongResponses.push({
      questionId: next.question.id,
      skill: next.question.skill,
      level: next.question.level,
      difficulty: next.question.difficulty,
      discrimination: next.question.discrimination,
      isCorrect,
    });
  }
  assert.ok(
    strongResponses.length >= ADAPTIVE_MIN_QUESTIONS && strongResponses.length <= ADAPTIVE_MAX_QUESTIONS,
    `adaptive stopped at ${strongResponses.length} questions`,
  );
  const strongFinal = estimateAbilityEAP(strongResponses);
  assert.ok(['C1', 'C2'].includes(strongFinal.estimatedLevel), `strong learner level=${strongFinal.estimatedLevel}`);
  assert.ok(new Set(strongResponses.map((r) => r.skill)).size === 3, 'all 3 skills assessed');

  // Simulate beginner A1 candidate
  const begAsked = new Set<string>();
  const begResponses: AdaptiveResponse[] = [];
  for (let step = 0; step < 50; step++) {
    const next = selectNextAdaptiveQuestion({
      bank,
      responses: begResponses,
      askedIds: begAsked,
      allowedSkills: ['grammar', 'vocabulary', 'reading'],
      sessionSeed: 888,
    });
    if (!next.question || next.estimate.shouldStop) break;
    begAsked.add(next.question.id);
    const isCorrect = next.question.level === 'A1' && step % 3 !== 0;
    begResponses.push({
      questionId: next.question.id,
      skill: next.question.skill,
      level: next.question.level,
      difficulty: next.question.difficulty,
      discrimination: next.question.discrimination,
      isCorrect,
    });
  }
  const begFinal = estimateAbilityEAP(begResponses);
  assert.ok(['A1', 'A2'].includes(begFinal.estimatedLevel), `beginner level=${begFinal.estimatedLevel}`);
  assert.equal(thetaToCefr(-2.1), 'A1');
  assert.equal(thetaToCefr(2.1), 'C2');
});

test('psychometric scoring weights difficulty, never scores unmeasured skills, and flags Speaking/Writing as unassessed', () => {
  const grammarPaper = buildAssessmentPaper('grammar', { seed: 101 });
  // Answer A1, A2, B1 correctly; miss B2, C1, C2
  const answers: Record<string, string> = {};
  for (const q of grammarPaper) {
    const right = q.choices.find((c) => c.isCorrect)!.id;
    const wrong = q.choices.find((c) => !c.isCorrect)!.id;
    answers[q.id] = ['A1', 'A2', 'B1'].includes(q.level) ? right : wrong;
  }

  const evaluation = evaluateAssessment({
    attemptId: 'attempt-grammar-1',
    testId: 'grammar',
    testTitle: 'English Grammar Level Test',
    isAdaptive: false,
    questions: grammarPaper,
    answers,
    durationSeconds: 612,
    completedAt: Date.UTC(2026, 11, 24, 12, 0, 0),
  });

  assert.equal(evaluation.speakingWritingAssessed, false);
  assert.deepEqual(evaluation.measuredSkills, ['grammar']);
  assert.equal(evaluation.skillScores.grammar.measured, true);
  assert.ok(evaluation.skillScores.grammar.score100 !== null);
  assert.equal(evaluation.skillScores.vocabulary.measured, false);
  assert.equal(evaluation.skillScores.vocabulary.score100, null);
  assert.equal(evaluation.skillScores.vocabulary.estimatedLevel, null);
  assert.equal(evaluation.skillScores.reading.measured, false);
  assert.equal(evaluation.skillScores.listening.measured, false);
  assert.ok(['B1', 'B2'].includes(evaluation.estimatedLevel), `got ${evaluation.estimatedLevel}`);
  assert.match(evaluation.reportId, /^EM-\d{8}-[A-Z0-9]{6}$/);

  // Study plan links to valid EnglishMeter paths
  const plan = buildPersonalizedStudyPlan(evaluation);
  assert.equal(plan.plan7Days.length, 4);
  assert.equal(plan.plan30Days.length, 4);
  assert.equal(plan.plan90Days.length, 3);
  assert.ok(plan.grammarTests.every((l) => l.href.startsWith('/')));
  assert.equal(plan.mistakeBankLink.href, '/mistakes');
  assert.ok(plan.flashcardLinks.some((l) => l.href === '/flashcards/verbs'));

  // PDF generator outputs a valid PDF 1.4 document containing required fields and disclaimer
  const pdfBytes = generateLevelReportPdfBytes({
    evaluation,
    learnerName: 'Çağrı Yılmaz',
    locale: 'en',
  });
  const pdfText = new TextDecoder('latin1').decode(pdfBytes);
  assert.ok(pdfText.startsWith('%PDF-1.4\n'), 'valid PDF header');
  assert.ok(pdfText.trimEnd().endsWith('%%EOF'), 'valid PDF EOF trailer');
  assert.ok(pdfText.includes('ENGLISHMETER'), 'brand header included');
  assert.ok(pdfText.includes(evaluation.reportId), 'unique report ID included');
  assert.ok(pdfText.includes('Cagri Yilmaz'), 'Turkish characters safely transliterated');
  assert.ok(pdfText.includes('NOT AN OFFICIAL CERTIFICATE'), 'mandatory non-official disclaimer');
  assert.ok(pdfText.includes('Not assessed in this test'), 'unmeasured skills clearly labeled');
});

test('anonymous item calibration updates difficulty & discrimination smoothly with empirical Bayes shrinkage', () => {
  const mem = new Map<string, string>();
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => { mem.set(k, v); },
  };
  const batch = Array.from({ length: 20 }, (_, i) => ({
    itemId: 'test-item-1',
    isCorrect: i < 4, // very hard item (20% accuracy for B1 examinees)
    estimatedTheta: 0.0,
  }));
  const store = recordAnonymousItemResponses(batch, storage);
  const calibrated = calibrateItemParameters(0.0, 1.1, store['test-item-1']);
  assert.ok(calibrated.difficulty > 0.3, `hard item difficulty should shift upward, got ${calibrated.difficulty}`);
  assert.equal(calibrated.sampleSize, 20);
});

test('all 8 required GA4 level assessment events respect consent gates and privacy allowlists', () => {
  const calls: unknown[][] = [];
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) };
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: storage,
      sessionStorage: storage,
      location: { origin: 'https://www.englishmeter.net', hostname: 'www.englishmeter.net', pathname: '/assessment' },
      gtag: (...args: unknown[]) => calls.push(args),
    },
  });
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: { cookie: '', title: 'EnglishMeter', referrer: '' },
  });

  try {
    configureAnalytics(true);
    setAnalyticsConsent('granted');
    initializeAnalytics();

    assert.equal(analyticsPath('/assessment?attemptId=secret-123'), '/assessment/attempt');
    assert.equal(trackLevelTestStarted({ testType: 'adaptive', questionCount: 30, isAdaptive: true, attemptId: 'a1' }), true);
    assert.equal(trackLevelTestAbandoned({ testType: 'quick', answeredCount: 5, totalQuestions: 25, durationSeconds: 90, attemptId: 'a2' }), true);
    assert.equal(trackLevelTestCompleted({ testType: 'adaptive', questionCount: 24, answeredCount: 24, performanceScore: 76, cefrLevel: 'B2', durationSeconds: 420, isAdaptive: true, attemptId: 'a1' }), true);
    assert.equal(trackAdaptiveTestCompleted({ questionsAnswered: 24, cefrLevel: 'B2', performanceScore: 76, standardError: 0.31, durationSeconds: 420, attemptId: 'a1' }), true);
    assert.equal(trackCefrLevelResult({ testType: 'adaptive', cefrLevel: 'B2', performanceScore: 76, measuredSkills: ['grammar', 'vocabulary', 'reading'], attemptId: 'a1' }), true);
    assert.equal(trackLevelReportDownloaded({ testType: 'adaptive', cefrLevel: 'B2', performanceScore: 76 }), true);
    assert.equal(trackStudyPlanStarted({ cefrLevel: 'B2', planHorizon: '30d', testType: 'adaptive' }), true);
    assert.equal(trackRecommendedTestStarted({ targetPath: '/levels/b2/mixed-conditionals', cefrLevel: 'B2', skill: 'grammar' }), true);

    const emittedNames = calls.filter((c) => c[0] === 'event').map((c) => c[1]);
    assert.deepEqual(emittedNames, [
      'level_test_started',
      'level_test_abandoned',
      'level_test_completed',
      'adaptive_test_completed',
      'cefr_level_result',
      'level_report_downloaded',
      'study_plan_started',
      'recommended_test_started',
    ]);
  } finally {
    configureAnalytics(false);
    if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow);
    else Reflect.deleteProperty(globalThis, 'window');
    if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument);
    else Reflect.deleteProperty(globalThis, 'document');
  }
});

test('international SEO pages, reciprocal EN/TR hreflang, and sitemap hygiene stay consistent', () => {
  const enMeta = hubMetadata();
  const trMeta = trHubMetadata();
  assert.equal(enMeta.alternates?.canonical, `${SITE_URL}/english-level-test`);
  assert.equal(trMeta.alternates?.canonical, `${SITE_URL}/tr/ingilizce-seviye-tespit-sinavi`);
  assert.deepEqual(enMeta.alternates?.languages, {
    en: `${SITE_URL}/english-level-test`,
    tr: `${SITE_URL}/tr/ingilizce-seviye-tespit-sinavi`,
    'x-default': `${SITE_URL}/english-level-test`,
  });
  assert.deepEqual(trMeta.alternates?.languages, enMeta.alternates?.languages);

  const titles = new Set<string>();
  for (const slug of ASSESSMENT_SEO_SLUGS) {
    const meta = seoPageMetadata({ params: { slug } });
    assert.equal(meta.alternates?.canonical, `${SITE_URL}/english-level-test/${slug}`);
    assert.equal(titles.has(String(meta.title)), false, `duplicate title on ${slug}`);
    titles.add(String(meta.title));
  }
  assert.equal(ASSESSMENT_SEO_PAGES.length, 10);

  const paths = new Set(sitemap().map((e) => new URL(e.url).pathname));
  assert.ok(paths.has('/english-level-test'));
  assert.ok(paths.has('/tr/ingilizce-seviye-tespit-sinavi'));
  assert.ok(paths.has('/english-level-test/speaking-writing'));
  for (const slug of ASSESSMENT_SEO_SLUGS) {
    assert.ok(paths.has(`/english-level-test/${slug}`), `sitemap missing ${slug}`);
  }
  assert.equal(paths.has('/assessment'), false, 'private session runner must stay out of sitemap');
});
