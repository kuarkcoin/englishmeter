import Link from 'next/link';
import PracticeBreadcrumbs from '@/components/PracticeBreadcrumbs';
import AssessmentCenterClient from '@/components/assessment/AssessmentCenterClient';
import { getAssessmentBankStats } from '@/lib/assessment/bank';
import { CEFR_BAND_THRESHOLDS } from '@/lib/assessment/types';
import { buildSeoMetadata, serializeJsonLd, SITE_URL } from '@/lib/seo';

export function generateMetadata() {
  return buildSeoMetadata({
    title: 'Ücretsiz İngilizce Seviye Tespit Sınavı (A1–C2) – Adaptif & PDF Raporlu',
    description: 'Ücretsiz İngilizce seviye belirleme sınavı ile A1–C2 CEFR seviyenizi öğrenin. Adaptif test, 25/50/100 soruluk sınavlar, beceri analizleri, PDF rapor ve 7/30/90 günlük çalışma planı.',
    path: '/tr/ingilizce-seviye-tespit-sinavi',
    locale: 'tr_TR',
    languages: {
      en: `${SITE_URL}/english-level-test`,
      tr: `${SITE_URL}/tr/ingilizce-seviye-tespit-sinavi`,
      'x-default': `${SITE_URL}/english-level-test`,
    },
  });
}

const trFaqs = [
  {
    question: 'Hangi İngilizce seviye tespit sınavını seçmeliyim?',
    answer: 'En hızlı ve isabetli CEFR tahmini için Adaptif Seviye Testini (20–45 soru) seçebilirsiniz. Sabit süreli ölçüm için Hızlı (25 soru / 15 dk), Standart (50 soru / 35 dk), Kapsamlı (100 soru / 75 dk) veya tek beceri odaklı Grammar, Vocabulary, Reading ve Listening sınavlarını kullanabilirsiniz.',
  },
  {
    question: 'Sonuçlar ve PDF Seviye Raporu gerçekten ücretsiz mi?',
    answer: 'Evet. Üyelik zorunluluğu olmadan tüm sınav sonuçları, cevap açıklamaları, kişiselleştirilmiş çalışma planı ve PDF Seviye Raporu tamamen ücretsizdir.',
  },
  {
    question: 'PDF belgesi resmî bir İngilizce sertifikası yerine geçer mi?',
    answer: 'Hayır. EnglishMeter Seviye Raporu yalnızca kişisel öğrenme ve seviye takibi için hazırlanan gayriresmî bir öz-değerlendirme belgesidir; resmî veya akredite bir sertifika değildir.',
  },
];

export default function TurkishLevelTestHubPage() {
  const stats = getAssessmentBankStats();
  const url = `${SITE_URL}/tr/ingilizce-seviye-tespit-sinavi`;
  const breadcrumbs = [
    { name: 'Ana Sayfa', path: '/' },
    { name: 'English Level Test', path: '/english-level-test' },
    { name: 'İngilizce Seviye Tespit Sınavı', path: '/tr/ingilizce-seviye-tespit-sinavi' },
  ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: 'Ücretsiz İngilizce Seviye Tespit Sınavı (A1–C2)',
        inLanguage: 'tr',
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'FAQPage',
        mainEntity: trFaqs.map((faq) => ({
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

  return (
    <main className="em-page px-4 py-8 sm:py-10" lang="tr">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl space-y-12">
        <PracticeBreadcrumbs items={breadcrumbs} />

        <AssessmentCenterClient defaultLocale="tr" verifiedBankCount={stats.totalVerified} />

        <section aria-labelledby="tr-cefr-heading">
          <h2 id="tr-cefr-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            CEFR İngilizce Seviyeleri (A1–C2)
          </h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...CEFR_BAND_THRESHOLDS].reverse().map((band) => (
              <div key={band.level} className="em-card rounded-2xl p-5">
                <dt className="font-black text-blue-800 dark:text-blue-200">
                  <Link href={`/levels/${band.level.toLowerCase()}`} className="hover:underline">
                    {band.level} · {band.nameTr} ({band.name})
                  </Link>
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {band.summaryTr}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="tr-faq-heading">
          <h2 id="tr-faq-heading" className="text-2xl font-black text-slate-900 dark:text-slate-50">
            Sık Sorulan Sorular
          </h2>
          <div className="mt-4 space-y-3">
            {trFaqs.map((faq) => (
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

        <div className="text-sm">
          <Link href="/english-level-test" className="font-bold text-blue-700 underline dark:text-blue-300">
            Switch to English Assessment Center →
          </Link>
        </div>
      </div>
    </main>
  );
}
