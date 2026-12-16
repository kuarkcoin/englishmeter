import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft, ArrowUpRight, BookOpen, ChevronDown, ClipboardCheck, Layers,
  ListChecks, QrCode, RotateCcw, Smartphone, Trophy, ZoomIn,
} from 'lucide-react';
import GooglePlayPromo from '@/components/GooglePlayPromo';
import { serializeJsonLd } from '@/lib/seo';
import { androidMetadata, application, screenshots } from './content';

export const metadata = androidMetadata;

const features = [
  {
    icon: BookOpen, title: 'İngilizce kelime öğrenme',
    text: '5.000 kelimeyi örnek cümleler ve Türkçe karşılıklarıyla çalış. Her biri 25 sorudan oluşan 200 testten birini seç.',
  },
  {
    icon: ClipboardCheck, title: 'YDS hazırlığı',
    text: 'YDS kelime çalışması yaptıktan sonra bir YDS deneme sınavı çöz. Takıldığın sorulara dönerek hangi konuları tekrar edeceğini belirle.',
  },
  {
    icon: Trophy, title: 'Günlük yarışma pratiği',
    text: 'Global Race’e katıl veya bir İngilizce kelime yarışması için Vocabulary Race’i seç.',
  },
  {
    icon: Layers, title: 'İngilizce flashcard çalışması',
    text: 'Kelimeyi oku ve anlamını hatırlamaya çalış. Sonra kartı çevirip cevabını kontrol et.',
  },
  {
    icon: ListChecks, title: 'Gramer ve okuma',
    text: 'Bir İngilizce gramer testi çöz, kısa metinlerle okuma pratiği yap. Verbs in Context ile fiillerin cümle içinde nasıl kullanıldığını gör.',
  },
  {
    icon: RotateCcw, title: 'Yanlışlar Bankası',
    text: 'Mistake Bank’te yanlış yaptığın soruları yeniden çöz. Doğru cevap oranını takip ederek ilerlemeni gör.',
  },
];

const questions = [
  {
    question: 'Uygulamayı kullanmak için hesap açmam gerekir mi?',
    answer: 'Hayır. EnglishMeter’ı Google Play’den indirip hesap oluşturmadan çalışmaya başlayabilirsin.',
  },
  {
    question: 'İnternet bağlantısı olmadan çalışabilir miyim?',
    answer: 'Evet. Uygulamayı yükledikten sonra kelime ve gramer testlerini çevrimdışı çözebilirsin.',
  },
  {
    question: 'Web sitesindeki testlerim uygulamaya aktarılır mı?',
    answer: 'Hayır. Web sitesindeki puanların ve kayıtlı testlerin tarayıcında kalır. Uygulama, telefonda yaptığın çalışmaları ayrı kaydeder.',
  },
  {
    question: 'YDS denemeleri resmî sınav mı?',
    answer: 'Hayır. EnglishMeter bağımsız bir İngilizce öğrenme uygulamasıdır. Denemeler sınava hazırlanman içindir ve sonuçlar resmî YDS puanı yerine geçmez.',
  },
];

