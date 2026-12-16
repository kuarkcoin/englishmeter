import { googlePlayUrl } from '@/lib/google-play';
import { buildSeoMetadata, SITE_URL } from '@/lib/seo';

const title = 'EnglishMeter – İngilizce Kelime ve YDS Test Uygulaması';
const description = 'EnglishMeter ile 5.000 İngilizce kelime çalış, YDS denemeleri çöz, günlük pratiğine yarışma ekle ve İngilizceni geliştir.';
const path = '/android-app';

const seo = buildSeoMetadata({ title, description, path, locale: 'tr_TR', image: '/android-app/opengraph-image' });
// The title already starts with the brand. Avoid appending the site template again.
export const androidMetadata = {
  ...seo,
  title: { absolute: title },
  openGraph: { ...seo.openGraph, title },
  twitter: { ...seo.twitter, title },
};

export const screenshots = [
  { src: '/google-play/screen-2.webp', width: 640, height: 971, alt: 'Feed on ifadesinin anlamını soran örnek cümleli kelime testi' },
  { src: '/google-play/screen-1.webp', width: 640, height: 1246, alt: 'Mechanism kelimesinin doğru cevabı ve açıklaması' },
];

export const application = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'EnglishMeter: İngilizce Öğren',
  url: `${SITE_URL}${path}`,
  description,
  operatingSystem: 'Android',
  applicationCategory: 'EducationalApplication',
  image: `${SITE_URL}/google-play/icon.webp`,
  screenshot: screenshots.map(({ src }) => SITE_URL + src),
  downloadUrl: googlePlayUrl('landing_top'),
};
