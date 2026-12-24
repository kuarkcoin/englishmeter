import Link from 'next/link';
import PracticeBreadcrumbs from '@/components/PracticeBreadcrumbs';
import SpeakingWritingWorkshop from '@/components/assessment/SpeakingWritingWorkshop';
import { buildSeoMetadata, serializeJsonLd, SITE_URL } from '@/lib/seo';

export function generateMetadata() {
  return buildSeoMetadata({
    title: 'Speaking & Writing Practice Workshop (A1–C2) – Self-Assessment',
    description: 'Practise CEFR-graded English speaking prompts and guided writing tasks from A1 to C2 with structured checklists. Practice workshop only—no uncalibrated automated CEFR score.',
    path: '/english-level-test/speaking-writing',
  });
}

export default function SpeakingWritingPage() {
  const url = `${SITE_URL}/english-level-test/speaking-writing`;
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'English Level Test', path: '/english-level-test' },
    { name: 'Speaking & Writing Workshop', path: '/english-level-test/speaking-writing' },
  ];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: 'English Speaking & Writing Practice Workshop (A1–C2)',
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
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

  return (
    <main className="em-page px-4 py-8 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-4xl space-y-8">
        <PracticeBreadcrumbs items={breadcrumbs} />
        <header className="rounded-3xl bg-gradient-to-br from-slate-950 to-indigo-900 p-6 text-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
            Productive Skills · A1–C2 Guided Practice
          </p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">
            Speaking & Writing Practice Workshop
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-blue-100">
            Build productive fluency with CEFR-aligned speaking prompts, EnglishMeter’s AI conversation coach, and
            structured writing checklists—with transparent boundaries on automated grading.
          </p>
        </header>

        <SpeakingWritingWorkshop />

        <nav className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/english-level-test"
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            ← Back to Assessment Center
          </Link>
          <Link
            href="/english-level-test/listening"
            className="em-card rounded-xl px-5 py-3 text-sm font-bold text-blue-800 dark:text-blue-200"
          >
            Take Listening Level Test (40Q) →
          </Link>
        </nav>
      </div>
    </main>
  );
}
