'use client';

import React, { useEffect, useMemo, useState, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Mail } from 'lucide-react';
import { HOME_FAQ } from '@/lib/home-faq';
import type { HomeTestSummary } from '@/lib/home-test-types';
import GooglePlayPromo from '@/components/GooglePlayPromo';
import TestDiscovery from '@/components/TestDiscovery';
import { PRIMARY_TEST_CATEGORIES } from '@/lib/test-discovery';
import StudyProgress from '@/components/StudyProgress';
import DarkToggle from '@/components/DarkToggle';
import DiamondCard from '@/components/DiamondCard';
import LevelNavigation from '@/components/LevelNavigation';
import PracticeNavigation from '@/components/PracticeNavigation';
import IeltsGrammarNavigation from '@/components/IeltsGrammarNavigation';
import ExamPracticeNavigation from '@/components/ExamPracticeNavigation';
import ChallengeNavigation from '@/components/ChallengeNavigation';
 
const MEANING_LANGUAGE_OPTIONS = [
  { code: 'tr', label: 'Turkish' },
  { code: 'de', label: 'German' },
  { code: 'es', label: 'Spanish' },
  { code: 'it', label: 'Italian' },
  { code: 'fr', label: 'French' },
] as const;

type MeaningLanguageCode = (typeof MEANING_LANGUAGE_OPTIONS)[number]['code'];

function normalizeMeaningLanguage(value: string | null | undefined): MeaningLanguageCode | null {
  if (value === 'tr' || value === 'de' || value === 'es' || value === 'it' || value === 'fr') return value;
  return null;
}

function detectBrowserMeaningLanguage(): MeaningLanguageCode {
  if (typeof navigator === 'undefined') return 'tr';

  // navigator.languages reflects the browser Accept-Language preference list.
  const browserLanguages = [navigator.language, ...(navigator.languages || [])];

  for (const language of browserLanguages) {
    const prefix = String(language || '').toLowerCase().split('-')[0];
    if (prefix === 'de') return 'de';
    if (prefix === 'es') return 'es';
    if (prefix === 'it') return 'it';
    if (prefix === 'fr') return 'fr';
  }

  return 'tr';
}

// --- TEST TANIMLARI ---
const quickTest = { title: 'Quick Placement Test', slug: 'quick-placement' };
const megaTest = { title: 'Grammar Mega Test (100Q)', slug: 'grammar-mega-test-100' };
const vocabTest = { title: 'Vocabulary B1-C1 (50Q)', slug: 'vocab-b1-c1-50' };
const raceTest = { title: 'Global Race Mode', href: '/race' };
const ieltsTest = { title: 'IELTS Grammar (50Q)', slug: 'ielts-grammar' };

// YDS TESTLERİ
const ydsVocabHub = { title: 'YDS 5000 Words (100 Mini Tests)', slug: 'yds-5000-vocab-hub' };
const ydsGrammarTest = { title: 'YDS Grammar Practice (100Q)', slug: 'yds-grammar-practice' };
const ydsPhrasalTest = { title: 'YDS Phrasal Verbs (100Q)', slug: 'yds-phrasal-verbs' };
const ydsReadingTest = { title: 'YDS Reading (40Q)', slug: 'yds-reading' };
const ydsSynonymTest = { title: 'YDS Synonyms (Advanced)', slug: 'yds-synonyms' };
const globalVocabHub = { title: 'Vocabulary Global', slug: 'global-vocab-hub' };
const ydsConjunctionTest = { title: 'YDS Conjunctions (Bağlaçlar)', slug: 'yds-conjunctions' };

// Grammar Focus testleri
const grammarTests = [
  { title: 'Perfect Tenses', slug: 'test-perfect-past' },
  { title: 'Conditionals', slug: 'test-conditionals' },
  { title: 'Relative Clauses', slug: 'test-relatives' },
  { title: 'Articles', slug: 'test-articles' },
  { title: 'Mixed Tenses', slug: 'test-tenses-mixed' },
  { title: 'Passive Voice (Adv)', slug: 'test-passive-voice' },
  { title: 'Reported Speech (Adv)', slug: 'test-reported-speech' },
  { title: 'Gerunds & Infinitives', slug: 'test-gerunds-infinitives' },
  { title: 'Noun/Adj/Adv Clauses', slug: 'test-clauses-advanced' },
  { title: 'Modal Verbs (Adv)', slug: 'test-modals-advanced' },
  { title: 'Prepositions (Adv)', slug: 'test-prepositions-advanced' },
];


// LocalStorage keys
const LS_PREMIUM = 'em_is_premium';
const LS_LAST = 'em_last_test';
const LS_MEANING_LANGUAGE = 'em_yds5000_meaning_language';
const GLOBAL_VOCAB_QUESTIONS_PER_TEST = 25;
const GLOBAL_VOCAB_DURATION_MIN = 15;
const EN_DE_QUESTIONS_PER_TEST = 50;
const EN_DE_DURATION_MIN = 25;
const TURKISH_GREEK_QUESTIONS_PER_TEST = 50;
const TURKISH_GREEK_DURATION_MIN = 25;
const DAILY_ENGLISH_QUESTIONS_PER_TEST = 50;
const DAILY_ENGLISH_DURATION_MIN = 25;

