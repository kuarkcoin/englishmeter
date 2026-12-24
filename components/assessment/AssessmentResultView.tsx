'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Share2,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  ShieldAlert,
  TrendingUp,
  RotateCcw,
  Award,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import type { AssessmentQuestion, AssessmentSkill } from '@/lib/assessment/types';
import type { AssessmentEvaluation } from '@/lib/assessment/scoring';
import { isChoiceCorrect } from '@/lib/assessment/scoring';
import type { AssessmentHistoryEntry } from '@/lib/assessment/session';
import { downloadLevelReportPdf } from '@/lib/assessment/pdf-report';
import { ASSESSMENT_COPY, type AssessmentLocale } from '@/lib/assessment/i18n';
import { trackLevelReportDownloaded } from '@/lib/analytics';
import StudyPlanPanel from '@/components/assessment/StudyPlanPanel';
import ListeningAudioPlayer from '@/components/assessment/ListeningAudioPlayer';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

const SKILL_META: Record<AssessmentSkill, { en: string; tr: string; testHref: string; color: string }> = {
  grammar: { en: 'Grammar', tr: 'Grammar', testHref: '/english-level-test/grammar', color: '#2563eb' },
  vocabulary: { en: 'Vocabulary', tr: 'Vocabulary', testHref: '/english-level-test/vocabulary', color: '#10b981' },
  reading: { en: 'Reading', tr: 'Reading', testHref: '/english-level-test/reading', color: '#6366f1' },
  listening: { en: 'Listening', tr: 'Listening', testHref: '/english-level-test/listening', color: '#f59e0b' },
};

