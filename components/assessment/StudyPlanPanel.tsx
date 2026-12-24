'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, BookOpen, Layers, RotateCcw, ArrowRight, Headphones } from 'lucide-react';
import type { AssessmentEvaluation } from '@/lib/assessment/scoring';
import { buildPersonalizedStudyPlan, type StudyLink } from '@/lib/assessment/study-plan';
import { ASSESSMENT_COPY, type AssessmentLocale } from '@/lib/assessment/i18n';
import { trackRecommendedTestStarted, trackStudyPlanStarted } from '@/lib/analytics';

export default function StudyPlanPanel({
  evaluation,
  locale,
}: {
  evaluation: AssessmentEvaluation;
  locale: AssessmentLocale;
}) {
  const copy = ASSESSMENT_COPY[locale];
  const plan = buildPersonalizedStudyPlan(evaluation);
  const [horizon, setHorizon] = useState<'7d' | '30d' | '90d'>('7d');

  const milestones =
    horizon === '7d' ? plan.plan7Days : horizon === '30d' ? plan.plan30Days : plan.plan90Days;

  const handleSelectHorizon = (next: '7d' | '30d' | '90d') => {
    setHorizon(next);
    trackStudyPlanStarted({
      cefrLevel: evaluation.estimatedLevel,
      planHorizon: next,
      testType: evaluation.testId,
    });
  };

  const handleTrackLink = (link: StudyLink) => {
    trackRecommendedTestStarted({
      targetPath: link.href,
      cefrLevel: evaluation.estimatedLevel,
      skill: link.skill,
    });
  };

  return (
    <section
      aria-labelledby="personalized-study-plan-heading"
      className="em-card rounded-3xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {plan.currentLevel} → {plan.nextLevel}
          </span>
          <h2 id="personalized-study-plan-heading" className="mt-2 text-2xl font-black text-slate-900 dark:text-slate-50">
            {copy.studyPlanTitle}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {locale === 'tr' ? plan.summaryTr : plan.summary}
          </p>
        </div>

        {/* 7 / 30 / 90 day tabs */}
        <div
          role="tablist"
          aria-label="Study plan duration"
          className="inline-flex rounded-2xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
        >
          {(
            [
              ['7d', copy.plan7],
              ['30d', copy.plan30],
              ['90d', copy.plan90],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={horizon === key}
              onClick={() => handleSelectHorizon(key)}
              className={`min-h-10 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                horizon === key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Milestones */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {milestones.map((m) => (
          <div
            key={m.period}
            className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/50"
          >
            <div className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-300">
              {locale === 'tr' ? m.periodTr : m.period}
            </div>
            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-50">
              {locale === 'tr' ? m.focusTr : m.focus}
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {(locale === 'tr' ? m.tasksTr : m.tasks).map((task, idx) => (
                <li key={idx}>{task}</li>
              ))}
            </ul>
            {m.link && (
              <Link
                href={m.link.href}
                onClick={() => handleTrackLink(m.link!)}
                className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-blue-700 hover:underline dark:text-blue-300"
              >
                {locale === 'tr' ? m.link.titleTr : m.link.title}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        ))}
      </div>

      {/* Direct EnglishMeter Resource Matrix */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Grammar & Vocabulary */}
        <div className="space-y-5">
          <div>
            <h3 className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-slate-50">
              <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
              {locale === 'tr' ? 'Önerilen Grammar Testleri' : 'Recommended Grammar Tests'}
            </h3>
            <div className="mt-3 grid gap-2.5">
              {plan.grammarTests.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => handleTrackLink(link)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {locale === 'tr' ? link.titleTr : link.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {locale === 'tr' ? link.detailTr : link.detail}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-slate-50">
              <Layers className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              {locale === 'tr' ? 'Önerilen Vocabulary Testleri' : 'Recommended Vocabulary Tests'}
            </h3>
            <div className="mt-3 grid gap-2.5">
              {plan.vocabularyTests.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => handleTrackLink(link)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {locale === 'tr' ? link.titleTr : link.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {locale === 'tr' ? link.detailTr : link.detail}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Reading, Listening, Flashcards & Mistake Bank */}
        <div className="space-y-5">
          <div>
            <h3 className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-slate-50">
              <Headphones className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              {locale === 'tr' ? 'Reading, Listening & Üretim Çalışmaları' : 'Reading, Listening & Productive Practice'}
            </h3>
            <div className="mt-3 grid gap-2.5">
              {plan.readingListeningLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => handleTrackLink(link)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {locale === 'tr' ? link.titleTr : link.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {locale === 'tr' ? link.detailTr : link.detail}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-slate-50">
              <RotateCcw className="h-4 w-4 text-amber-600" aria-hidden="true" />
              {locale === 'tr' ? 'Flashcards ve Mistake Bank Tekrarı' : 'Flashcards & Mistake Bank'}
            </h3>
            <div className="mt-3 grid gap-2.5">
              {plan.flashcardLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => handleTrackLink(link)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-amber-400 hover:bg-amber-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {locale === 'tr' ? link.titleTr : link.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {locale === 'tr' ? link.detailTr : link.detail}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                </Link>
              ))}
              <Link
                href={plan.mistakeBankLink.href}
                onClick={() => handleTrackLink(plan.mistakeBankLink)}
                className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 transition hover:bg-rose-100/70 dark:border-rose-800 dark:bg-rose-950/30"
              >
                <div>
                  <div className="text-sm font-bold text-rose-800 dark:text-rose-200">
                    {locale === 'tr' ? plan.mistakeBankLink.titleTr : plan.mistakeBankLink.title}
                  </div>
                  <div className="text-xs text-rose-700/80 dark:text-rose-300/80">
                    {locale === 'tr' ? plan.mistakeBankLink.detailTr : plan.mistakeBankLink.detail}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