// Save / load helpers (safe)
function safeJsonParse<T>(raw: string | null, fallback: T): T {
  try {
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readHomeSetting(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

// --- ANA BİLEŞEN İÇERİĞİ ---
function HomeQuerySync({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString();
  useEffect(() => { onChange(query); }, [query, onChange]);
  return null;
}

function HomeContent({ summary }: { summary: HomeTestSummary }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [queryReady, setQueryReady] = useState(false);
  const searchParams = useMemo(() => new URLSearchParams(query), [query]);
  const syncQuery = useCallback((nextQuery: string) => {
    setQuery(nextQuery);
    setQueryReady(true);
  }, []);
  const restartSlug = searchParams.get('restart');

  const [isRestarting, setIsRestarting] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [showYds3750Hub, setShowYds3750Hub] = useState(false);
  const [showGlobalVocabHub, setShowGlobalVocabHub] = useState(false);
  const [showEnglishDeutschHub, setShowEnglishDeutschHub] = useState(false);
  const [showTurkishGreekHub, setShowTurkishGreekHub] = useState(false);
  const [showDailyEnglishHub, setShowDailyEnglishHub] = useState(false);
  const [meaningLanguage, setMeaningLanguage] = useState<MeaningLanguageCode>('tr');
  const [englishDeutschWords, setEnglishDeutschWords] = useState<Array<{ word: string; meaning: string }>>([]);
  const [lastTest, setLastTest] = useState<{ title: string; slug: string; at: string } | null>(null);

  const validGlobalVocabWordCount = summary.globalVocabularyWords;
  const globalVocabTestCount = Math.floor(validGlobalVocabWordCount / GLOBAL_VOCAB_QUESTIONS_PER_TEST);
  const validEnglishDeutschWordCount = englishDeutschWords.length;
  const englishDeutschTestCount = Math.floor(validEnglishDeutschWordCount / EN_DE_QUESTIONS_PER_TEST);
  const validTurkishGreekWordCount = summary.turkishGreekWords;
  const turkishGreekTestCount = Math.floor(validTurkishGreekWordCount / TURKISH_GREEK_QUESTIONS_PER_TEST);
  const validDailyEnglishWordCount = summary.dailyEnglishWords;
  const dailyEnglishTestCount = Math.floor(validDailyEnglishWordCount / DAILY_ENGLISH_QUESTIONS_PER_TEST);
  const availableExamTests = Object.keys(summary.examQuestionCounts).map(Number);
  const launchInProgress = useRef(false);
  const [launchError, setLaunchError] = useState('');
  const [isLaunching, setIsLaunching] = useState(false);
  const [isLoadingDeutsch, setIsLoadingDeutsch] = useState(false);
  const [deutschLoadError, setDeutschLoadError] = useState(false);
  const [deutschLoadVersion, setDeutschLoadVersion] = useState(0);

  useEffect(() => {
    if (!queryReady || typeof window === 'undefined') return;

    const urlLang = normalizeMeaningLanguage(searchParams.get('lang'));
    const storedLang = normalizeMeaningLanguage(readHomeSetting(LS_MEANING_LANGUAGE));
    const browserLang = detectBrowserMeaningLanguage();
    const nextLanguage = urlLang ?? storedLang ?? browserLang;

    // Infer the initial preference locally. Updating the URL here would trigger
    // another server navigation and hydration work on every homepage arrival.
    // Explicit changes below still update the URL so that the choice is shareable.
    setMeaningLanguage(nextLanguage);
  }, [searchParams, queryReady]);

  const handleMeaningLanguageChange = useCallback(
    (language: MeaningLanguageCode) => {
      setMeaningLanguage(language);

      try {
        localStorage.setItem(LS_MEANING_LANGUAGE, language);
      } catch {}

      const params = new URLSearchParams(searchParams.toString());
      params.set('lang', language);
      router.replace(`?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Load premium + last test
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const p = readHomeSetting(LS_PREMIUM);
    setIsPremium(p === '1' || p === 'true');

    const last = safeJsonParse<{ title: string; slug: string; at: string } | null>(readHomeSetting(LS_LAST), null);
    if (last?.slug && last?.title) setLastTest(last);
  }, []);

  useEffect(() => {
    if ((!showEnglishDeutschHub && !restartSlug?.startsWith('english-deutsch-mini-')) || englishDeutschWords.length) return;
    let cancelled = false;
    setIsLoadingDeutsch(true);
    setDeutschLoadError(false);

    const loadEnglishDeutschWords = async () => {
      try {
        const res = await fetch('/api/english-deutsch-words');
        if (!res.ok) throw new Error('Word list unavailable');
        const data = (await res.json()) as Array<{ word?: string; meaning?: string }>;
        if (cancelled || !Array.isArray(data)) return;

        const cleaned = data
          .map((x) => ({
            word: String(x?.word ?? '').trim(),
            meaning: String(x?.meaning ?? '').trim(),
          }))
          .filter((x) => x.word && x.meaning);

        if (!cleaned.length) throw new Error('Word list is empty');
        setEnglishDeutschWords(cleaned);
      } catch {
        if (!cancelled) setDeutschLoadError(true);
      } finally {
        if (!cancelled) setIsLoadingDeutsch(false);
      }
    };

    loadEnglishDeutschWords();
    return () => {
      cancelled = true;
    };
  }, [showEnglishDeutschHub, restartSlug, englishDeutschWords.length, deutschLoadVersion]);

  const startTest = useCallback(async (testSlug: string) => {
    if (launchInProgress.current) return;
    launchInProgress.current = true;
    setIsLaunching(true);
    setLaunchError('');
    try {
      const { launchHomeTest } = await import('@/lib/home-test-launcher');
      launchHomeTest({
        testSlug, meaningLanguage, englishDeutschWords, router,
        saveLast: (title, slug) => {
          try {
            const payload = { title, slug, at: new Date().toISOString() };
            localStorage.setItem(LS_LAST, JSON.stringify(payload));
            setLastTest(payload);
          } catch {}
        },
      });
    } catch {
      setLaunchError('Your test could not be loaded. Please check your connection and try again.');
      setIsRestarting(false);
    } finally {
      launchInProgress.current = false;
      setIsLaunching(false);
    }
  }, [meaningLanguage, englishDeutschWords, router]);

  // restart parametresi ile otomatik başlat
  useEffect(() => {
    if (!restartSlug || (restartSlug.startsWith('english-deutsch-mini-') && !englishDeutschWords.length)) return;
    setIsRestarting(true);
    const timer = setTimeout(() => startTest(restartSlug), 250);
    return () => clearTimeout(timer);
  }, [restartSlug, startTest, englishDeutschWords.length]);

  if (isRestarting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold text-[rgb(var(--text))] dark:text-slate-100 animate-pulse">Starting New Test...</h2>
        <p className="text-[rgb(var(--muted))] dark:text-slate-400 mt-2">Preparing your test</p>
      </div>
    );
  }

  const freeMiniCount = 100; // Premium yoksa ilk 8 mini test ücretsiz gibi düşün

  return (
    <div className="min-h-screen bg-[rgb(var(--bg))] text-[rgb(var(--text))]">
      <Suspense fallback={null}><HomeQuerySync onChange={syncQuery} /></Suspense>
      <div className="sticky top-0 z-30 border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))/0.82] backdrop-blur">
        <div className="w-full max-w-6xl mx-auto px-4 py-4 grid grid-cols-[1fr_auto] items-center gap-3 sm:flex sm:justify-between">
          <div className="order-1 shrink-0 font-black tracking-tight text-lg sm:text-xl">EnglishMeter</div>
          <div className="order-3 col-span-2 flex flex-wrap items-center justify-end gap-2 sm:order-2 sm:ml-auto sm:gap-3">
            <details className="relative sm:hidden">
              <summary className="cursor-pointer rounded-xl px-3 py-3 text-sm font-bold focus-visible:ring-2 focus-visible:ring-blue-500">Tests</summary>
              <nav aria-label="Mobile test menu" className="absolute left-0 top-full z-40 mt-2 w-60 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-2 shadow-xl">
                <Link href="/games/english-quest" className="block rounded-xl px-3 py-3 text-sm font-black text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 mb-1">
                  English Quest (2D RPG) · NEW
                </Link>
                {PRIMARY_TEST_CATEGORIES.map((category) => (
                  <Link key={category.href} href={category.href} prefetch={false} data-analytics-category={category.category} data-analytics-placement="mobile-menu"
                    className="block rounded-xl px-3 py-3 text-sm font-semibold hover:bg-blue-50 dark:hover:bg-slate-800">{category.title}</Link>
                ))}
                <Link href="/english-tests" className="block rounded-xl px-3 py-3 text-sm font-semibold">All English tests</Link>
              </nav>
            </details>
            <Link
              href="/games/english-quest"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs sm:text-sm font-black text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-500 transition"
            >
              <span>English Quest RPG</span>
              <span className="rounded-full bg-amber-300 px-1.5 py-0.5 text-[9px] font-black uppercase text-slate-950">NEW</span>
            </Link>
            <Link href="/android-app" prefetch={false} className="hidden min-h-11 items-center px-2 text-sm font-bold text-blue-700 hover:underline dark:text-blue-300 lg:inline-flex">Android App</Link>
            <a href="#level-tests" className="hidden sm:inline-flex px-2 py-2 text-sm font-bold text-blue-700 dark:text-blue-300 hover:underline">Levels</a>
            <DarkToggle />
            <button onClick={() => startTest(quickTest.slug)} className="diamond-btn">
              Start Test
            </button>
          </div>
          <Link
            href="/contact"
            className="order-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-base font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:order-3 sm:px-6"
          >
            <Mail className="h-5 w-5" aria-hidden="true" />
            Contact
          </Link>
        </div>
      </div>

      {restartSlug?.startsWith('english-deutsch-mini-') && deutschLoadError && (
        <div role="alert" className="mx-auto max-w-6xl px-4 py-3 text-sm">English / Deutsch tests could not be loaded. <button onClick={() => setDeutschLoadVersion((value) => value + 1)} className="min-h-11 font-bold underline">Try again</button></div>
      )}
      {(isLaunching || launchError) && (
        <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-2xl border border-blue-200 bg-white p-4 text-center text-sm font-semibold text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white" role={launchError ? 'alert' : 'status'} aria-live="polite">
          {launchError || 'Preparing your test…'}
        </div>
      )}
      {/* HERO */}
      <section className="w-full max-w-6xl mx-auto px-4 py-8 sm:py-12">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100 mb-3">
              EnglishMeter · FREE ENGLISH TESTS
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight mb-3">
              Find your English level
              <span className="text-blue-600"> in minutes.</span>
            </h1>

            <p className="text-[rgb(var(--muted))] text-base sm:text-lg leading-relaxed mb-5">
              Online English grammar tests, CEFR level quizzes (A1–C2) and quick placement exams with instant results and detailed review.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3">
              <Link
                href="/english-level-test"
                className="diamond-btn px-6 py-3 text-sm sm:text-base"
              >
                Check your English level
              </Link>

              <Link
                href="/games/english-quest"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-6 py-3 font-black text-white text-sm sm:text-base shadow-lg shadow-emerald-600/25 transition"
              >
                Play English Quest (2D RPG)
              </Link>

              <Link
                href="/english-tests"
                className="diamond-card inline-flex items-center justify-center px-6 py-3 font-semibold text-sm sm:text-base hover:bg-white/70 dark:hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--ring))] focus-visible:ring-offset-2"
              >
                Browse all tests
              </Link>
            </div>

            {/* Restart the last test; saved attempts are in StudyProgress below. */}
            {lastTest && (
              <div className="mt-5 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => startTest(lastTest.slug)}
                  className="diamond-btn px-6 py-3 text-sm sm:text-base"
                >
                  ↻ Repeat: {lastTest.title}
                </button>
                <Link
                  href="/mistakes"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-red-50 text-red-700 font-semibold text-sm sm:text-base border border-red-200 hover:bg-red-100 transition"
                >
                  📕 Mistake Bank
                </Link>
              </div>
            )}
          </div>

          <div className="hidden md:block">
            <div className="relative mx-auto max-w-sm">
              <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-500 p-6 shadow-2xl text-white">
                <div className="text-sm font-semibold opacity-80 mb-2">Sample result</div>
                <div className="text-4xl font-black mb-1">B2</div>
                <div className="text-sm opacity-90 mb-4">Upper-Intermediate · 78% accuracy</div>
                <div className="w-full h-2 rounded-full bg-blue-300/40 mb-3 overflow-hidden">
                  <div className="h-full w-3/4 bg-white/90 rounded-full" />
                </div>
                <p className="text-xs opacity-90">
                  Take the 30-question placement test for an estimated grammar and vocabulary level, or choose a topic test with answer review.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURED ENGLISH QUEST 2D RPG BANNER (TOP OF HOMEPAGE) */}
        <div className="mt-8">
          <Link
            href="/games/english-quest"
            className="group relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 rounded-3xl p-6 sm:p-8 border-2 border-emerald-500/50 shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 transform hover:-translate-y-0.5 text-left flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500 rounded-full opacity-15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 left-1/3 w-56 h-56 bg-amber-400 rounded-full opacity-10 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-400/15 rounded-full text-amber-300 text-xs font-black uppercase tracking-wider mb-2.5 border border-amber-400/30">
                NEW · 2D RPG GAME · WORLD 1: GREEN FOREST (A1)
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
                English Quest: The Language Adventure
              </h2>
              <p className="text-emerald-100/85 text-sm sm:text-base leading-relaxed">
                Choose <strong className="text-emerald-300">Warrior, Mage, Archer, or Knight</strong>, explore Green Forest,
                open treasure chests, and battle monsters using 460+ A1 English grammar and vocabulary questions.
              </p>
              <div className="mt-3.5 flex flex-wrap gap-2 text-[11px] font-bold text-emerald-200/90">
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">4 Hero Classes</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">460+ A1 Questions</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">Forest Orc Mini Boss</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">Free · Desktop &amp; Mobile</span>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-4 shrink-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 shadow-xl shadow-emerald-500/30 group-hover:scale-110 transition-transform">
                <svg viewBox="0 0 24 24" className="w-8 h-8 sm:w-9 sm:h-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
                  <path d="M13 19l6-6" />
                  <path d="M16 16l4 4" />
                  <path d="M19 21l2-2" />
                </svg>
              </div>
              <div>
                <div className="text-amber-300 font-black uppercase tracking-widest text-xs">Play Free Now</div>
                <div className="text-white font-black text-lg">Start Quest →</div>
              </div>
            </div>
          </Link>
        </div>

        <div className="mt-6 sm:mt-8">
          <GooglePlayPromo variant="Homepage" language="en" />
        </div>
      </section>

      <TestDiscovery entries={summary.searchTests} />
      <div className="mx-auto w-full max-w-6xl px-4 pb-10"><StudyProgress /></div>
      <ChallengeNavigation />
      <LevelNavigation />
      <IeltsGrammarNavigation />
      <ExamPracticeNavigation />
      <PracticeNavigation />
      <div className="mx-auto w-full max-w-6xl px-4 text-left">
        {/* Premium teaser */}
        <DiamondCard className="mt-6 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-black">Premium (Coming soon)</div>
              <div className="text-xs text-[rgb(var(--muted))] mt-1 leading-relaxed">
                Unlock all YDS 3750 mini tests + extra packs + analytics.
              </div>
            </div>
            <button
              onClick={() => {
                // şimdilik demo: premium toggle
                const next = !isPremium;
                setIsPremium(next);
                try { localStorage.setItem(LS_PREMIUM, next ? '1' : '0'); } catch {}
              }}
              className={`diamond-card px-4 py-2 rounded-xl text-xs font-bold border transition ${
                isPremium
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-50 text-slate-700 border-[rgb(var(--border))] hover:bg-slate-100'
              }`}
            >
              {isPremium ? '✅ Premium Active (demo)' : '🔒 Enable Premium (demo)'}
            </button>
          </div>
        </DiamondCard>
      </div>

      {/* MAIN */}
      <div className="flex flex-col items-center justify-center px-4 pb-20 pt-4">
        <div id="all-tests" className="w-full max-w-6xl mx-auto text-center">

          <h2 className="text-2xl sm:text-3xl font-black mb-6 text-left">Game Modes</h2>

          {/* GAME MODES (Öne Çıkan RPG & Flashcards Düzeni) */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">

  {/* ENGLISH QUEST 2D RPG */}
  <Link
    href="/games/english-quest"
    className="group relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 rounded-3xl p-8 border-2 border-emerald-500/45 shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 transform hover:-translate-y-1 text-left lg:col-span-3 flex flex-col md:flex-row md:items-center justify-between gap-6"
  >
    <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-500 rounded-full opacity-15 blur-3xl pointer-events-none" />
    <div className="absolute -bottom-16 left-1/3 w-56 h-56 bg-amber-400 rounded-full opacity-10 blur-3xl pointer-events-none" />

    <div className="relative z-10 max-w-2xl">
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-400/15 rounded-full text-amber-300 text-xs font-black uppercase tracking-wider mb-3 border border-amber-400/30">
        NEW · 2D RPG ADVENTURE · WORLD 1 (A1)
      </div>
      <h3 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
        English Quest: The Language Adventure
      </h3>
      <p className="text-emerald-100/85 text-sm md:text-base leading-relaxed">
        Choose <strong className="text-emerald-300">Warrior, Mage, Archer, or Knight</strong>, explore Green Forest,
        open treasure chests, and defeat monsters using real A1 English grammar and vocabulary battles.
      </p>
      <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-emerald-200/90">
        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">4 Hero Classes</span>
        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">460+ A1 Questions</span>
        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">Forest Orc Mini Boss</span>
        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1">Desktop &amp; Mobile</span>
      </div>
    </div>

    <div className="relative z-10 flex items-center gap-4 shrink-0">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 shadow-xl shadow-emerald-500/30 group-hover:scale-110 transition-transform">
        <svg viewBox="0 0 24 24" className="w-9 h-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
          <path d="M13 19l6-6" />
          <path d="M16 16l4 4" />
          <path d="M19 21l2-2" />
        </svg>
      </div>
      <div>
        <div className="text-amber-300 font-black uppercase tracking-widest text-xs">Play Free Now</div>
        <div className="text-white font-black text-lg">Start Quest →</div>
      </div>
    </div>
  </Link>

  {/* 🧠 FLASHCARDS - ÖNE ÇIKAN (Geniş Kart) */}
  <a
    href="/flashcards"
    className="group relative overflow-hidden bg-gradient-to-br from-emerald-900 to-emerald-950 rounded-3xl p-8 border border-emerald-800 shadow-xl hover:shadow-emerald-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left lg:col-span-2 flex flex-col justify-between"
  >
    <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-emerald-500 rounded-full opacity-10 blur-3xl"></div>
    <div className="relative z-10">
      <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 rounded-full text-emerald-400 text-xs font-bold uppercase mb-4 border border-emerald-500/30">
        🧠 Most Popular Study Mode
      </div>
      <h3 className="text-3xl md:text-4xl font-black text-white mb-3">English Flashcards</h3>
      <p className="text-emerald-200/80 text-sm md:text-base max-w-lg leading-relaxed">
        Study academic vocabulary or try <strong className="text-emerald-300">1,600 everyday verbs and phrasal verbs</strong> with example sentences.
        Tap a card to see the Turkish translation.
      </p>
    </div>
    
    <div className="relative z-10 mt-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
          <span className="text-2xl font-bold">↺</span>
        </div>
        <div className="text-xs">
          <div className="text-emerald-400 font-black uppercase tracking-widest">Start Memorizing</div>
          <div className="text-emerald-300 font-medium">3 decks · Saved progress</div>
        </div>
      </div>
    </div>
  </a>
 <a
  href="/vocab-es"
  className="group relative overflow-hidden bg-gradient-to-br from-yellow-900 to-amber-950 rounded-3xl p-6 border border-yellow-800 shadow-xl hover:shadow-yellow-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left"
>
  <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-yellow-500 rounded-full opacity-10 blur-xl"></div>
  <div className="relative z-10">
    <div className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-500/10 rounded-full text-yellow-300 text-[10px] font-bold uppercase mb-3">
      🇪🇸 Spanish
    </div>
    <h3 className="text-2xl font-black text-white mb-1">Vocab Tests (EN → ES)</h3>
    <p className="text-yellow-200 text-xs mb-4">Finish anytime · review answered words.</p>
    <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-amber-950 font-black">▶</div>
  </div>
</a>
 {/* 🇸🇦 DAILY EN → AR VOCAB TEST (Finish Anytime) */}
<a
  href="/vocab-finish-ar"
  className="group relative overflow-hidden
             bg-gradient-to-br from-amber-900 to-amber-950
             rounded-3xl p-6 border border-amber-800
             shadow-xl hover:shadow-amber-500/20
             transition-all duration-300
             transform hover:-translate-y-1 text-left"
>
  <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-amber-400 rounded-full opacity-10 blur-xl" />

  <div className="relative z-10 flex flex-col h-full justify-between">
    <div>
      <div className="inline-flex items-center gap-1 px-2 py-1
                      bg-amber-400/10 rounded-full
                      text-amber-300 text-[10px]
                      font-bold uppercase mb-3">
        🇸🇦 Finish Anytime
        <span className="ml-1 px-2 py-[2px] rounded-full bg-amber-400/15 text-amber-200">
          AR
        </span>
      </div>

      <h3 className="text-2xl font-black text-white mb-1">
        🇸🇦 Vocab Tests (EN → AR) 
      </h3>

      <p className="text-amber-200 text-xs mb-4 leading-relaxed">
        Finish anytime → Arabic meaning + EN sentence + AR translation.
      </p>
    </div>

    <div className="w-11 h-11 bg-amber-400 rounded-full
                    flex items-center justify-center
                    text-amber-950 font-black">
      ▶
    </div>
  </div>
</a>



 {/* 🇹🇷 Vocab EN → TR TEST (Finish Anytime) */}
<a
  href="/vocab-finish"
  className="group relative overflow-hidden
             bg-gradient-to-br from-cyan-900 to-cyan-950
             rounded-3xl p-6 border border-cyan-800
             shadow-xl hover:shadow-cyan-500/20
             transition-all duration-300
             transform hover:-translate-y-1 text-left"
>
  <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-cyan-400 rounded-full opacity-10 blur-xl"></div>

  <div className="relative z-10 flex flex-col h-full justify-between">
    <div>
      <div className="inline-flex items-center gap-1 px-2 py-1
                      bg-cyan-400/10 rounded-full
                      text-cyan-300 text-[10px]
                      font-bold uppercase mb-3">
        🇹🇷 Finish Anytime
      </div>

      <h3 className="text-2xl font-black text-white mb-1">
        Vocab Tests (EN → TR) 
      </h3>

      <p className="text-cyan-200 text-xs mb-4">
        Finish anytime → Turkish meaning + EN sentence + TR translation.
      </p>
    </div>

    <div className="w-11 h-11 bg-cyan-400 rounded-full
                    flex items-center justify-center
                    text-cyan-950 font-black">
      ▶
    </div>
  </div>
</a>


  {/* ⚡ SPEEDRUN */}
  <a
    href="/speedrun"
    className="group relative overflow-hidden bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-3xl p-6 border border-indigo-800 shadow-xl hover:shadow-yellow-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left"
  >
    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-yellow-500 rounded-full opacity-10 blur-xl"></div>
    <div className="relative z-10">
      <div className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-500/10 rounded-full text-yellow-400 text-[10px] font-bold uppercase mb-3">
        ⚡ Fast
      </div>
      <h3 className="text-2xl font-black text-white mb-1">SpeedRun</h3>
      <p className="text-indigo-200 text-xs mb-4">120 seconds challenge.</p>
      <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-indigo-950 font-bold group-hover:rotate-12 transition-transform">▶</div>
    </div>
  </a>

  {/* 🏆 RACE ARENA */}
  <a
    href="/race"
    className="group relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 border border-slate-700 shadow-xl hover:shadow-blue-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left"
  >
    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-500 rounded-full opacity-10 blur-xl"></div>
    <div className="relative z-10">
      <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-500/10 rounded-full text-blue-400 text-[10px] font-bold uppercase mb-3">
        🏆 Live
      </div>
      <h3 className="text-2xl font-black text-white mb-1">Race Arena</h3>
      <p className="text-slate-400 text-xs mb-4">Compete with others.</p>
      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">⚔</div>
    </div>
  </a>

  {/* 🎙️ SPEAKING */}
  <a
    href="/speaking"
    className="group relative overflow-hidden bg-gradient-to-br from-rose-900 to-rose-950 rounded-3xl p-6 border border-rose-800 shadow-xl hover:shadow-rose-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left"
  >
    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-rose-500 rounded-full opacity-10 blur-xl"></div>
    <div className="relative z-10 flex flex-col h-full justify-between">
      <div>
        <div className="inline-flex items-center gap-1 px-2 py-1 bg-rose-500/10 rounded-full text-rose-300 text-[10px] font-bold uppercase mb-3">
          🎙️ Speaking
        </div>
        <h3 className="text-2xl font-black text-white mb-1">AI Conversations</h3>
        <p className="text-rose-200 text-xs mb-4">Daily real-life scenarios.</p>
      </div>
      <div className="w-11 h-11 bg-rose-400 rounded-full flex items-center justify-center text-rose-950 font-black">▶</div>
    </div>
  </a>

  {/* 🔤 VERB SENSE */}
  <a
    href="/verbsense"
    className="group relative overflow-hidden bg-gradient-to-br from-indigo-800 to-indigo-950 rounded-3xl p-6 border border-indigo-700 shadow-xl hover:shadow-indigo-500/30 transition-all duration-300 transform hover:-translate-y-1 text-left"
  >
    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-indigo-400 rounded-full opacity-10 blur-xl"></div>
    <div className="relative z-10 flex flex-col h-full justify-between">
      <div>
        <div className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-400/10 rounded-full text-indigo-300 text-[10px] font-bold uppercase mb-3">
          🔤 Grammar
        </div>
        <h3 className="text-2xl font-black text-white mb-1">Verb Sense</h3>
        <p className="text-indigo-200 text-xs mb-4">Master natural usage.</p>
      </div>
      <div className="w-11 h-11 bg-indigo-400 rounded-full flex items-center justify-center text-indigo-950 font-black">▶</div>
    </div>
  </a>

  {/* 🔊 MATCHING GAME */}
  <a
    href="/matching"
    className="group relative overflow-hidden bg-gradient-to-br from-teal-900 to-teal-950 rounded-3xl p-6 border border-teal-800 shadow-xl hover:shadow-teal-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left"
  >
    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-teal-400 rounded-full opacity-10 blur-xl"></div>
    <div className="relative z-10 flex flex-col h-full justify-between">
      <div>
        <div className="inline-flex items-center gap-1 px-2 py-1 bg-teal-400/10 rounded-full text-teal-300 text-[10px] font-bold uppercase mb-3">
          🔊 Vocab
        </div>
        <h3 className="text-2xl font-black text-white mb-1">Matching Game</h3>
        <p className="text-teal-200 text-xs mb-4">Word to sound matching.</p>
      </div>
      <div className="w-11 h-11 bg-teal-400 rounded-full flex items-center justify-center text-teal-950 font-black">▶</div>
    </div>
  </a>

  {/* 🧩 PHRASAL PUZZLE */}
  <a
    href="/phrasal-puzzle"
    className="group relative overflow-hidden bg-gradient-to-br from-fuchsia-900 to-fuchsia-950 rounded-3xl p-6 border border-fuchsia-800 shadow-xl hover:shadow-fuchsia-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left"
  >
    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-fuchsia-500 rounded-full opacity-10 blur-xl"></div>
    <div className="relative z-10">
      <div className="inline-flex items-center gap-1 px-2 py-1 bg-fuchsia-500/10 rounded-full text-fuchsia-300 text-[10px] font-bold uppercase mb-3">
        🧩 Logic
      </div>
      <h3 className="text-2xl font-black text-white mb-1">Phrasal Puzzle</h3>
      <p className="text-fuchsia-200 text-xs mb-4">Fast phrasal verb builder.</p>
      <div className="w-10 h-10 bg-fuchsia-500 rounded-full flex items-center justify-center text-white font-bold">✦</div>
    </div>
  </a>

  {/* 📕 MISTAKE BANK */}
  <Link
    href="/mistakes"
    className="group relative overflow-hidden bg-gradient-to-br from-red-900 to-red-950 rounded-3xl p-6 border border-red-800 shadow-xl hover:shadow-red-500/20 transition-all duration-300 transform hover:-translate-y-1 text-left"
  >
    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-red-500 rounded-full opacity-10 blur-xl"></div>
    <div className="relative z-10">
      <div className="inline-flex items-center gap-1 px-2 py-1 bg-red-500/10 rounded-full text-red-300 text-[10px] font-bold uppercase mb-3">
        📕 Review
      </div>
      <h3 className="text-2xl font-black text-white mb-1">Mistake Bank</h3>
      <p className="text-red-200 text-xs mb-4">Your personalized review.</p>
      <div className="flex items-center justify-between mt-2">
        <div className="text-[10px] text-red-300/60 font-semibold uppercase tracking-widest">Smart Practice</div>
        <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-red-950 font-black group-hover:scale-110 transition-transform">▶</div>
      </div>
    </div>
  </Link>
</div>

<h2 className="text-2xl sm:text-3xl font-black mb-6 text-left">All Tests</h2>
{/* MAIN TESTS GRID */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
  <button
    onClick={() => startTest(quickTest.slug)}
    className="flex flex-col items-center justify-center px-6 py-8 rounded-2xl bg-blue-600 text-white text-xl font-black shadow-xl hover:bg-blue-700 transition-all"
  >
    <div>{quickTest.title}</div>
    <div className="mt-2 text-xs font-semibold">30Q · 20 min · Estimated level</div>

  </button>

  <button
    onClick={() => startTest(megaTest.slug)}
    className="flex flex-col items-center justify-center px-6 py-8 rounded-2xl bg-purple-600 text-white text-xl font-black shadow-xl hover:bg-purple-700 transition-all"
  >
    <div>{megaTest.title}</div>
    <div className="mt-2 text-xs font-semibold opacity-90">100Q · Timed · Deep review</div>

  </button>

  <Link
    href="/advanced-tests"
    className="group relative overflow-hidden rounded-2xl p-6 md:p-7 text-left bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700 text-white shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-indigo-500/30"
  >
    <div className="absolute -top-12 -right-10 w-36 h-36 bg-white/20 rounded-full blur-3xl"></div>
    <div className="relative z-10 flex flex-col justify-between h-full min-h-[160px]">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-[10px] font-black uppercase mb-3 border border-white/20">
          ✨ Advanced Practice
        </div>
        <div className="text-2xl font-black leading-tight">Advanced English Tests</div>
        <div className="mt-2 text-xs text-white/90 leading-relaxed">10 tests · {summary.advancedQuestionRange} questions · 45 min · B2–C1</div>
      </div>
      <div className="mt-6 w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-indigo-700 text-2xl font-black shadow-lg group-hover:scale-110 transition-transform">
        ▶
      </div>
    </div>
  </Link>

  {/* 🔥 YDS 5000 HERO (GRID ITEM) */}
  <div className="flex flex-col gap-3">
    <button
      type="button"
      onClick={() => {
        const next = !showYds3750Hub;
        setShowYds3750Hub(next);
        if (!next) return;

        setTimeout(() => {
          document.getElementById("yds3750hub")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      }}
      className={`group relative overflow-hidden rounded-2xl p-6 md:p-7 text-left
        bg-gradient-to-br from-orange-600 via-orange-700 to-amber-600
        text-white shadow-xl transition-all duration-300 transform hover:-translate-y-1
        hover:shadow-orange-500/30
        ${showYds3750Hub ? "ring-2 ring-amber-200 ring-offset-2 ring-offset-white" : ""}`}
    >
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-300 opacity-20 rounded-full blur-3xl"></div>

      <div className="relative z-10 flex flex-col justify-between h-full">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-[10px] font-black uppercase mb-3 border border-white/20">
            📚 Vocabulary Mega Pack
          </div>

          <div className="text-2xl font-black leading-tight">YDS 5000 Mini Tests</div>

          <div className="mt-2 text-xs text-white/90 leading-relaxed">
            100 mini test · <span className="font-black">50 soru</span> · 25 dakika
            <br />
            Aynı test numarası → aynı sorular
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="text-[11px] font-bold text-white/90">
            {isPremium ? "✅ Premium unlocked" : `🔒 Free: first ${freeMiniCount}`}
          </div>

          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-orange-700 text-2xl font-black shadow-lg group-hover:scale-110 transition-transform">
            {showYds3750Hub ? "×" : "▶"}
          </div>
        </div>
      </div>
    </button>

    <label className="rounded-2xl border border-orange-200 bg-white/95 p-3 text-left shadow-sm dark:border-orange-900/60 dark:bg-slate-900">
      <span className="block text-[11px] font-black uppercase tracking-wide text-orange-700 dark:text-orange-300">
        Meaning Language
      </span>
      <select
        value={meaningLanguage}
        onChange={(event) => handleMeaningLanguageChange(event.target.value as MeaningLanguageCode)}
        className="mt-2 w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm font-bold text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50"
        aria-label="Meaning Language"
      >
        {MEANING_LANGUAGE_OPTIONS.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="mt-2 block text-[11px] font-semibold text-orange-800 dark:text-orange-200">
        Questions and answer choices use this language. Missing translations fall back to Turkish.
      </span>
    </label>
  </div>

  <DiamondCard
    as="button"
    onClick={() => {
      const next = !showGlobalVocabHub;
      setShowGlobalVocabHub(next);
      if (!next) return;

      setTimeout(() => {
        document.getElementById('globalVocabHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }}
    className={`group relative overflow-hidden rounded-2xl p-6 md:p-7 text-left
      bg-gradient-to-br from-blue-600 via-indigo-700 to-cyan-600 text-white shadow-xl transition-all duration-300
      transform hover:-translate-y-1 hover:shadow-cyan-500/30 ${
        showGlobalVocabHub ? 'ring-2 ring-cyan-200 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
      }`}
  >
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-300 opacity-20 rounded-full blur-3xl"></div>
    <div className="relative z-10 flex flex-col justify-between h-full">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-[10px] font-black uppercase mb-3 border border-white/20">
          🌍 Global Vocabulary
        </div>
        <div className="text-2xl font-black leading-tight">{globalVocabHub.title}</div>
        <div className="mt-2 text-xs text-white/90 leading-relaxed">
          25-question mini tests · stable question sets
          <br />
          Practise English words with German meanings
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <div className="text-[11px] font-bold text-white/90">
          {validGlobalVocabWordCount} words · {globalVocabTestCount} tests
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-indigo-700 text-2xl font-black shadow-lg group-hover:scale-110 transition-transform">
          {showGlobalVocabHub ? '×' : '▶'}
        </div>
      </div>
    </div>
  </DiamondCard>

  <DiamondCard
    as="button"
    onClick={() => {
      const next = !showEnglishDeutschHub;
      setShowEnglishDeutschHub(next);
      if (!next) return;

      setTimeout(() => {
        document.getElementById('englishDeutschHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }}
    className={`group relative overflow-hidden rounded-2xl p-6 md:p-7 text-left
      bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-700 text-white shadow-xl transition-all duration-300
      transform hover:-translate-y-1 hover:shadow-emerald-500/30 ${
        showEnglishDeutschHub ? 'ring-2 ring-emerald-200 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
      }`}
  >
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-200 opacity-20 rounded-full blur-3xl"></div>
    <div className="relative z-10 flex flex-col justify-between h-full">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-[10px] font-black uppercase mb-3 border border-white/20">
          🇬🇧🇩🇪 Language Pair
        </div>
        <div className="text-2xl font-black leading-tight">English / Deutsch</div>
        <div className="mt-2 text-xs text-white/90 leading-relaxed">
          50-question mini tests · stable question sets
          <br />
          Practise English words with German meanings
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <div className="text-[11px] font-bold text-white/90">
          {englishDeutschWords.length ? `${validEnglishDeutschWordCount} words · ${englishDeutschTestCount} tests` : 'Open vocabulary tests'}
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-teal-700 text-2xl font-black shadow-lg group-hover:scale-110 transition-transform">
          {showEnglishDeutschHub ? '×' : '▶'}
        </div>
      </div>
    </div>
  </DiamondCard>

  <DiamondCard
    as="button"
    type="button"
    onClick={() => {
      const next = !showTurkishGreekHub;
      setShowTurkishGreekHub(next);
      if (!next) return;

      setShowEnglishDeutschHub(false);
      setShowGlobalVocabHub(false);
      setShowDailyEnglishHub(false);

      requestAnimationFrame(() => {
        document.getElementById('turkishGreekHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }}
    className={`group relative overflow-hidden rounded-2xl p-6 md:p-7 text-left
      bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-700 text-white shadow-xl transition-all duration-300
      transform hover:-translate-y-1 hover:shadow-sky-500/30 ${
        showTurkishGreekHub ? 'ring-2 ring-sky-200 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
      }`}
  >
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-sky-200 opacity-20 rounded-full blur-3xl"></div>
    <div className="relative z-10 flex flex-col justify-between h-full">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-[10px] font-black uppercase mb-3 border border-white/20">
          🇹🇷 🇬🇷 SEYAHAT DİLİ
        </div>
        <div className="text-2xl font-black leading-tight">Türkçe / Yunanca</div>
        <div className="mt-2 text-xs text-white/90 leading-relaxed">
          Yunanistan seyahati için günlük kelime ve konuşma kalıpları. Yunanca ifadeleri Türkçe okunuşlarıyla birlikte öğren.
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="text-[11px] font-bold text-white/90">
          {validTurkishGreekWordCount} kelime ve kalıp ·{' '}
          {turkishGreekTestCount} konuşma testi
        </div>
        <div className="shrink-0 rounded-2xl bg-white px-4 py-3 text-blue-700 text-xs font-black shadow-lg group-hover:scale-105 transition-transform">
          Testleri Gör
        </div>
      </div>
    </div>
  </DiamondCard>


  <DiamondCard
    as="button"
    onClick={() => {
      const next = !showDailyEnglishHub;
      setShowDailyEnglishHub(next);
      if (!next) return;

      setTimeout(() => {
        document.getElementById('dailyEnglishHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }}
    className={`group relative overflow-hidden rounded-2xl p-6 md:p-7 text-left
      bg-gradient-to-br from-violet-600 via-purple-700 to-indigo-700 text-white shadow-xl transition-all duration-300
      transform hover:-translate-y-1 hover:shadow-violet-500/30 ${
        showDailyEnglishHub ? 'ring-2 ring-violet-200 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
      }`}
  >
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-violet-200 opacity-20 rounded-full blur-3xl"></div>
    <div className="relative z-10 flex flex-col justify-between h-full">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 rounded-full text-[10px] font-black uppercase mb-3 border border-white/20">
          📅 Daily English
        </div>
        <div className="text-2xl font-black leading-tight">Daily English</div>
        <div className="mt-2 text-xs text-white/90 leading-relaxed">
          50 soruluk günlük İngilizce testleri
          <br />
          Test sayısı veri uzunluğundan otomatik hesaplanır
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <div className="text-[11px] font-bold text-white/90">
          {validDailyEnglishWordCount} words · {dailyEnglishTestCount} tests
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-indigo-700 text-2xl font-black shadow-lg group-hover:scale-110 transition-transform">
          {showDailyEnglishHub ? '×' : '▶'}
        </div>
      </div>
    </div>
  </DiamondCard>
</div>
{/* 🧩 YDS CLOZE */}
<a
  href="/start?testSlug=yds-cloze"
  className="group block relative overflow-hidden
             rounded-3xl p-6
             bg-gradient-to-br from-amber-800 via-orange-900 to-slate-950
             border border-amber-700/40
             shadow-xl hover:shadow-amber-500/25
             transition-all duration-300 transform hover:-translate-y-1 text-left
             min-h-[170px]"
>
  {/* dekor (daha az rahatsız) */}
  <div className="absolute -top-10 -right-10 w-28 h-28 bg-amber-300/10 rounded-full blur-2xl"></div>
  <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-orange-300/10 rounded-full blur-3xl"></div>

  <div className="relative z-10 flex flex-col h-full justify-between">
    <div>
      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full
                      bg-white/10 text-amber-200 text-[10px] font-bold uppercase mb-3">
        🧠 Advanced
      </div>

      <h3 className="text-2xl font-black text-white mb-1">
        YDS Cloze Test
      </h3>

      <p className="text-amber-100/90 text-xs mb-4">
        Multi-passage gap filling
      </p>
    </div>

    <div className="w-11 h-11 bg-amber-300 rounded-full flex items-center justify-center text-slate-950 font-black">
      ▶
    </div>
  </div>
</a>

{/* 📂 YDS HUB PANEL (GRID DIŞINDA!) */}
{showYds3750Hub && (
  <div
    id="yds3750hub"
    className="mb-12 bg-orange-50 rounded-3xl p-6 border-2 border-orange-200 shadow-xl relative overflow-hidden text-left animate-in slide-in-from-top-4 duration-300"
  >
    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 to-amber-400"></div>

    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h3 className="text-2xl font-black text-orange-700 flex items-center gap-2">
          <span className="text-3xl">📚</span> YDS 5000 Mini Tests
        </h3>
        <p className="text-sm text-orange-700/80 mt-1">
          Her test 50 soru · 25 dakika. Aynı test numarası her seferinde aynı soruları getirir.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-white border border-orange-200 text-orange-700">
          {isPremium ? "✅ Premium unlocked" : `🔒 Free: first ${freeMiniCount}`}
        </span>
        <button
          type="button"
          onClick={() => setShowYds3750Hub(false)}
          className="text-xs font-bold px-4 py-2 rounded-xl bg-white border border-orange-200 text-orange-700 hover:bg-orange-100 transition shadow-sm"
        >
          Close Panel
        </button>
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-8 gap-3">
      {Array.from({ length: 100 }, (_, i) => i + 1).map((num) => {
        const locked = !isPremium && num > freeMiniCount;

        return (
          <button
            type="button"
            key={num}
            onClick={() => {
              if (locked) return;
              startTest(`yds-5000-mini-${num}`);
            }}
            disabled={locked}
            className={`py-4 rounded-xl font-black text-sm shadow-sm transition-all transform hover:scale-[1.03] active:scale-[0.98]
              ${
                locked
                  ? "bg-white text-orange-200 border border-orange-100 cursor-not-allowed opacity-60"
                  : "bg-orange-600 text-white hover:bg-orange-700 shadow-orange-200 ring-2 ring-orange-200 ring-offset-2"
              }`}
            title={locked ? "Premium required" : "Start mini test"}
          >
            Test {num}
            <span className="block text-[10px] font-semibold opacity-90 mt-1">{locked ? "🔒 Locked" : "Start"}</span>
          </button>
        );
      })}
    </div>
  </div>
)}

{showGlobalVocabHub && (
  <div
    id="globalVocabHub"
    className="mb-12 bg-blue-50/95 dark:bg-indigo-950/30 rounded-3xl p-6 border-2 border-blue-200/80 dark:border-indigo-700/60 shadow-xl relative overflow-hidden text-left animate-in slide-in-from-top-4 duration-300"
  >
    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-cyan-500"></div>
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h3 className="text-2xl font-black text-blue-700 dark:text-cyan-200 flex items-center gap-2">
          <span className="text-3xl">🌍</span> Vocabulary Global Mini Tests
        </h3>
        <p className="text-sm text-blue-700/80 dark:text-cyan-100/80 mt-1">
          Each test has 25 questions. The same test number always brings the same words.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/70 border border-blue-200/80 dark:border-indigo-700/60 text-blue-700 dark:text-cyan-200">
          {validGlobalVocabWordCount} words loaded · {globalVocabTestCount} tests
        </span>
        <button
          type="button"
          onClick={() => setShowGlobalVocabHub(false)}
          className="text-xs font-bold px-4 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-blue-200/80 dark:border-indigo-700/60 text-blue-700 dark:text-cyan-200 hover:bg-blue-100 dark:hover:bg-indigo-900 transition shadow-sm"
        >
          Close Panel
        </button>
      </div>
    </div>

    {globalVocabTestCount > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-8 gap-3">
        {Array.from({ length: globalVocabTestCount }, (_, i) => i + 1).map((num) => (
          <button
            type="button"
            key={num}
            onClick={() => startTest(`global-vocab-mini-${num}`)}
            className="py-4 rounded-xl font-black text-sm shadow-sm transition-all transform hover:scale-[1.03] active:scale-[0.98] bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200 ring-2 ring-blue-200 dark:ring-indigo-700/70 ring-offset-2 dark:ring-offset-slate-900"
          >
            Test {num}
            <span className="block text-[10px] font-semibold opacity-90 mt-1">Start</span>
          </button>
        ))}
      </div>
    ) : (
      <DiamondCard className="p-5 text-sm font-semibold text-blue-700 dark:text-cyan-200 border-blue-200/80 dark:border-indigo-700/60">
        Not enough words to generate a 25-question test yet. Add more vocabulary and this panel will auto-expand.
      </DiamondCard>
    )}
  </div>
)}

{showEnglishDeutschHub && (
  <div
    id="englishDeutschHub"
    className="mb-12 bg-emerald-50/95 dark:bg-teal-950/30 rounded-3xl p-6 border-2 border-emerald-200/80 dark:border-teal-700/60 shadow-xl relative overflow-hidden text-left animate-in slide-in-from-top-4 duration-300"
  >
    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-600 via-teal-700 to-cyan-700"></div>
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-200 flex items-center gap-2">
          <span className="text-3xl">🇬🇧🇩🇪</span> English / Deutsch Mini Tests
        </h3>
        <p className="text-sm text-emerald-700/80 dark:text-emerald-100/80 mt-1">
          Each test has 50 questions. The same test number always brings the same words.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/70 border border-emerald-200/80 dark:border-teal-700/60 text-emerald-700 dark:text-emerald-200">
          {validEnglishDeutschWordCount} words loaded · {englishDeutschTestCount} tests
        </span>
        <button
          type="button"
          onClick={() => setShowEnglishDeutschHub(false)}
          className="text-xs font-bold px-4 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-emerald-200/80 dark:border-teal-700/60 text-emerald-700 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-teal-900 transition shadow-sm"
        >
          Close Panel
        </button>
      </div>
    </div>

    {englishDeutschTestCount > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-8 gap-3">
        {Array.from({ length: englishDeutschTestCount }, (_, i) => i + 1).map((num) => (
          <button
            type="button"
            key={num}
            onClick={() => startTest(`english-deutsch-mini-${num}`)}
            className="py-4 rounded-xl font-black text-sm shadow-sm transition-all transform hover:scale-[1.03] active:scale-[0.98] bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200 ring-2 ring-emerald-200 dark:ring-teal-700/70 ring-offset-2 dark:ring-offset-slate-900"
          >
            Test {num}
            <span className="block text-[10px] font-semibold opacity-90 mt-1">Start</span>
          </button>
        ))}
      </div>
    ) : (
      <DiamondCard className="p-5 text-sm font-semibold text-emerald-700 dark:text-emerald-200 border-emerald-200/80 dark:border-teal-700/60">
        {isLoadingDeutsch ? 'Loading English / Deutsch tests…' : deutschLoadError ? 'The vocabulary could not be loaded. Please try again.' : 'No English / Deutsch tests are available right now.'}
        {!isLoadingDeutsch && <button type="button" onClick={() => setDeutschLoadVersion((value) => value + 1)} className="ml-3 min-h-11 underline">Try again</button>}
      </DiamondCard>
    )}
  </div>
)}

{showTurkishGreekHub && (
  <div
    id="turkishGreekHub"
    className="mb-12 bg-sky-50/95 dark:bg-blue-950/30 rounded-3xl p-6 border-2 border-sky-200/80 dark:border-blue-700/60 shadow-xl relative overflow-hidden text-left animate-in slide-in-from-top-4 duration-300"
  >
    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-700" />

    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h3 className="text-2xl font-black text-blue-700 dark:text-sky-200 flex items-center gap-2">
          <span className="text-3xl">🇹🇷🇬🇷</span> Türkçe / Yunanca
        </h3>
        <p className="text-sm text-blue-700/80 dark:text-sky-100/80 mt-1">
          Her test 50 sorudan oluşur. Yunanca ifadeler Türkçe okunuşlarıyla birlikte gösterilir.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/70 border border-sky-200/80 dark:border-blue-700/60 text-blue-700 dark:text-sky-200">
          {validTurkishGreekWordCount} kelime ve kalıp · {turkishGreekTestCount} test
        </span>
        <button
          type="button"
          onClick={() => setShowTurkishGreekHub(false)}
          className="text-xs font-bold px-4 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-sky-200/80 dark:border-blue-700/60 text-blue-700 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-blue-900 transition shadow-sm"
        >
          Paneli Kapat
        </button>
      </div>
    </div>

    {turkishGreekTestCount > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-8 gap-3">
        {Array.from({ length: turkishGreekTestCount }, (_, index) => index + 1).map((testNumber) => (
          <button
            type="button"
            key={testNumber}
            onClick={() => startTest(`turkish-greek-mini-${testNumber}`)}
            className="py-4 rounded-xl font-black text-sm shadow-sm transition-all transform hover:scale-[1.03] active:scale-[0.98] bg-blue-600 text-white hover:bg-blue-700 shadow-sky-200 ring-2 ring-sky-200 dark:ring-blue-700/70 ring-offset-2 dark:ring-offset-slate-900"
          >
            Test {testNumber}
            <span className="block text-[10px] font-semibold opacity-90 mt-1">Başlat</span>
          </button>
        ))}
      </div>
    ) : (
      <DiamondCard className="p-5 text-sm font-semibold text-blue-700 dark:text-sky-200 border-sky-200/80 dark:border-blue-700/60">
        Türkçe / Yunanca testi oluşturmak için data/turkish_greek.json dosyasında en az 50 geçerli kayıt bulunmalıdır.
      </DiamondCard>
    )}
  </div>
)}

{showDailyEnglishHub && (
  <div
    id="dailyEnglishHub"
    className="mb-12 bg-violet-50/95 dark:bg-violet-950/30 rounded-3xl p-6 border-2 border-violet-200/80 dark:border-violet-700/60 shadow-xl relative overflow-hidden text-left animate-in slide-in-from-top-4 duration-300"
  >
    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-600"></div>
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h3 className="text-2xl font-black text-violet-700 dark:text-violet-200 flex items-center gap-2">
          <span className="text-3xl">📅</span> Daily English
        </h3>
        <p className="text-sm text-violet-700/80 dark:text-violet-100/80 mt-1">
          50 soruluk günlük İngilizce testleri. Testler veri uzunluğuna göre dinamik oluşturulur.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/70 border border-violet-200/80 dark:border-violet-700/60 text-violet-700 dark:text-violet-200">
          {validDailyEnglishWordCount} words loaded · {dailyEnglishTestCount} tests
        </span>
        <button
          type="button"
          onClick={() => setShowDailyEnglishHub(false)}
          className="text-xs font-bold px-4 py-2 rounded-xl bg-white/90 dark:bg-slate-900/70 border border-violet-200/80 dark:border-violet-700/60 text-violet-700 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-900 transition shadow-sm"
        >
          Close Panel
        </button>
      </div>
    </div>

    {dailyEnglishTestCount > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-8 gap-3">
        {Array.from({ length: dailyEnglishTestCount }, (_, i) => i + 1).map((num) => (
          <button
            type="button"
            key={num}
            onClick={() => startTest(`daily-english-mini-${num}`)}
            className="py-4 rounded-xl font-black text-sm shadow-sm transition-all transform hover:scale-[1.03] active:scale-[0.98] bg-violet-600 text-white hover:bg-violet-700 shadow-violet-200 ring-2 ring-violet-200 dark:ring-violet-700/70 ring-offset-2 dark:ring-offset-slate-900"
          >
            Test {num}
            <span className="block text-[10px] font-semibold opacity-90 mt-1">Start</span>
          </button>
        ))}
      </div>
    ) : (
      <DiamondCard className="p-5 text-sm font-semibold text-violet-700 dark:text-violet-200 border-violet-200/80 dark:border-violet-700/60">
        Daily English verisi bulunamadı. Lütfen veri kaynağını kontrol edin.
      </DiamondCard>
    )}
  </div>
)}

          {/* OTHER MAIN TESTS */}
          <h2 id="yds-exam-pack" className="scroll-mt-40 text-2xl sm:text-3xl font-black mb-6 text-left">YDS Exam Pack</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20">
            {/* YDS EXAM PACK */}
            <DiamondCard className="col-span-1 md:col-span-2 lg:col-span-3 p-6 relative overflow-hidden bg-pink-50/80 dark:bg-pink-950/20 border-pink-200/70 dark:border-pink-700/50">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-pink-400 to-rose-500"></div>

              <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-3">
                <h3 className="text-2xl font-black text-pink-600 flex items-center gap-2">
                  <span className="text-3xl">🇹🇷</span> YDS EXAM PACK
                </h3>
                <span className="text-pink-600 dark:text-pink-200 text-sm font-bold bg-white/80 dark:bg-slate-900/70 px-3 py-1 rounded-full border border-pink-200/80 dark:border-pink-700/60">
                  Timed Practice · 150 min
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32].map((num) => {
                  const isActive = availableExamTests.includes(num);
                  return (
                    <button
                      key={num}
                      onClick={() => isActive && startTest(`yds-exam-test-${num}`)}
                      disabled={!isActive}
                      className={`py-4 rounded-xl font-black text-lg shadow-sm transition-all transform hover:scale-105 active:scale-95
                        ${isActive
                          ? 'bg-pink-500 text-white hover:bg-pink-600 shadow-pink-200 ring-2 ring-pink-300 ring-offset-2'
                          : 'bg-white text-pink-300 border border-pink-100 cursor-not-allowed opacity-60'
                        }`}
                    >
                      Test {num}
                      {isActive && <span className="block text-xs font-semibold opacity-90 mt-1">{summary.examQuestionCounts[String(num)]} questions · Start</span>}
                      {!isActive && <span className="block text-[10px] opacity-60 mt-1">Locked</span>}
                    </button>
                  );
                })}
              </div>
            </DiamondCard>

            {[
              { test: ydsGrammarTest, tint: 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-700/60' },
              { test: ydsReadingTest, tint: 'bg-green-600/12 text-green-700 dark:text-green-300 border-green-200/70 dark:border-green-700/60' },
              { test: ydsPhrasalTest, tint: 'bg-teal-600/12 text-teal-700 dark:text-teal-300 border-teal-200/70 dark:border-teal-700/60' },
              { test: ydsSynonymTest, tint: 'bg-purple-600/12 text-purple-700 dark:text-purple-300 border-purple-200/70 dark:border-purple-700/60' },
              { test: ydsConjunctionTest, tint: 'bg-slate-600/12 text-slate-700 dark:text-slate-200 border-slate-200/70 dark:border-slate-700/60' },
              { test: ieltsTest, tint: 'bg-sky-600/12 text-sky-700 dark:text-sky-300 border-sky-200/70 dark:border-sky-700/60' },
              { test: globalVocabHub, tint: 'bg-blue-600/12 text-blue-700 dark:text-cyan-300 border-blue-200/70 dark:border-cyan-700/60' },
              { test: { title: 'English / Deutsch', slug: 'english-deutsch-hub' }, tint: 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-700/60' },
              { test: { title: 'Türkçe / Yunanca', slug: 'turkish-greek-hub' }, tint: 'bg-sky-600/12 text-blue-700 dark:text-sky-300 border-sky-200/70 dark:border-blue-700/60' },
              { test: { title: 'Daily English', slug: 'daily-english-hub' }, tint: 'bg-violet-600/12 text-violet-700 dark:text-violet-300 border-violet-200/70 dark:border-violet-700/60' },
              { test: vocabTest, tint: 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-700/60' },
            ].map(({ test, tint }) => (
              <DiamondCard
                as="button"
                key={test.slug}
                onClick={() => {
                  if (test.slug === globalVocabHub.slug) {
                    const next = !showGlobalVocabHub;
                    setShowGlobalVocabHub(next);
                    if (!next) return;

                    setTimeout(() => {
                      document.getElementById('globalVocabHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 80);
                    return;
                  }
                  if (test.slug === 'english-deutsch-hub') {
                    const next = !showEnglishDeutschHub;
                    setShowEnglishDeutschHub(next);
                    if (!next) return;

                    setTimeout(() => {
                      document.getElementById('englishDeutschHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 80);
                    return;
                  }
                  if (test.slug === 'turkish-greek-hub') {
                    setShowTurkishGreekHub(true);
                    setShowEnglishDeutschHub(false);
                    setShowGlobalVocabHub(false);
                    setShowDailyEnglishHub(false);

                    requestAnimationFrame(() => {
                      document.getElementById('turkishGreekHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                    return;
                  }
                  if (test.slug === 'daily-english-hub') {
                    const next = !showDailyEnglishHub;
                    setShowDailyEnglishHub(next);
                    if (!next) return;
                    setTimeout(() => {
                      document.getElementById('dailyEnglishHub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 80);
                    return;
                  }
                  startTest(test.slug);
                }}
                className={`flex items-center justify-center px-6 py-8 text-lg sm:text-xl font-black ${tint}`}
              >
                <span className="text-center leading-tight">
                  {test.title}
                  {test.slug === globalVocabHub.slug && (
                    <span className="block mt-1 text-xs sm:text-sm font-bold opacity-80">
                      {globalVocabTestCount} tests · {validGlobalVocabWordCount} words
                    </span>
                  )}
                  {test.slug === 'english-deutsch-hub' && (
                    <span className="block mt-1 text-xs sm:text-sm font-bold opacity-80">
                      {englishDeutschWords.length ? `${englishDeutschTestCount} tests · ${validEnglishDeutschWordCount} words` : 'Open vocabulary tests'}
                    </span>
                  )}
                  {test.slug === 'turkish-greek-hub' && (
                    <span className="block mt-1 text-xs sm:text-sm font-bold opacity-80">
                      {turkishGreekTestCount} test · {validTurkishGreekWordCount} kelime ve kalıp
                    </span>
                  )}
                  {test.slug === 'daily-english-hub' && (
                    <span className="block mt-1 text-xs sm:text-sm font-bold opacity-80">
                      {dailyEnglishTestCount} tests · {validDailyEnglishWordCount} words
                    </span>
                  )}
                </span>
              </DiamondCard>
            ))}
          </div>

          {/* Grammar Focus */}
          <div className="mb-20">
            <div className="flex items-center justify-center mb-8">
              <h2 className="diamond-card px-8 py-3 text-[rgb(var(--muted))] font-bold text-sm uppercase tracking-wider">
                Grammar Focus
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {grammarTests.map((test) => (
                <DiamondCard
                  as="button"
                  key={test.slug}
                  onClick={() => startTest(test.slug)}
                  className="px-4 py-5 text-indigo-700 dark:text-indigo-300 font-black"
                >
                  <span className="block group-hover:scale-105 transition-transform">{test.title}</span>
                  <span className="block mt-1 text-[11px] font-semibold text-[rgb(var(--muted))]">{summary.grammarQuestionCounts[test.slug]}Q · 30 min</span>
                </DiamondCard>
              ))}
            </div>
          </div>

          {/* SEO SECTION (same as yours, kept) */}
          <section className="text-left w-full border-t border-[rgb(var(--border))] pt-16 mt-16 pb-12 bg-transparent">
            <div className="max-w-5xl mx-auto space-y-12">
              <div className="grid md:grid-cols-2 gap-12">
                <div>
                  <h2 className="text-xl font-bold text-[rgb(var(--text))] mb-3 flex items-center">
                    <span className="bg-orange-100 text-orange-600 p-2 rounded-lg mr-3 text-sm">🇹🇷</span>
                    YDS & YÖKDİL Exam Preparation
                  </h2>
                  <p className="text-[rgb(var(--muted))] mb-4 text-sm leading-relaxed">
                    Preparing for the <strong>Foreign Language Exam (YDS)</strong> or <strong>YÖKDİL</strong> in Turkey? EnglishMeter offers comprehensive online practice tests designed to simulate the real exam experience.
                    Our <strong>YDS Exam Pack</strong> includes timed practice sets with 79–80 questions covering reading comprehension, vocabulary, grammar, and translation skills.
                  </p>
                  <ul className="list-disc pl-4 text-sm text-[rgb(var(--muted))] space-y-1">
                    <li><strong>YDS Vocabulary:</strong> Master the most common 3750 academic words.</li>
                    <li><strong>Synonyms Practice:</strong> Learn crucial synonyms and distractors for paraphrasing questions.</li>
                    <li><strong>Reading Comprehension:</strong> Analyze complex paragraphs with detailed explanations.</li>
                    <li><strong>Grammar Practice:</strong> Focus on tenses, prepositions, and sentence completion.</li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[rgb(var(--text))] mb-3 flex items-center">
                    <span className="bg-blue-100 text-blue-600 p-2 rounded-lg mr-3 text-sm">🌍</span>
                    Global English Placement Tests
                  </h2>
                  <p className="text-[rgb(var(--muted))] mb-4 text-sm leading-relaxed">
                    Test your English proficiency level with our free online placement tests. Based on the <strong>Common European Framework of Reference (CEFR)</strong>, our placement practice estimates your grammar and vocabulary level from A1 to C2 using questions from every level.
                    Whether you are preparing for IELTS, TOEFL, or just want to know your level, our <strong>Quick Placement Test</strong> gives you a score and a practice level estimate after a 20-minute test.
                  </p>
                  <p className="text-sm text-[rgb(var(--muted))]">
                    Join thousands of users improving their English daily with our grammar focus tests and vocabulary builders.
                  </p>
                </div>
              </div>

              <div className="border-t border-[rgb(var(--border))] pt-8">
                <h3 className="text-lg font-bold text-[rgb(var(--text))] mb-4">Why use EnglishMeter?</h3>
                <div className="grid sm:grid-cols-3 gap-6 text-sm text-[rgb(var(--muted))]">
                  <div>
                    <h4 className="font-semibold text-[rgb(var(--text))] mb-1">Instant Results</h4>
                    <p>No waiting. Get your score and answer review immediately. The placement test also provides an approximate grammar and vocabulary level.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[rgb(var(--text))] mb-1">Mobile Friendly</h4>
                    <p>Practice on the go. Our tests are optimized for phones, tablets, and desktops so you can study anywhere.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-[rgb(var(--text))] mb-1">Completely Free</h4>
                    <p>Access high-quality YDS, YÖKDİL, and general English grammar tests without any subscription fees.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="text-left w-full border-t border-[rgb(var(--border))] pt-12 mt-10">
            <h2 className="text-2xl font-black mb-5">Popular Pages</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              <Link href="/flashcards" className="diamond-card p-4 hover:text-blue-600">English flashcards for YDS & TOEFL</Link>
              <Link href="/advanced-tests" className="diamond-card p-4 hover:text-blue-600">Advanced English tests (B2-C1)</Link>
              <Link href="/mistakes" className="diamond-card p-4 hover:text-blue-600">Mistake bank and weak-topic review</Link>
              <Link href="/levels/b1" className="diamond-card p-4 hover:text-blue-600">B1 English grammar and vocabulary tests</Link>
              <Link href="/speedrun" className="diamond-card p-4 hover:text-blue-600">Speedrun English challenge mode</Link>
              <Link href="/speaking" className="diamond-card p-4 hover:text-blue-600">AI speaking practice in English</Link>
            </div>
          </section>

          <section className="text-left w-full border-t border-[rgb(var(--border))] pt-12 mt-10">
            <h2 className="text-2xl font-black mb-5">FAQ</h2>
            <div className="space-y-4 text-sm">
              {HOME_FAQ.map(({ question, answer }, index) => (
                <details key={question} className="diamond-card p-4" open={index === 0}>
                  <summary className="font-bold cursor-pointer">{question}</summary>
                  <p className="mt-2 text-[rgb(var(--muted))]">{answer}</p>
                </details>
              ))}
            </div>
          </section>

          <footer className="mt-20 border-t border-[rgb(var(--border))] py-8 text-left text-sm text-[rgb(var(--muted))]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} EnglishMeter. All rights reserved.</p>
              <div className="flex items-center gap-4">
                <Link href="/privacy" className="hover:text-[rgb(var(--text))] transition">Privacy</Link>
                <Link href="/terms" className="hover:text-[rgb(var(--text))] transition">Terms</Link>
                <Link href="/contact" className="hover:text-[rgb(var(--text))] transition">Contact</Link>
              </div>
            </div>
          </footer>


        </div>
      </div>
    </div>
  );
}

export default function HomeClient({ summary }: { summary: HomeTestSummary }) {
  return <HomeContent summary={summary} />;
}
