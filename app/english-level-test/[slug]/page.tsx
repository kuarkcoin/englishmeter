import Link from 'next/link';
import { notFound } from 'next/navigation';
import PracticeBreadcrumbs from '@/components/PracticeBreadcrumbs';
import {
  ASSESSMENT_SEO_PAGES,
  ASSESSMENT_SEO_SLUGS,
  getAssessmentSeoPage,
} from '@/lib/assessment/seo-pages';
import { CEFR_BAND_THRESHOLDS, getAssessmentSpec } from '@/lib/assessment/types';
import { CEFR_LEVELS } from '@/lib/placement';
import { buildSeoMetadata, serializeJsonLd, SITE_URL } from '@/lib/seo';

type PageProps = { params: { slug: string } };

export function generateStaticParams() {
  return ASSESSMENT_SEO_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: PageProps) {
  const page = getAssessmentSeoPage(params.slug);
  if (!page) notFound();
  return buildSeoMetadata({
    title: page.metaTitle,
    description: page.description,
    path: `/english-level-test/${page.slug}`,
  });
}

export default function AssessmentSeoLandingPage({ params }: PageProps) {
  const page = getAssessmentSeoPage(params.slug);
  if (!page) notFound();

  const primarySpec = getAssessmentSpec(page.primaryTestId)!;
  const secondarySpec = page.secondaryTestId ? getAssessmentSpec(page.secondaryTestId) : undefined;
  const url = `${SITE_URL}/english-level-test/${page.slug}`;
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'English Level Test', path: '/english-level-test' },
    { name: page.title, path: `/english-level-test/${page.slug}` },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${url}#quiz` },
      },
      {
        '@type': 'Quiz',
        '@id': `${url}#quiz`,
        url,
        name: page.heroHeading,
        description: page.heroSummary,
        inLanguage: 'en',
        isAccessibleForFree: true,
        timeRequired: `PT${primarySpec.durationMinutes}M`,
        educationalLevel: [...CEFR_LEVELS],
        learningResourceType: 'Practice assessment',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: `${SITE_URL}${item.path}`,
        })),
      },
    ],
  };

  const related = page.relatedSlugs
    .map((slug) => ASSESSMENT_SEO_PAGES.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <main className="em-page px-4 py-8 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-4xl space-y-10">
        <PracticeBreadcrumbs items={breadcrumbs} />

        {/* HERO */}
        <header className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 p-6 text-white shadow-xl sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-200">{page.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">{page.heroHeading}</h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-blue-100 sm:text-lg">
            {page.heroSummary}
          </p>
          <p className="mt-4 text-sm font-semibold text-emerald-300">
            {primarySpec.subtitle} · 100% Free Results & PDF Report · No Sign-Up
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href={`/assessment?type=${primarySpec.id}`}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 py-3 text-base font-black text-blue-950 shadow-lg hover:bg-blue-50"
            >
              {page.primaryCtaLabel}
            </Link>
            {secondarySpec && page.secondaryCtaLabel && (
              <Link
                href={`/assessment?type=${secondarySpec.id}`}
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
              >
                {page.secondaryCtaLabel}
              </Link>
            )}
          </div>
        </header>

        {/* HIGHLIGHTS */}
        <section className="grid gap-4 sm:grid-cols-2" aria-label="Key assessment features">
          {page.highlights.map((item) => (
            <div key={item.title} className="em-card rounded-2xl p-5">
              <h2 className="text-lg font-black text-slate-900 dark:text-slate-50">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.body}
              </p>
            </div>
          ))}
        </section>

        {/* METHODOLOGY */}
        <section className="em-card rounded-3xl p-6 sm:p-8" aria-labelledby="page-method-heading">
          <h2 id="page-method-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            {page.methodologyHeading}
          </h2>
          <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-200">
            {page.methodologyParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* WORKED SAMPLE QUESTIONS */}
        <section aria-labelledby="sample-questions-heading">
          <h2 id="sample-questions-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            Worked Sample Questions
          </h2>
          <div className="mt-4 space-y-4">
            {page.samples.map((sample, idx) => (
              <article key={idx} className="em-card rounded-2xl p-5 sm:p-6">
                <div className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  Sample {idx + 1} · {sample.level} · {sample.skill}
                </div>
                <p className="mt-2 text-base font-bold text-slate-900 dark:text-slate-50">{sample.prompt}</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {sample.options.map((opt, optIdx) => (
                    <li
                      key={opt}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                    >
                      <strong className="mr-1.5">{String.fromCharCode(65 + optIdx)}.</strong>
                      {opt}
                    </li>
                  ))}
                </ul>
                <details className="mt-3 rounded-xl border border-blue-200 bg-blue-50/60 p-3 text-sm dark:border-blue-800/60 dark:bg-blue-950/30">
                  <summary className="cursor-pointer font-bold text-blue-900 dark:text-blue-200">
                    Show answer & explanation
                  </summary>
                  <p className="mt-2 text-slate-800 dark:text-slate-100">
                    <strong>Answer:</strong> {String.fromCharCode(65 + sample.correctIndex)} ({sample.options[sample.correctIndex]}).{' '}
                    {sample.explanation}
                  </p>
                </details>
              </article>
            ))}
          </div>
        </section>

        {/* CEFR LEVEL QUICK LINKS */}
        <section aria-labelledby="cefr-band-links">
          <h2 id="cefr-band-links" className="text-xl font-black text-slate-900 dark:text-slate-50">
            Practise Directly by CEFR Level
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[...CEFR_BAND_THRESHOLDS].reverse().map((band) => (
              <Link
                key={band.level}
                href={`/levels/${band.level.toLowerCase()}`}
                className="em-card rounded-2xl p-4 transition hover:border-blue-400"
              >
                <div className="font-black text-blue-800 dark:text-blue-200">
                  {band.level} · {band.name}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Topic study guides & tests →
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="landing-faq-heading">
          <h2 id="landing-faq-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-3">
            {page.faqs.map((faq) => (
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

        {/* RELATED PAGES */}
        <nav aria-label="Related assessments" className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6 dark:border-slate-700">
          <Link
            href="/english-level-test"
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            ← Back to Global Assessment Center
          </Link>
          {related.map((item) => (
            <Link
              key={item.slug}
              href={`/english-level-test/${item.slug}`}
              className="em-card rounded-xl px-4 py-3 text-sm font-bold text-blue-800 hover:border-blue-400 dark:text-blue-200"
            >
              {item.title} →
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
