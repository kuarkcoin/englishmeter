import Link from 'next/link';
import PracticeBreadcrumbs from '@/components/PracticeBreadcrumbs';
import AssessmentCenterClient from '@/components/assessment/AssessmentCenterClient';
import { CEFR_LEVELS } from '@/lib/placement';
import { getAssessmentBankStats } from '@/lib/assessment/bank';
import { ASSESSMENT_SEO_PAGES } from '@/lib/assessment/seo-pages';
import { CEFR_BAND_THRESHOLDS } from '@/lib/assessment/types';
import { buildSeoMetadata, serializeJsonLd, SITE_URL } from '@/lib/seo';

export function generateMetadata() {
  return buildSeoMetadata({
    title: 'Free English Level Test – Global CEFR Assessment Center (A1–C2)',
    description: 'Take a free adaptive, quick (25Q), standard (50Q), comprehensive (100Q), or skill-based English level test (A1–C2). Get instant CEFR results, free PDF report, and a personalized study plan.',
    path: '/english-level-test',
    languages: {
      en: `${SITE_URL}/english-level-test`,
      tr: `${SITE_URL}/tr/ingilizce-seviye-tespit-sinavi`,
      'x-default': `${SITE_URL}/english-level-test`,
    },
  });
}

const faqs = [
  {
    question: 'Which English level test should I choose?',
    answer: 'Choose the Adaptive English Level Test (20–45 questions) for the fastest, highest-precision estimate tailored to your live answers. Choose Quick (25Q / 15m) for a brief snapshot, Standard (50Q / 35m) for balanced placement, Comprehensive (100Q / 75m) for deep diagnostics, or a Skill Test (Grammar, Vocabulary, Reading, Listening) to focus on one area.',
  },
  {
    question: 'How is my CEFR level calculated?',
    answer: 'EnglishMeter uses difficulty-weighted 2PL Item Response Theory (IRT) across your measured skills rather than a raw percentage alone. Harder items carry calibrated difficulty weights, and foundational consistency across lower bands is checked so lucky guesses do not inflate your level.',
  },
  {
    question: 'Are Speaking and Writing included in my CEFR level?',
    answer: 'No. Our online assessments measure Grammar, Vocabulary, Reading, and (in the Listening Test) Listening. We never score unmeasured skills and clearly state that Speaking and Writing are not assessed in the overall estimate.',
  },
  {
    question: 'Is the test free, and can I download a PDF report without signing up?',
    answer: 'Yes. Every test, full answer explanation, 7/30/90-day personalized study plan, and downloadable EnglishMeter PDF Level Report is 100% free with no account required.',
  },
  {
    question: 'Is the EnglishMeter Level Report an official CEFR certificate?',
    answer: 'No. The PDF report is an unofficial self-assessment document designed for study guidance and personal progress tracking. It is not an official or accredited certification (such as IELTS, TOEFL, or Cambridge).',
  },
];

