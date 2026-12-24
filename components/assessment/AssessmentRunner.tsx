'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  LogOut,
  Volume2,
  Sparkles,
  Grid,
  CheckCircle2,
} from 'lucide-react';
import {
  getAssessmentSpec,
  type AssessmentQuestion,
  type AssessmentTestId,
} from '@/lib/assessment/types';
import { buildAssessmentPaper, getAssessmentBank } from '@/lib/assessment/bank';
import {
  ADAPTIVE_MAX_QUESTIONS,
  ADAPTIVE_MIN_QUESTIONS,
  estimateAbilityEAP,
  selectNextAdaptiveQuestion,
  type AdaptiveResponse,
} from '@/lib/assessment/adaptive';
import { evaluateAssessment, isChoiceCorrect } from '@/lib/assessment/scoring';
import {
  getAssessmentSession,
  readAssessmentHistory,
  readSeenAssessmentIds,
  recordAssessmentHistory,
  rememberSeenAssessmentIds,
  saveAssessmentSession,
  syncAssessmentMistakesToBank,
  type AssessmentHistoryEntry,
  type AssessmentSession,
} from '@/lib/assessment/session';
import {
  readCalibrationStore,
  recordAnonymousItemResponses,
  submitAnonymousCalibrationBeacon,
} from '@/lib/assessment/calibration';
import {
  ASSESSMENT_COPY,
  readAssessmentLocale,
  writeAssessmentLocale,
  type AssessmentLocale,
} from '@/lib/assessment/i18n';
import {
  trackAdaptiveTestCompleted,
  trackCefrLevelResult,
  trackLevelTestAbandoned,
  trackLevelTestCompleted,
  trackLevelTestStarted,
} from '@/lib/analytics';
import { recordStudyResult } from '@/lib/study-progress';
import ListeningAudioPlayer from '@/components/assessment/ListeningAudioPlayer';
import AssessmentResultView from '@/components/assessment/AssessmentResultView';

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function makeAttemptId(testId: AssessmentTestId): string {
  return `em-${testId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function AssessmentRunner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [locale, setLocale] = useState<AssessmentLocale>('en');
  const [session, setSession] = useState<AssessmentSession | null>(null);
  const [history, setHistory] = useState<AssessmentHistoryEntry[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [showNavGrid, setShowNavGrid] = useState(false);
  const [audioChecked, setAudioChecked] = useState(false);
  const [soundCheckPlayed, setSoundCheckPlayed] = useState(false);
  const [pendingAdaptiveChoice, setPendingAdaptiveChoice] = useState<string>('');
  const [initError, setInitError] = useState<string>('');

  const sessionRef = useRef<AssessmentSession | null>(null);
  const completedRef = useRef(false);

  const copy = ASSESSMENT_COPY[locale];

  const toggleLocale = (next: AssessmentLocale) => {
    setLocale(next);
    writeAssessmentLocale(next);
  };

  // Initialize or restore session
  const startNewSession = useCallback(
    (testId: AssessmentTestId) => {
      const spec = getAssessmentSpec(testId);
      if (!spec) {
        setInitError('Unknown assessment type.');
        return;
      }

      const calibration = readCalibrationStore();
      const seenIds = readSeenAssessmentIds();
      const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
      const attemptId = makeAttemptId(spec.id);
      const now = Date.now();
      const durationSeconds = spec.durationMinutes * 60;

      let initialQuestions: AssessmentQuestion[] = [];
      if (spec.isAdaptive) {
        const bank = getAssessmentBank(calibration);
        const first = selectNextAdaptiveQuestion({
          bank,
          responses: [],
          askedIds: new Set<string>(),
          previouslySeenIds: seenIds,
          allowedSkills: spec.skills,
          sessionSeed: seed,
        });
        if (!first.question) {
          setInitError('Unable to initialize adaptive question bank.');
          return;
        }
        initialQuestions = [first.question];
      } else {
        initialQuestions = buildAssessmentPaper(spec.id as Exclude<AssessmentTestId, 'adaptive'>, {
          seed,
          excludeIds: seenIds,
          calibration,
        });
      }

      const nextSession: AssessmentSession = {
        version: 1,
        attemptId,
        testId: spec.id,
        testSlug: spec.slug,
        testTitle: spec.title,
        isAdaptive: spec.isAdaptive,
        status: 'active',
        startedAt: now,
        updatedAt: now,
        durationSeconds,
        deadlineAt: now + durationSeconds * 1000,
        sessionSeed: seed,
        currentIndex: 0,
        questions: initialQuestions,
        answers: {},
        adaptiveResponses: spec.isAdaptive ? [] : undefined,
      };

      completedRef.current = false;
      sessionRef.current = nextSession;
      setSession(nextSession);
      setTimeLeft(durationSeconds);
      setAudioChecked(spec.id !== 'listening');
      setSoundCheckPlayed(false);
      setPendingAdaptiveChoice('');
      saveAssessmentSession(nextSession);

      trackLevelTestStarted({
        testType: spec.id,
        questionCount: spec.questionCount,
        isAdaptive: spec.isAdaptive,
        attemptId,
      });

      const params = new URLSearchParams({ attemptId });
      if (searchParams.get('lang')) params.set('lang', searchParams.get('lang')!);
      router.replace(`/assessment?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  useEffect(() => {
    const urlLang = searchParams.get('lang');
    const resolvedLocale: AssessmentLocale =
      urlLang === 'tr' || urlLang === 'en' ? urlLang : readAssessmentLocale();
    setLocale(resolvedLocale);
    setHistory(readAssessmentHistory());

    const attemptId = searchParams.get('attemptId');
    const requestedType = searchParams.get('type');

    if (attemptId) {
      const existing = getAssessmentSession(attemptId);
      if (existing) {
        sessionRef.current = existing;
        completedRef.current = existing.status === 'completed';
        setSession(existing);
        setAudioChecked(existing.testId !== 'listening' || Object.keys(existing.answers).length > 0 || existing.status === 'completed');
        const remaining = Math.max(0, Math.ceil((existing.deadlineAt - Date.now()) / 1000));
        setTimeLeft(existing.status === 'completed' ? 0 : remaining);
        return;
      }
    }

    const spec = getAssessmentSpec(requestedType || 'adaptive') ?? getAssessmentSpec('adaptive')!;
    startNewSession(spec.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Finalize & score assessment
  const finalizeAssessment = useCallback((current: AssessmentSession, timedOut = false) => {
    if (completedRef.current) return;
    completedRef.current = true;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const now = Date.now();
    const elapsedSeconds = Math.min(
      current.durationSeconds,
      Math.max(1, Math.round((now - current.startedAt) / 1000)),
    );

    // For adaptive tests, evaluate only answered questions (or asked items if timed out mid-question)
    const scoredQuestions = current.isAdaptive
      ? current.questions.filter((q) => Boolean(current.answers[q.id]))
      : current.questions;
    const questionsForEval = scoredQuestions.length > 0 ? scoredQuestions : current.questions;

    const evaluation = evaluateAssessment({
      attemptId: current.attemptId,
      testId: current.testId,
      testTitle: current.testTitle,
      isAdaptive: current.isAdaptive,
      questions: questionsForEval,
      answers: current.answers,
      durationSeconds: timedOut ? current.durationSeconds : elapsedSeconds,
      completedAt: now,
    });

    const finishedSession: AssessmentSession = {
      ...current,
      status: 'completed',
      updatedAt: now,
      questions: questionsForEval,
      evaluation,
    };

    sessionRef.current = finishedSession;
    setSession(finishedSession);
    saveAssessmentSession(finishedSession);

    const updatedHistory = recordAssessmentHistory(current.attemptId, evaluation);
    setHistory(updatedHistory);

    // Remember seen questions so retakes serve fresh questions
    rememberSeenAssessmentIds(questionsForEval.map((q) => q.id));

    // Sync wrong answers into EnglishMeter Mistake Bank
    syncAssessmentMistakesToBank(
      questionsForEval,
      current.answers,
      current.testSlug,
      current.testTitle,
      current.attemptId,
    );

    // Sync completion into EnglishMeter StudyProgress
    recordStudyResult({
      attemptId: current.attemptId,
      testSlug: current.testSlug,
      title: `${current.testTitle} (${evaluation.estimatedLevel})`,
      completedAt: now,
      mode: 'exam',
      correct: evaluation.correctCount,
      answered: evaluation.correctCount + evaluation.incorrectCount,
      total: evaluation.totalQuestions,
    });

    // Record anonymous IRT item calibration locally + beacon
    const calibrationBatch = questionsForEval
      .filter((q) => Boolean(current.answers[q.id]))
      .map((q) => ({
        itemId: q.id,
        isCorrect: isChoiceCorrect(q, current.answers[q.id]),
        estimatedTheta: evaluation.theta,
      }));
    recordAnonymousItemResponses(calibrationBatch);
    submitAnonymousCalibrationBeacon(calibrationBatch);

    // GA4 Analytics Events
    trackLevelTestCompleted({
      testType: current.testId,
      questionCount: evaluation.totalQuestions,
      answeredCount: evaluation.correctCount + evaluation.incorrectCount,
      performanceScore: evaluation.performanceScore,
      cefrLevel: evaluation.estimatedLevel,
      durationSeconds: evaluation.durationSeconds,
      isAdaptive: current.isAdaptive,
      attemptId: current.attemptId,
    });
    trackCefrLevelResult({
      testType: current.testId,
      cefrLevel: evaluation.estimatedLevel,
      performanceScore: evaluation.performanceScore,
      measuredSkills: evaluation.measuredSkills,
      attemptId: current.attemptId,
    });
    if (current.isAdaptive) {
      trackAdaptiveTestCompleted({
        questionsAnswered: evaluation.totalQuestions,
        cefrLevel: evaluation.estimatedLevel,
        performanceScore: evaluation.performanceScore,
        standardError: evaluation.standardError,
        durationSeconds: evaluation.durationSeconds,
        attemptId: current.attemptId,
      });
    }

    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Countdown timer
  const sessionAttemptId = session?.attemptId ?? null;
  const sessionStatus = session?.status ?? null;
  useEffect(() => {
    if (!sessionAttemptId || sessionStatus !== 'active' || !audioChecked) return;

    const tick = () => {
      const current = sessionRef.current;
      if (!current || completedRef.current) return;
      const remaining = Math.max(0, Math.ceil((current.deadlineAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        finalizeAssessment(current, true);
      }
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [sessionAttemptId, sessionStatus, audioChecked, finalizeAssessment]);

  // Abandonment beacon on pagehide when test is unfinished
  useEffect(() => {
    const onPageHide = () => {
      const current = sessionRef.current;
      if (!current || current.status !== 'active' || completedRef.current) return;
      const answeredCount = Object.keys(current.answers).length;
      if (answeredCount > 0) {
        trackLevelTestAbandoned({
          testType: current.testId,
          answeredCount,
          totalQuestions: current.isAdaptive ? ADAPTIVE_MAX_QUESTIONS : current.questions.length,
          durationSeconds: Math.max(1, Math.round((Date.now() - current.startedAt) / 1000)),
          attemptId: current.attemptId,
        });
      }
    };
    window.addEventListener('pagehide', onPageHide);
    return () => window.removeEventListener('pagehide', onPageHide);
  }, []);

  // Fixed-test answer selection
  const selectFixedAnswer = useCallback((questionId: string, choiceId: string) => {
    const current = sessionRef.current;
    if (!current || current.status !== 'active' || current.isAdaptive) return;
    const next: AssessmentSession = {
      ...current,
      answers: { ...current.answers, [questionId]: choiceId },
      updatedAt: Date.now(),
    };
    sessionRef.current = next;
    setSession(next);
    saveAssessmentSession(next);
  }, []);

  // Fixed-test navigation
  const goToIndex = useCallback((idx: number) => {
    const current = sessionRef.current;
    if (!current || current.isAdaptive) return;
    const clamped = Math.max(0, Math.min(current.questions.length - 1, idx));
    const next: AssessmentSession = { ...current, currentIndex: clamped, updatedAt: Date.now() };
    sessionRef.current = next;
    setSession(next);
    saveAssessmentSession(next);
    setShowNavGrid(false);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Adaptive step submission
  const submitAdaptiveAnswer = useCallback(() => {
    const current = sessionRef.current;
    if (!current || current.status !== 'active' || !current.isAdaptive) return;
    const question = current.questions[current.currentIndex];
    if (!question || !pendingAdaptiveChoice) return;

    const correct = isChoiceCorrect(question, pendingAdaptiveChoice);
    const nextAnswers = { ...current.answers, [question.id]: pendingAdaptiveChoice };
    const nextResponses: AdaptiveResponse[] = [
      ...(current.adaptiveResponses ?? []),
      {
        questionId: question.id,
        skill: question.skill,
        level: question.level,
        difficulty: question.difficulty,
        discrimination: question.discrimination,
        isCorrect: correct,
      },
    ];

    const spec = getAssessmentSpec(current.testId);
    const bank = getAssessmentBank(readCalibrationStore());
    const askedIds = new Set(current.questions.map((q) => q.id));
    const seenIds = readSeenAssessmentIds();

    const nextPick = selectNextAdaptiveQuestion({
      bank,
      responses: nextResponses,
      askedIds,
      previouslySeenIds: seenIds,
      allowedSkills: spec?.skills ?? ['grammar', 'vocabulary', 'reading'],
      sessionSeed: current.sessionSeed,
    });

    if (!nextPick.question || nextPick.estimate.shouldStop) {
      const readyToFinish: AssessmentSession = {
        ...current,
        answers: nextAnswers,
        adaptiveResponses: nextResponses,
        updatedAt: Date.now(),
      };
      setPendingAdaptiveChoice('');
      finalizeAssessment(readyToFinish, false);
      return;
    }

    const updatedSession: AssessmentSession = {
      ...current,
      answers: nextAnswers,
      adaptiveResponses: nextResponses,
      questions: [...current.questions, nextPick.question],
      currentIndex: current.questions.length,
      updatedAt: Date.now(),
    };

    sessionRef.current = updatedSession;
    setSession(updatedSession);
    setPendingAdaptiveChoice('');
    saveAssessmentSession(updatedSession);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pendingAdaptiveChoice, finalizeAssessment]);

  const currentQuestion = session?.questions[session.currentIndex] ?? null;

  // Keyboard shortcuts (A-E / 1-5)
  useEffect(() => {
    if (!session || session.status !== 'active' || !audioChecked || !currentQuestion) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, a: 0, b: 1, c: 2, d: 3, e: 4 };
      const idx = map[e.key.toLowerCase()];
      if (idx !== undefined && currentQuestion.choices[idx]) {
        const choiceId = currentQuestion.choices[idx].id;
        if (session.isAdaptive) setPendingAdaptiveChoice(choiceId);
        else selectFixedAnswer(currentQuestion.id, choiceId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, audioChecked, currentQuestion, selectFixedAnswer]);

  const adaptiveEstimate = useMemo(() => {
    if (!session?.isAdaptive) return null;
    return estimateAbilityEAP(session.adaptiveResponses ?? []);
  }, [session?.isAdaptive, session?.adaptiveResponses]);

  const handleFinishClick = () => {
    if (!session) return;
    if (session.isAdaptive) {
      const answered = Object.keys(session.answers).length;
      if (answered < ADAPTIVE_MIN_QUESTIONS) {
        const ok = window.confirm(
          locale === 'tr'
            ? `Şimdiye kadar ${answered} soru cevapladınız (önerilen en az ${ADAPTIVE_MIN_QUESTIONS}). Yine de bitirmek istiyor musunuz?`
            : `You have answered ${answered} questions (recommended minimum is ${ADAPTIVE_MIN_QUESTIONS}). Finish early anyway?`,
        );
        if (!ok) return;
      }
      finalizeAssessment(session, false);
      return;
    }

    const unanswered = session.questions.filter((q) => !session.answers[q.id]).length;
    if (unanswered > 0) {
      const ok = window.confirm(
        locale === 'tr'
          ? `${unanswered} boş sorunuz var. Sınavı şimdi bitirmek istiyor musunuz?`
          : `You have ${unanswered} unanswered question(s). Finish and calculate your level now?`,
      );
      if (!ok) return;
    }
    finalizeAssessment(session, false);
  };

  const handleExitAndSave = () => {
    if (!session) return;
    const ok = window.confirm(copy.exitConfirm);
    if (!ok) return;
    trackLevelTestAbandoned({
      testType: session.testId,
      answeredCount: Object.keys(session.answers).length,
      totalQuestions: session.isAdaptive ? ADAPTIVE_MAX_QUESTIONS : session.questions.length,
      durationSeconds: Math.max(1, Math.round((Date.now() - session.startedAt) / 1000)),
      attemptId: session.attemptId,
    });
    router.push('/english-level-test');
  };

  const runSoundCheck = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      'Welcome to the EnglishMeter Listening Level Test. If you can hear this sentence clearly, you are ready to begin.',
    );
    u.lang = 'en-US';
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
    setSoundCheckPlayed(true);
  };

  if (initError) {
    return (
      <div className="em-page flex items-center justify-center px-4 py-16">
        <div className="em-card max-w-md p-8 text-center">
          <h1 className="text-xl font-black text-slate-900 dark:text-slate-50">Assessment Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{initError}</p>
          <Link
            href="/english-level-test"
            className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            {copy.backToCenter}
          </Link>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="em-page flex items-center justify-center px-4 py-20">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
            {locale === 'tr' ? 'Sınavınız hazırlanıyor…' : 'Preparing your assessment…'}
          </p>
        </div>
      </div>
    );
  }

  // COMPLETED RESULT VIEW
  if (session.status === 'completed' && session.evaluation) {
    return (
      <div className="em-page">
        <div className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/english-level-test" className="text-sm font-black text-blue-700 dark:text-blue-300">
              ← EnglishMeter · {copy.backToCenter}
            </Link>
            <div className="inline-flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
              {(['en', 'tr'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLocale(lang)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                    locale === lang
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>
        <AssessmentResultView
          evaluation={session.evaluation}
          questions={session.questions}
          answers={session.answers}
          history={history}
          locale={locale}
          onRetake={() => startNewSession(session.testId)}
        />
      </div>
    );
  }

  // PRE-TEST AUDIO CHECK FOR LISTENING TEST
  if (session.testId === 'listening' && !audioChecked) {
    return (
      <div className="em-page flex items-center justify-center px-4 py-12">
        <div className="em-card w-full max-w-lg rounded-3xl p-6 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-200">
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            {session.testTitle}
          </span>
          <h1 className="mt-3 text-2xl font-black text-slate-900 dark:text-slate-50">
            {copy.audioCheckTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {copy.audioCheckDesc}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {locale === 'tr'
              ? 'Her ses klibini sınav boyunca en fazla 3 kez oynatabilirsiniz. Metin dökümleri sınav bittikten sonra açılır.'
              : 'You can play each listening clip up to 3 times during the test. Transcripts unlock in Answer Review after finishing.'}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={runSoundCheck}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-5 py-3 text-sm font-bold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {copy.playTestClip}
            </button>
            <button
              type="button"
              onClick={() => {
                const now = Date.now();
                const updated = {
                  ...session,
                  startedAt: now,
                  deadlineAt: now + session.durationSeconds * 1000,
                };
                sessionRef.current = updated;
                setSession(updated);
                saveAssessmentSession(updated);
                setAudioChecked(true);
              }}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {soundCheckPlayed
                ? locale === 'tr'
                  ? 'Net Duyuyorum · Başla'
                  : 'I Hear Clearly · Start'
                : copy.startTest}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const answeredCount = Object.keys(session.answers).length;
  const totalDisplay = session.isAdaptive ? ADAPTIVE_MAX_QUESTIONS : session.questions.length;
  const progressPercent = session.isAdaptive
    ? Math.min(100, Math.round(((session.currentIndex + 1) / Math.max(ADAPTIVE_MIN_QUESTIONS, session.currentIndex + 1)) * 100))
    : Math.round((answeredCount / Math.max(1, session.questions.length)) * 100);

  return (
    <div className="em-page min-h-screen pb-14">
      {/* DISTRACTION-FREE STICKY EXAM BAR */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="truncate text-sm font-black text-slate-900 dark:text-slate-50">
              {session.testTitle}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {session.isAdaptive
                ? `${locale === 'tr' ? 'Soru' : 'Question'} ${session.currentIndex + 1} (${ADAPTIVE_MIN_QUESTIONS}–${ADAPTIVE_MAX_QUESTIONS})`
                : `${locale === 'tr' ? 'Soru' : 'Question'} ${session.currentIndex + 1} / ${session.questions.length} · ${answeredCount} ${locale === 'tr' ? 'cevaplandı' : 'answered'}`}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Timer */}
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-black ${
                timeLeft < 120
                  ? 'animate-pulse border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200'
                  : 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-200'
              }`}
              aria-label={copy.timeRemaining}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              {formatClock(timeLeft)}
            </div>

            {/* EN / TR toggle */}
            <div className="inline-flex rounded-xl border border-slate-200 p-0.5 dark:border-slate-700">
              {(['en', 'tr'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLocale(lang)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-bold uppercase ${
                    locale === lang ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {!session.isAdaptive && (
              <button
                type="button"
                onClick={() => setShowNavGrid((v) => !v)}
                className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                aria-expanded={showNavGrid}
              >
                <Grid className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{locale === 'tr' ? 'Harita' : 'Grid'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExitAndSave}
              className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              title={copy.exitConfirm}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{locale === 'tr' ? 'Kaydet & Çık' : 'Save & Exit'}</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 pt-6 sm:pt-8">
        {/* Adaptive IRT live confidence bar */}
        {session.isAdaptive && adaptiveEstimate && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900 dark:border-indigo-800/60 dark:bg-indigo-950/40 dark:text-indigo-200">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />
              {copy.adaptiveBadge}
            </span>
            <span className="font-semibold">
              {copy.confidenceLabel}: <strong>{adaptiveEstimate.confidencePercent}%</strong>
              {' · '}
              {session.currentIndex + 1}/{totalDisplay}
            </span>
          </div>
        )}

        {/* Fixed-test Question Grid Drawer */}
        {!session.isAdaptive && showNavGrid && (
          <section className="em-card rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>{locale === 'tr' ? 'Soru Gezgini' : 'Question Navigator'}</span>
              <span>
                {answeredCount}/{session.questions.length}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
              {session.questions.map((q, idx) => {
                const done = Boolean(session.answers[q.id]);
                const active = idx === session.currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`min-h-10 rounded-xl border text-xs font-black transition ${
                      active
                        ? 'border-blue-600 bg-blue-600 text-white ring-2 ring-blue-300'
                        : done
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ACTIVE QUESTION CARD */}
        {currentQuestion && (
          <article className="em-card rounded-3xl p-5 shadow-md sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-2">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {copy[currentQuestion.skill]}
                </span>
                <span>{currentQuestion.topic}</span>
              </span>
              {!session.isAdaptive && (
                <span className="rounded-lg border border-slate-200 px-2 py-0.5 text-[11px] dark:border-slate-700">
                  #{session.currentIndex + 1}
                </span>
              )}
            </div>

            {/* Reading Passage */}
            {currentQuestion.passage && (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-slate-700 dark:bg-slate-800/60">
                <h2 className="text-sm font-black uppercase tracking-wide text-blue-700 dark:text-blue-300">
                  {currentQuestion.passage.title}
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base dark:text-slate-100">
                  {currentQuestion.passage.text}
                </p>
              </div>
            )}

            {/* Listening Audio Clip */}
            {currentQuestion.audio && (
              <div className="mt-5">
                <ListeningAudioPlayer
                  clip={currentQuestion.audio}
                  locale={locale}
                  maxPlays={3}
                  allowTranscript={false}
                />
              </div>
            )}

            {/* Question Prompt */}
            <h1 className="mt-5 whitespace-pre-line text-lg font-bold leading-relaxed text-slate-900 sm:text-xl dark:text-slate-50">
              {currentQuestion.prompt}
            </h1>

            {/* Choices */}
            <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Answer choices">
              {currentQuestion.choices.map((choice) => {
                const selected = session.isAdaptive
                  ? pendingAdaptiveChoice === choice.id
                  : session.answers[currentQuestion.id] === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      if (session.isAdaptive) setPendingAdaptiveChoice(choice.id);
                      else selectFixedAnswer(currentQuestion.id, choice.id);
                    }}
                    className={`flex min-h-14 w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-3.5 text-left transition active:scale-[0.99] ${
                      selected
                        ? 'border-blue-600 bg-blue-50 text-blue-950 shadow-sm dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-50'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-blue-500/60'
                    }`}
                  >
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-black ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {choice.id}
                    </span>
                    <span className="text-sm font-semibold leading-snug sm:text-base">{choice.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Action Footer */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              {session.isAdaptive ? (
                <>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {locale === 'tr'
                      ? 'Her cevap zorluğu kademeli ayarlar.'
                      : 'Each response smoothly calibrates the next item.'}
                  </span>
                  <div className="flex items-center gap-2.5">
                    {Object.keys(session.answers).length >= ADAPTIVE_MIN_QUESTIONS && (
                      <button
                        type="button"
                        onClick={handleFinishClick}
                        className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200"
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" />
                        {locale === 'tr' ? 'Şimdi Bitir' : 'Finish Now'}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!pendingAdaptiveChoice}
                      onClick={submitAdaptiveAnswer}
                      className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {copy.submitAnswer}
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={session.currentIndex === 0}
                    onClick={() => goToIndex(session.currentIndex - 1)}
                    className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    {copy.previousQuestion}
                  </button>

                  <div className="flex items-center gap-2.5">
                    {session.currentIndex < session.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToIndex(session.currentIndex + 1)}
                        className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
                      >
                        {session.answers[currentQuestion.id] ? copy.nextQuestion : copy.skipQuestion}
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleFinishClick}
                        className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-emerald-700"
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" />
                        {copy.finishTest}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {!session.isAdaptive && session.currentIndex < session.questions.length - 1 && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleFinishClick}
                  className="text-xs font-bold text-slate-500 underline hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  {copy.finishTest}
                </button>
              </div>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