export default function AssessmentResultView({
  evaluation,
  questions,
  answers,
  history,
  locale,
  onRetake,
}: {
  evaluation: AssessmentEvaluation;
  questions: readonly AssessmentQuestion[];
  answers: Readonly<Record<string, string>>;
  history: readonly AssessmentHistoryEntry[];
  locale: AssessmentLocale;
  onRetake: () => void;
}) {
  const copy = ASSESSMENT_COPY[locale];
  const [learnerName, setLearnerName] = useState('');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'unanswered' | 'correct'>('all');
  const [copiedNotice, setCopiedNotice] = useState(false);

  const previousAttempts = useMemo(
    () => history.filter((item) => item.reportId !== evaluation.reportId).slice(0, 5),
    [history, evaluation.reportId],
  );
  const latestPrevious = previousAttempts[0] ?? null;
  const scoreDelta = latestPrevious ? evaluation.performanceScore - latestPrevious.performanceScore : null;

  const measuredSkillChartData = useMemo(
    () =>
      (['grammar', 'vocabulary', 'reading', 'listening'] as AssessmentSkill[])
        .map((skill) => {
          const s = evaluation.skillScores[skill];
          return {
            skill: SKILL_META[skill][locale],
            score: s.measured && s.score100 !== null ? s.score100 : 0,
            measured: s.measured,
            color: SKILL_META[skill].color,
          };
        })
        .filter((item) => item.measured),
    [evaluation.skillScores, locale],
  );

  const filteredQuestions = useMemo(() => {
    return questions
      .map((q, index) => {
        const chosen = answers[q.id];
        const correct = isChoiceCorrect(q, chosen);
        const status: 'correct' | 'incorrect' | 'unanswered' = !chosen
          ? 'unanswered'
          : correct
            ? 'correct'
            : 'incorrect';
        return { q, index, chosen, status };
      })
      .filter((row) => reviewFilter === 'all' || row.status === reviewFilter);
  }, [questions, answers, reviewFilter]);

  const handleDownloadPdf = () => {
    downloadLevelReportPdf({
      evaluation,
      learnerName,
      locale,
    });
    trackLevelReportDownloaded({
      testType: evaluation.testId,
      cefrLevel: evaluation.estimatedLevel,
      performanceScore: evaluation.performanceScore,
    });
  };

  const shareText =
    locale === 'tr'
      ? `EnglishMeter Global Seviye Testinde tahmini CEFR seviyem: ${evaluation.estimatedLevel} (${evaluation.cefrBandNameTr}) · Performans Puanım: ${evaluation.performanceScore}/100! Ücretsiz test:`
      : `I just got ${evaluation.estimatedLevel} (${evaluation.cefrBandName}) with a ${evaluation.performanceScore}/100 performance score on EnglishMeter’s Global English Level Assessment Center! Try it free:`;
  const shareUrl = 'https://www.englishmeter.net/english-level-test';

  const handleShare = async () => {
    const fullText = `${shareText} ${shareUrl}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'EnglishMeter Level Result', text: shareText, url: shareUrl });
        return;
      } catch {
        // Fallback to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      // Ignore clipboard failure.
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:py-12">
      {/* HERO CEFR SUMMARY CARD */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-100">
            <Award className="h-4 w-4" aria-hidden="true" />
            {evaluation.testTitle}
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs text-blue-100">
            {evaluation.reportId}
          </span>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
              {copy.estimatedLevel}
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-4">
              <span className="text-6xl font-black tracking-tight sm:text-7xl">
                {evaluation.estimatedLevel}
              </span>
              <div>
                <div className="text-2xl font-extrabold text-blue-100">
                  {locale === 'tr' ? evaluation.cefrBandNameTr : evaluation.cefrBandName}
                </div>
                <div className="mt-1 text-xs text-blue-200">
                  {copy.confidenceLabel}:{' '}
                  <strong className="uppercase text-white">{evaluation.confidenceLevel}</strong>
                  {' · '}
                  {locale === 'tr'
                    ? 'Zorluk ağırlıklı IRT tahmini'
                    : 'Difficulty-weighted IRT estimate'}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-1.5 font-semibold text-emerald-100">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {evaluation.correctCount} {copy.correct}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/20 px-3 py-1.5 font-semibold text-rose-100">
                <XCircle className="h-4 w-4" aria-hidden="true" />
                {evaluation.incorrectCount} {copy.incorrect}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-1.5 font-semibold text-amber-100">
                <MinusCircle className="h-4 w-4" aria-hidden="true" />
                {evaluation.unansweredCount} {copy.unanswered}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 font-semibold text-blue-100">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {formatDuration(evaluation.durationSeconds)}
              </span>
            </div>
          </div>

          {/* 0-100 Performance Index */}
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
                {copy.performanceScore}
              </span>
              {scoreDelta !== null && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    scoreDelta >= 0 ? 'bg-emerald-400/25 text-emerald-100' : 'bg-rose-400/25 text-rose-100'
                  }`}
                >
                  {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta} pts
                </span>
              )}
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-5xl font-black">{evaluation.performanceScore}</span>
              <span className="text-lg font-bold text-blue-200">/ 100</span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                style={{ width: `${evaluation.performanceScore}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-blue-100/90">
              {locale === 'tr'
                ? `Ham doğruluk: %${evaluation.rawAccuracyPercent}. CEFR seviyesi yalnızca doğru yüzdesiyle değil, soruların CEFR zorluğu ve ölçülen beceri dağılımıyla hesaplanır.`
                : `Raw accuracy: ${evaluation.rawAccuracyPercent}%. Your CEFR estimate weights item difficulty and measured skills rather than raw percentage alone.`}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-blue-950 hover:bg-blue-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {copy.retakeTest}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/20"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            {copiedNotice ? copy.copiedShare : copy.shareResult}
          </button>
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-blue-100 hover:bg-white/10"
          >
            Share on X
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-blue-100 hover:bg-white/10"
          >
            LinkedIn
          </a>
          <Link
            href="/english-level-test"
            className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-blue-100 hover:bg-white/10"
          >
            {copy.backToCenter}
          </Link>
        </div>
      </section>

      {/* MANDATORY SCOPE NOTICE: SPEAKING & WRITING NOT ASSESSED */}
      <section
        role="note"
        aria-label={copy.speakingWritingNoticeTitle}
        className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-100"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <div className="space-y-1.5 text-sm">
            <h2 className="font-black">{copy.speakingWritingNoticeTitle}</h2>
            <p className="leading-relaxed opacity-90">{copy.speakingWritingNoticeBody}</p>
            <p className="text-xs font-semibold opacity-85">{copy.unofficialDisclaimer}</p>
          </div>
        </div>
      </section>

      {/* FREE PDF REPORT DOWNLOAD CARD */}
      <section className="em-card rounded-3xl p-6 sm:p-8" aria-labelledby="pdf-report-heading">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {locale === 'tr' ? 'Ücretsiz PDF Belgesi' : 'Free Official-Style PDF Summary'}
            </span>
            <h2 id="pdf-report-heading" className="mt-2 text-xl font-black text-slate-900 dark:text-slate-50">
              {copy.downloadPdf}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {locale === 'tr'
                ? 'EnglishMeter logosu, tahmini CEFR seviyeniz, beceri puanlarınız, sınav tarihi ve benzersiz sonuç numaranızla anında indirin. Resmî sertifika değildir.'
                : 'Includes EnglishMeter logo, your estimated CEFR level, measured skill scores, assessment date, unique Report ID, and clear self-assessment notice.'}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:flex-row md:w-auto">
            <input
              type="text"
              value={learnerName}
              onChange={(e) => setLearnerName(e.target.value)}
              maxLength={64}
              placeholder={copy.namePlaceholder}
              aria-label={copy.namePlaceholder}
              className="em-input min-h-12 w-full text-sm sm:w-64"
            />
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              PDF Report
            </button>
          </div>
        </div>
      </section>

      {/* SKILL BREAKDOWN (NEVER SCORES UNMEASURED SKILLS) */}
      <section className="em-card rounded-3xl p-6 sm:p-8" aria-labelledby="skill-breakdown-heading">
        <h2 id="skill-breakdown-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
          {copy.skillBreakdown}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {(['grammar', 'vocabulary', 'reading', 'listening'] as AssessmentSkill[]).map((skill) => {
            const s = evaluation.skillScores[skill];
            const meta = SKILL_META[skill];
            return (
              <div
                key={skill}
                className={`rounded-2xl border p-5 ${
                  s.measured
                    ? 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60'
                    : 'border-dashed border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-black text-slate-900 dark:text-slate-100">
                    {meta[locale]}
                  </h3>
                  {s.measured && s.estimatedLevel ? (
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-black text-blue-700 dark:bg-blue-950/70 dark:text-blue-200">
                      {s.estimatedLevel} · {s.score100}/100
                    </span>
                  ) : (
                    <span className="rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      —
                    </span>
                  )}
                </div>

                {s.measured && s.score100 !== null ? (
                  <>
                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${s.score100}%`, backgroundColor: meta.color }}
                      />
                    </div>
                    <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
                      {s.correct}/{s.total} {copy.correct.toLowerCase()} ({s.accuracyPercent}%)
                      {s.unanswered > 0 ? ` · ${s.unanswered} ${copy.unanswered.toLowerCase()}` : ''}
                    </p>
                  </>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{copy.notAssessed}</p>
                    <Link
                      href={meta.testHref}
                      className="text-xs font-bold text-blue-700 hover:underline dark:text-blue-300"
                    >
                      {copy.takeSkillTest} →
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Measured Skills Visual Chart */}
        {measuredSkillChartData.length > 1 && (
          <div className="mt-6 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={measuredSkillChartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <XAxis dataKey="skill" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="score" radius={[10, 10, 0, 0]} maxBarSize={56}>
                  {measuredSkillChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* CEFR Level Band Accuracy Grid */}
        <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-700">
          <h3 className="text-sm font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {locale === 'tr' ? 'CEFR Seviye Bazlı Performans (A1–C2)' : 'Performance Across CEFR Bands (A1–C2)'}
          </h3>
          <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {evaluation.levelBreakdown.map((band) => (
              <div
                key={band.level}
                className="rounded-xl border border-slate-200 p-3 text-center dark:border-slate-700"
              >
                <div className="text-sm font-black text-slate-900 dark:text-slate-100">{band.level}</div>
                {band.total > 0 ? (
                  <>
                    <div className="mt-1 text-lg font-black text-blue-600 dark:text-blue-400">
                      {band.percentage}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {band.correct}/{band.total}
                    </div>
                  </>
                ) : (
                  <div className="mt-2 text-xs text-slate-400">—</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STRONG & WEAK TOPICS */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="em-card rounded-3xl p-6">
          <h2 className="text-lg font-black text-emerald-700 dark:text-emerald-300">
            {copy.strongTopics}
          </h2>
          {evaluation.strongTopics.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {evaluation.strongTopics.map((t) => (
                <li
                  key={`${t.skill}-${t.topic}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50/70 px-3.5 py-2.5 text-sm dark:bg-emerald-950/30"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">{t.topic}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t.level} · {SKILL_META[t.skill][locale]}
                    </div>
                  </div>
                  <span className="font-black text-emerald-700 dark:text-emerald-300">
                    {t.percentage}% ({t.correct}/{t.total})
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              {locale === 'tr'
                ? 'Daha geniş konu analizi için Standard (50 soru) veya Comprehensive (100 soru) testini deneyin.'
                : 'Take a Standard (50Q) or Comprehensive (100Q) test to unlock richer topic-level strengths.'}
            </p>
          )}
        </div>

        <div className="em-card rounded-3xl p-6">
          <h2 className="text-lg font-black text-rose-700 dark:text-rose-300">
            {copy.weakTopics}
          </h2>
          {evaluation.weakTopics.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {evaluation.weakTopics.map((t) => (
                <li
                  key={`${t.skill}-${t.topic}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-rose-50/70 px-3.5 py-2.5 text-sm dark:bg-rose-950/30"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">{t.topic}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t.level} · {SKILL_META[t.skill][locale]}
                    </div>
                  </div>
                  <span className="font-black text-rose-700 dark:text-rose-300">
                    {t.percentage}% ({t.correct}/{t.total})
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-300">
              {locale === 'tr'
                ? 'Ölçülen konularda belirgin bir zayıf alan saptanmadı.'
                : 'Strong consistency across measured topics! Challenge yourself with the next CEFR band.'}
            </p>
          )}
        </div>
      </section>

      {/* COMPARISON WITH PREVIOUS ASSESSMENTS */}
      {previousAttempts.length > 0 && (
        <section className="em-card rounded-3xl p-6 sm:p-8" aria-labelledby="previous-comparison-heading">
          <h2 id="previous-comparison-heading" className="flex items-center gap-2 text-xl font-black text-slate-900 dark:text-slate-50">
            <TrendingUp className="h-5 w-5 text-blue-600" aria-hidden="true" />
            {copy.previousComparison}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="py-2 pr-3">{locale === 'tr' ? 'Tarih' : 'Date'}</th>
                  <th className="py-2 pr-3">{locale === 'tr' ? 'Sınav' : 'Assessment'}</th>
                  <th className="py-2 pr-3">CEFR</th>
                  <th className="py-2 pr-3">{locale === 'tr' ? 'Puan' : 'Score'}</th>
                  <th className="py-2">{locale === 'tr' ? 'Fark' : 'Change'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                <tr className="bg-blue-50/50 font-bold dark:bg-blue-950/30">
                  <td className="py-3 pr-3">{locale === 'tr' ? 'Bugün (Güncel)' : 'Current'}</td>
                  <td className="py-3 pr-3">{evaluation.testTitle}</td>
                  <td className="py-3 pr-3 text-blue-700 dark:text-blue-300">{evaluation.estimatedLevel}</td>
                  <td className="py-3 pr-3">{evaluation.performanceScore}/100</td>
                  <td className="py-3 text-emerald-700 dark:text-emerald-300">
                    {scoreDelta !== null ? `${scoreDelta >= 0 ? '+' : ''}${scoreDelta} pts` : '—'}
                  </td>
                </tr>
                {previousAttempts.map((prev) => (
                  <tr key={prev.attemptId}>
                    <td className="py-3 pr-3 text-slate-500 dark:text-slate-400">
                      {new Date(prev.completedAt).toISOString().slice(0, 10)}
                    </td>
                    <td className="py-3 pr-3">{prev.testTitle}</td>
                    <td className="py-3 pr-3 font-bold">{prev.estimatedLevel}</td>
                    <td className="py-3 pr-3">{prev.performanceScore}/100</td>
                    <td className="py-3 text-slate-400">{prev.correctCount}/{prev.totalQuestions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PERSONALIZED 7 / 30 / 90 DAY STUDY PLAN */}
      <StudyPlanPanel evaluation={evaluation} locale={locale} />

      {/* DETAILED ANSWER REVIEW & EXPLANATIONS */}
      <section className="space-y-4" aria-labelledby="answer-review-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="answer-review-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            {copy.answerReview}
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `${copy.filterAll} (${questions.length})`],
                ['incorrect', `${copy.filterIncorrect} (${evaluation.incorrectCount})`],
                ['unanswered', `${copy.filterUnanswered} (${evaluation.unansweredCount})`],
                ['correct', `${copy.filterCorrect} (${evaluation.correctCount})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setReviewFilter(key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  reviewFilter === key
                    ? 'bg-slate-900 text-white dark:bg-blue-600'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredQuestions.map(({ q, index, chosen, status }) => (
            <article
              key={q.id}
              className={`rounded-2xl border-2 p-5 sm:p-6 ${
                status === 'correct'
                  ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-800/60 dark:bg-emerald-950/20'
                  : status === 'unanswered'
                    ? 'border-amber-200 bg-amber-50/30 dark:border-amber-800/60 dark:bg-amber-950/20'
                    : 'border-rose-200 bg-rose-50/30 dark:border-rose-800/60 dark:bg-rose-950/20'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide">
                <span className="text-slate-500 dark:text-slate-400">
                  #{index + 1} · {q.level} · {SKILL_META[q.skill][locale]} · {q.topic}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 ${
                    status === 'correct'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                      : status === 'unanswered'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-200'
                  }`}
                >
                  {status === 'correct' ? copy.correct : status === 'unanswered' ? copy.unanswered : copy.incorrect}
                </span>
              </div>

              {q.passage && (
                <details className="mt-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-slate-700 dark:bg-slate-900">
                  <summary className="cursor-pointer font-bold text-slate-800 dark:text-slate-100">
                    {q.passage.title}
                  </summary>
                  <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{q.passage.text}</p>
                </details>
              )}

              {q.audio && (
                <div className="mt-3">
                  <ListeningAudioPlayer clip={q.audio} locale={locale} maxPlays={0} allowTranscript />
                </div>
              )}

              <p className="mt-3 text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-50">
                {q.prompt}
              </p>

              <div className="mt-3 grid gap-2">
                {q.choices.map((c) => {
                  const isSelected = chosen?.toUpperCase() === c.id.toUpperCase();
                  return (
                    <div
                      key={c.id}
                      className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                        c.isCorrect
                          ? 'border-emerald-400 bg-emerald-100/70 font-bold text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-100'
                          : isSelected
                            ? 'border-rose-400 bg-rose-100/70 font-semibold text-rose-950 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-100'
                            : 'border-slate-200 bg-white/70 text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
                      }`}
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-black">
                        {c.id}
                      </span>
                      <span>{c.text}</span>
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-sm text-blue-950 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-100">
                  <strong className="font-bold">
                    {locale === 'tr' ? 'Açıklama: ' : 'Explanation: '}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