export default function EnglishLevelTestPage() {
  const stats = getAssessmentBankStats();
  const url = `${SITE_URL}/english-level-test`;
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'English tests', path: '/english-tests' },
    { name: 'English Level Assessment Center', path: '/english-level-test' },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: 'Free English Level Test – Global CEFR Assessment Center',
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${url}#quiz` },
      },
      {
        '@type': 'Quiz',
        '@id': `${url}#quiz`,
        url,
        name: 'EnglishMeter Global CEFR English Level Test (A1–C2)',
        description: 'Free adaptive, quick, standard, comprehensive, and skill-based English level tests across A1–C2 with free results, explanations, study plans, and PDF reports.',
        inLanguage: 'en',
        isAccessibleForFree: true,
        timeRequired: 'PT15M',
        educationalLevel: [...CEFR_LEVELS],
        learningResourceType: 'Placement and proficiency self-assessment',
        teaches: ['English grammar', 'English vocabulary', 'English reading comprehension', 'English listening comprehension'],
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: `${SITE_URL}${item.path}`,
        })),
      },
    ],
  };

  return (
    <main className="em-page px-4 py-8 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl space-y-12">
        <PracticeBreadcrumbs items={breadcrumbs} />

        <AssessmentCenterClient defaultLocale="en" verifiedBankCount={stats.totalVerified} />

        {/* CEFR A1-C2 SCALE OVERVIEW */}
        <section aria-labelledby="cefr-levels-heading">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="cefr-levels-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
                CEFR English Levels Explained (A1 to C2)
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Explore dedicated level descriptions, study guides, and sample tests for every CEFR band.
              </p>
            </div>
            <Link href="/english-level-test/cefr" className="text-sm font-bold text-blue-700 underline dark:text-blue-300">
              Full CEFR guide →
            </Link>
          </div>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...CEFR_BAND_THRESHOLDS].reverse().map((band) => (
              <div key={band.level} className="em-card flex flex-col rounded-2xl p-5">
                <dt className="flex items-center justify-between">
                  <Link
                    href={`/levels/${band.level.toLowerCase()}`}
                    className="text-lg font-black text-blue-800 hover:underline dark:text-blue-200"
                  >
                    {band.level} · {band.name}
                  </Link>
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {stats.byLevel[band.level].total} Q
                  </span>
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {band.summary}
                </dd>
                <div className="mt-auto pt-4 text-xs font-bold text-blue-700 dark:text-blue-300">
                  <Link href={`/levels/${band.level.toLowerCase()}`} className="hover:underline">
                    Explore {band.level} guides & tests →
                  </Link>
                </div>
              </div>
            ))}
          </dl>
        </section>

        {/* INTERNATIONAL ASSESSMENT GUIDES & SPECIALIZED LANDING PAGES */}
        <section aria-labelledby="assessment-guides-heading" className="em-card rounded-3xl p-6 sm:p-8">
          <h2 id="assessment-guides-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            Explore Specialized Level Tests & Guides
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Looking for a specific assessment format, sample questions, or our Turkish-language guide? Browse all dedicated pages below.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ASSESSMENT_SEO_PAGES.map((page) => (
              <Link
                key={page.slug}
                href={`/english-level-test/${page.slug}`}
                className="rounded-2xl border border-slate-200 p-4 transition hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <div className="text-sm font-black text-blue-800 dark:text-blue-200">{page.title}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{page.eyebrow}</div>
              </Link>
            ))}
            <Link
              href="/tr/ingilizce-seviye-tespit-sinavi"
              className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 transition hover:border-emerald-400 dark:border-emerald-800/60 dark:bg-emerald-950/30"
            >
              <div className="text-sm font-black text-emerald-800 dark:text-emerald-200">
                Türkçe: İngilizce Seviye Tespit Sınavı
              </div>
              <div className="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                Ücretsiz A1–C2 adaptif test ve PDF rapor
              </div>
            </Link>
          </div>
        </section>

        {/* METHODOLOGY & TRANSPARENCY */}
        <section aria-labelledby="methodology-heading" className="em-card rounded-3xl p-6 sm:p-8">
          <h2 id="methodology-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            Transparent Psychometric Methodology
          </h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p>
              Every question in EnglishMeter’s unified bank ({stats.totalVerified.toLocaleString('en-US')} verified,
              deduplicated items across A1–C2: {stats.bySkill.grammar} Grammar, {stats.bySkill.vocabulary} Vocabulary,{' '}
              {stats.bySkill.reading} Reading, and {stats.bySkill.listening} Listening) is tagged by CEFR level,
              skill, and topic. Our adaptive engine starts at B1 and applies Bayesian EAP estimation so a single error
              never triggers erratic jumps.
            </p>
            <p>
              Your final report clearly distinguishes measured skills from unmeasured skills. If Listening, Speaking,
              or Writing was not assessed in a given test, EnglishMeter never invents a score for it. Use your free
              PDF Level Report and 7/30/90-day study plan as an actionable learning roadmap—not as an official
              accredited certificate.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="placement-faq-heading">
          <h2 id="placement-faq-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-3">
            {faqs.map((faq) => (
              <details key={faq.question} className="em-card rounded-2xl p-5">
                <summary className="cursor-pointer font-bold text-slate-900 dark:text-slate-50">
                  {faq.question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