export default function AndroidAppPage() {
  return (
    <main lang="tr" className="mx-auto max-w-6xl px-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(application) }} />
      <nav className="flex flex-wrap items-center justify-between gap-3 py-4 sm:py-5" aria-label="Sayfa bağlantıları">
        <span className="flex min-h-11 items-center gap-2.5 text-lg font-black tracking-tight sm:text-xl">
          <Image src="/google-play/icon.webp" alt="" width={40} height={40} unoptimized priority className="rounded-xl" />
          EnglishMeter
        </span>
        <Link prefetch={false} href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> Ana sayfa
        </Link>
      </nav>

      <header className="grid items-center gap-7 overflow-hidden rounded-3xl bg-[#0A1833] bg-[radial-gradient(ellipse_at_95%_75%,#125861,transparent_60%)] p-6 text-white shadow-md sm:p-10 md:grid-cols-2 lg:gap-12 lg:p-14">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <Smartphone size={18} aria-hidden="true" /> Android uygulaması
          </p>
          <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl md:text-4xl lg:text-6xl">
            EnglishMeter <span className="block text-teal-300">artık cebinde!</span>
          </h1>
          <p className="mt-5 max-w-md leading-relaxed text-slate-200 sm:text-lg">
            5.000 İngilizce kelimeyi örnek cümlelerle öğren. YDS denemeleri çöz, günlük pratiğine yarışma ekle ve zorlandığın soruları tekrar et.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <GooglePlayPromo variant="Compact" placement="landing_top" language="tr" />
            <a href="#indir" className="hidden min-h-11 items-center gap-2 text-sm font-bold hover:underline lg:inline-flex">
              <QrCode size={19} aria-hidden="true" /> QR kodla indir
            </a>
          </div>
        </div>

        <figure className="mx-auto w-full max-w-md">
          <div className="grid grid-cols-2 items-center gap-3 sm:gap-5">
            {screenshots.map(({ src, width, height, alt }) => (
              <a key={src} href={src} aria-label={`Büyüt — ${alt}`}
                className="overflow-hidden rounded-2xl border-2 border-white/30 bg-slate-950 shadow-xl hover:border-teal-300 focus-visible:outline-offset-4">
                <Image src={src} alt={alt} width={width} height={height} unoptimized priority className="h-auto w-full" />
              </a>
            ))}
          </div>
          <figcaption className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-slate-200">
            <ZoomIn size={16} aria-hidden="true" /> Büyütmek için bir ekran görüntüsü seç
          </figcaption>
        </figure>
      </header>

      <section className="my-12 sm:my-16" aria-labelledby="features">
        <h2 id="features" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Bugün ne çalışmak istersin?</h2>
        <ul className="mt-7 grid gap-7 sm:grid-cols-2 sm:gap-9 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <h3 className="flex items-center gap-3 text-lg font-bold">
                <span className="rounded-xl bg-teal-100 p-2.5 text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                  <Icon size={22} aria-hidden="true" />
                </span>
                {title}
              </h3>
              <p className="mt-3 leading-relaxed text-[rgb(var(--muted))]">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-5 border-t border-[rgb(var(--border))] py-10 md:grid-cols-[1fr_2fr] md:py-14" aria-labelledby="faq">
        <div>
          <h2 id="faq" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Sık sorulan sorular</h2>
          <a href="https://www.xarmygames.online/englishmeter-privacy-policy.html#tr" referrerPolicy="no-referrer"
            className="mt-2 inline-flex min-h-11 items-center gap-1 font-semibold text-teal-800 hover:underline dark:text-teal-300">
            Uygulama gizlilik politikası <ArrowUpRight aria-hidden="true" size={18} />
          </a>
        </div>
        <div className="divide-y divide-[rgb(var(--border))]">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-4 font-bold [&::-webkit-details-marker]:hidden">
                {question}<ChevronDown size={20} aria-hidden="true" className="shrink-0 group-open:rotate-180" />
              </summary>
              <p className="pb-5 leading-relaxed text-[rgb(var(--muted))]">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="indir" aria-labelledby="download" className="flex items-center justify-between gap-6 rounded-3xl bg-[#0A1833] p-7 text-white sm:px-12">
        <div>
          <h2 id="download" className="text-2xl font-extrabold tracking-tight sm:text-3xl">İlk testini bugün çöz</h2>
          <p className="mb-6 mt-3 text-slate-200">EnglishMeter’ı indir ve 25 soruluk bir İngilizce kelime testiyle başla.</p>
          <GooglePlayPromo variant="Compact" placement="landing_bottom" language="tr" />
        </div>
        <figure className="hidden w-[212px] shrink-0 lg:block">
          <Image src="/google-play/qr.svg" alt="EnglishMeter Google Play sayfasını açan QR kodu" width={212} height={212} unoptimized className="rounded-xl" />
          <figcaption className="mt-3 text-center text-sm text-teal-200">Telefonunla tara</figcaption>
        </figure>
      </section>
    </main>
  );
}
