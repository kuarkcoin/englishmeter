'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  Headphones,
  BookOpen,
  Layers,
  FileText,
  ArrowRight,
  Trash2,
  PlayCircle,
  TrendingUp,
  Mic,
} from 'lucide-react';
import { ASSESSMENT_SPECS, type AssessmentTestId } from '@/lib/assessment/types';
import {
  ASSESSMENT_CHANGED_EVENT,
  deleteAssessmentSession,
  readAssessmentHistory,
  readAssessmentSessions,
  type AssessmentHistoryEntry,
  type AssessmentSession,
} from '@/lib/assessment/session';
import {
  ASSESSMENT_COPY,
  readAssessmentLocale,
  writeAssessmentLocale,
  type AssessmentLocale,
} from '@/lib/assessment/i18n';

const ICON_BY_ID: Record<AssessmentTestId, React.ReactNode> = {
  adaptive: <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />,
  quick: <Clock className="h-5 w-5 text-blue-600 dark:text-blue-300" aria-hidden="true" />,
  standard: <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />,
  comprehensive: <FileText className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" />,
  grammar: <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-300" aria-hidden="true" />,
  vocabulary: <Layers className="h-5 w-5 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />,
  reading: <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-300" aria-hidden="true" />,
  listening: <Headphones className="h-5 w-5 text-amber-600 dark:text-amber-300" aria-hidden="true" />,
};

export default function AssessmentCenterClient({
  defaultLocale = 'en',
  verifiedBankCount,
}: {
  defaultLocale?: AssessmentLocale;
  verifiedBankCount: number;
}) {
  const [locale, setLocale] = useState<AssessmentLocale>(defaultLocale);
  const [activeSessions, setActiveSessions] = useState<AssessmentSession[]>([]);
  const [history, setHistory] = useState<AssessmentHistoryEntry[]>([]);

  useEffect(() => {
    if (defaultLocale === 'en') {
      setLocale(readAssessmentLocale());
    } else {
      setLocale(defaultLocale);
    }
    const refresh = () => {
      setActiveSessions(readAssessmentSessions().filter((s) => s.status === 'active'));
      setHistory(readAssessmentHistory());
    };
    refresh();
    window.addEventListener(ASSESSMENT_CHANGED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(ASSESSMENT_CHANGED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [defaultLocale]);

  const copy = ASSESSMENT_COPY[locale];

  const handleToggleLocale = (next: AssessmentLocale) => {
    setLocale(next);
    writeAssessmentLocale(next);
  };

  const fullTests = ASSESSMENT_SPECS.filter((s) => ['adaptive', 'quick', 'standard', 'comprehensive'].includes(s.id));
  const skillTests = ASSESSMENT_SPECS.filter((s) => ['grammar', 'vocabulary', 'reading', 'listening'].includes(s.id));

  return (
    <div className="space-y-10">
      {/* HERO */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-blue-100">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.brandCenter}
          </span>

          <div className="inline-flex rounded-xl border border-white/20 bg-white/10 p-0.5">
            {(['en', 'tr'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => handleToggleLocale(lang)}
                className={`rounded-lg px-3 py-1 text-xs font-bold uppercase transition ${
                  locale === lang ? 'bg-white text-blue-950' : 'text-blue-100 hover:text-white'
                }`}
              >
                {lang === 'en' ? 'English' : 'Türkçe'}
              </button>
            ))}
          </div>
        </div>

        <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">
          {locale === 'tr'
            ? 'Ücretsiz İngilizce Seviye Belirleme Merkezi (A1–C2)'
            : 'Free English Level Test — Global CEFR Assessment Center'}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-blue-100 sm:text-lg">
          {locale === 'tr'
            ? `Adaptif IRT sınav motoru, hızlı/standart/kapsamlı testler ve beceri bazlı ölçümlerle gerçek CEFR seviyenizi (A1–C2) keşfedin. ${verifiedBankCount.toLocaleString('en-US')}+ doğrulanmış soru havuzu, ücretsiz PDF sonuç raporu ve kişiselleştirilmiş 7/30/90 günlük çalışma planı.`
            : `Discover your estimated CEFR level (A1–C2) with our adaptive IRT engine, Quick/Standard/Comprehensive exams, or dedicated skill diagnostics. Built on ${verifiedBankCount.toLocaleString('en-US')}+ verified items with free detailed results, PDF Level Report, and a 7/30/90-day study plan.`}
        </p>

        <p className="mt-4 text-xs font-bold uppercase tracking-wide text-emerald-300">
          {copy.freeNoAccount}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href={`/assessment?type=adaptive&lang=${locale}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-base font-black text-blue-950 shadow-lg hover:bg-blue-50"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            {locale === 'tr' ? 'Adaptif Seviye Testine Başla (20–45 Soru)' : 'Start Adaptive Level Test (20–45Q)'}
          </Link>
          <Link
            href={`/assessment?type=quick&lang=${locale}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-base font-bold text-white hover:bg-white/20"
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            {locale === 'tr' ? 'Hızlı Test (25 Soru · 15 dk)' : 'Quick Level Test (25Q · 15 min)'}
          </Link>
          <Link
            href="/start?testSlug=quick-placement"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-blue-100 hover:bg-white/10"
          >
            {locale === 'tr' ? 'Klasik 30 Soruluk Placement' : 'Classic 30Q Placement'}
          </Link>
        </div>
      </header>

      {/* RESUME UNFINISHED ASSESSMENTS */}
      {activeSessions.length > 0 && (
        <section
          aria-labelledby="resume-assessments-heading"
          className="rounded-3xl border-2 border-blue-300 bg-blue-50/70 p-5 dark:border-blue-800 dark:bg-blue-950/40 sm:p-6"
        >
          <h2 id="resume-assessments-heading" className="flex items-center gap-2 text-lg font-black text-blue-950 dark:text-blue-100">
            <PlayCircle className="h-5 w-5 text-blue-600 dark:text-blue-300" aria-hidden="true" />
            {copy.resumeTitle}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {activeSessions.map((s) => (
              <div
                key={s.attemptId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">{s.testTitle}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {Object.keys(s.answers).length}/{s.isAdaptive ? '20–45' : s.questions.length}{' '}
                    {locale === 'tr' ? 'cevaplandı' : 'answered'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/assessment?attemptId=${encodeURIComponent(s.attemptId)}&lang=${locale}`}
                    className="inline-flex min-h-10 items-center rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    {copy.resumeCta}
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteAssessmentSession(s.attemptId)}
                    className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-2.5 py-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700"
                    aria-label={copy.discardCta}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* RECENT RESULTS HISTORY STRIP */}
      {history.length > 0 && (
        <section className="em-card rounded-3xl p-5 sm:p-6" aria-labelledby="recent-history-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="recent-history-heading" className="flex items-center gap-2 text-lg font-black text-slate-900 dark:text-slate-50">
              <TrendingUp className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              {locale === 'tr' ? 'Son Seviye Sonuçlarınız' : 'Your Recent Level Results'}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {locale === 'tr' ? 'Yalnızca bu tarayıcıda saklanır' : 'Stored privately on this browser'}
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {history.slice(0, 3).map((item) => (
              <Link
                key={item.attemptId}
                href={`/assessment?attemptId=${encodeURIComponent(item.attemptId)}&lang=${locale}`}
                className="rounded-2xl border border-slate-200 p-4 transition hover:border-blue-400 dark:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-black text-blue-700 dark:text-blue-300">
                    {item.estimatedLevel}
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-black text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {item.performanceScore}/100
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                  {item.testTitle}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {new Date(item.completedAt).toISOString().slice(0, 10)} · {item.correctCount}/{item.totalQuestions}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* MULTI-SKILL LEVEL TESTS (4 TESTS) */}
      <section aria-labelledby="full-tests-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="full-tests-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
              {locale === 'tr' ? 'Genel Seviye Belirleme Sınavları (A1–C2)' : 'Full CEFR Placement & Adaptive Tests (A1–C2)'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {locale === 'tr'
                ? 'Grammar, Vocabulary ve Reading becerilerini birlikte ölçen çok boyutlu testler.'
                : 'Multi-skill assessments combining Grammar, Vocabulary, and Reading with difficulty-weighted CEFR scoring.'}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {fullTests.map((spec) => (
            <article
              key={spec.id}
              className={`em-card flex flex-col rounded-3xl p-6 transition hover:shadow-md ${
                spec.id === 'adaptive' ? 'border-2 border-indigo-400 dark:border-indigo-600' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                  {ICON_BY_ID[spec.id]}
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide ${
                    spec.id === 'adaptive'
                      ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {locale === 'tr' ? spec.badgeTr : spec.badge}
                </span>
              </div>

              <h3 className="mt-4 text-xl font-black text-slate-900 dark:text-slate-50">
                {locale === 'tr' ? spec.titleTr : spec.title}
              </h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                {locale === 'tr' ? spec.subtitleTr : spec.subtitle}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {locale === 'tr' ? spec.descriptionTr : spec.description}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                <Link
                  href={`/assessment?type=${spec.id}&lang=${locale}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                >
                  {copy.startTest}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={spec.seoPath}
                  className="text-xs font-bold text-slate-600 underline hover:text-blue-700 dark:text-slate-300"
                >
                  {locale === 'tr' ? 'Test detayları' : 'Test guide & samples'}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SKILL-SPECIFIC DIAGNOSTIC TESTS (4 TESTS) */}
      <section aria-labelledby="skill-tests-heading">
        <h2 id="skill-tests-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
          {locale === 'tr' ? 'Beceri Bazlı Seviye Testleri' : 'Skill-Specific CEFR Diagnostic Tests'}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {locale === 'tr'
            ? 'Tek bir beceriyi A1’den C2’ye derinlemesine ölçün. Ölçülmeyen becerilere asla puan verilmez.'
            : 'Measure a single English skill thoroughly from A1 to C2. Unmeasured skills are never estimated or fabricated.'}
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {skillTests.map((spec) => (
            <article key={spec.id} className="em-card flex flex-col rounded-3xl p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                  {ICON_BY_ID[spec.id]}
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {spec.questionCount} {copy.questions} · {spec.durationMinutes} {copy.minutes}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-black text-slate-900 dark:text-slate-50">
                {locale === 'tr' ? spec.titleTr : spec.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {locale === 'tr' ? spec.descriptionTr : spec.description}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                <Link
                  href={`/assessment?type=${spec.id}&lang=${locale}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700"
                >
                  {copy.startTest}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={spec.seoPath}
                  className="text-xs font-bold text-slate-600 underline hover:text-blue-700 dark:text-slate-300"
                >
                  {locale === 'tr' ? 'Detaylar' : 'Guide & samples'}
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Speaking & Writing Workshop card (explicitly no uncalibrated level score) */}
        <div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900/60">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                <Mic className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-slate-50">
                  {locale === 'tr'
                    ? 'Speaking & Writing Pratik Atölyesi (Otomatik CEFR Puanı Üretmez)'
                    : 'Speaking & Writing Workshop (Practice & Self-Check Only)'}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {locale === 'tr'
                    ? 'A1–C2 konuşma ve yazma görevleriyle pratik yapın. Güvenilir kalibre ölçüm altyapısı hazır olmadan Speaking ve Writing için seviye sonucu üretilmez.'
                    : 'Practise CEFR-graded speaking prompts, interactive conversation coaching, and writing checklists without unverified automated scoring.'}
                </p>
              </div>
            </div>
            <Link
              href="/english-level-test/speaking-writing"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:border-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            >
              {locale === 'tr' ? 'Atölyeyi Aç' : 'Open Workshop'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
