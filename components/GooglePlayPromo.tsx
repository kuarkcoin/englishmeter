'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ArrowUpRight, Check, X } from 'lucide-react';
import { trackGooglePlay } from '@/lib/analytics';
import { googlePlayUrl, hidePlayBanner, type PlayLanguage, type PlayPlacement, type ResultCategory } from '@/lib/google-play';

type Props = { language: PlayLanguage } & (
  | { variant: 'Homepage' | 'YDS' | 'Vocabulary' | 'Footer' }
  | { variant: 'MobileBanner'; viewed: { current: boolean } }
  | { variant: 'TestResult'; category: ResultCategory }
  | { variant: 'Compact'; placement: 'landing_top' | 'landing_bottom' }
);

function placementFor(props: Props): PlayPlacement {
  switch (props.variant) {
    case 'Homepage': return 'homepage';
    case 'Vocabulary': return 'vocabulary';
    case 'YDS': return 'yds';
    case 'TestResult': return `${props.category}_result`;
    case 'Compact': return props.placement;
    case 'MobileBanner': return 'mobile_banner';
    case 'Footer': return 'footer';
  }
}

const copy = {
  en: {
    download: 'Download on Google Play',
    home: 'is now on Android!',
    intro: 'Practice English anytime, anywhere.',
    features: ['5,000 English words', 'Vocabulary and grammar tests', 'Global Race and Vocabulary Race', 'YDS practice exams', 'Flashcards and mistake review'],
    vocabulary: ['Study 5,000 words on your phone!', 'Build your vocabulary with quizzes, flashcards and a review of your mistakes.'],
    yds: ['Prepare for the YDS on your phone!', 'Try YDS practice exams, vocabulary quizzes and grammar tests in EnglishMeter.'],
    general: ['Improve your English every day!', 'Take tests on your phone, review mistakes and track your progress.'],
  },
  tr: {
    download: "Google Play'den İndir",
    home: 'artık cebinde!',
    intro: 'İngilizceni istediğin zaman, istediğin yerde geliştir.',
    features: ['5.000 İngilizce kelime', 'Kelime ve gramer testleri', 'Global Race ve Vocabulary Race', 'YDS deneme sınavları', 'Flashcard ve yanlış tekrarları'],
    vocabulary: ['5.000 kelimeyi telefonunda çalış!', 'Kelime testleri, flashcardlar ve yanlış tekrarlarıyla İngilizceni geliştir.'],
    yds: ['YDS hazırlığına telefonunda devam et!', 'YDS denemeleri, kelime ve gramer testleri EnglishMeter uygulamasında.'],
    general: ['İngilizceni her gün geliştir!', 'Testlerini telefonunda çöz, yanlışlarını tekrar et ve gelişimini takip et.'],
  },
};

function AppIcon({ size }: { size: number }) {
  return <Image unoptimized src="/google-play/icon.webp" width={size} height={size} alt=""
    className="shrink-0 rounded-[23%] ring-1 ring-white/15" />;
}

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-400';

export default function GooglePlayPromo(props: Props) {
  const { variant, language } = props;
  const placement = placementFor(props);
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  // The banner may temporarily unmount as an ad or another promo enters view.
  const bannerView = props.variant === 'MobileBanner' ? props.viewed : undefined;
  const tr = language === 'tr';
  const text = copy[language];

  useEffect(() => {
    const element = root.current;
    if (bannerView?.current || !element || !('IntersectionObserver' in window)) return;
    let visible = false;
    let counted = false;
    const record = () => {
      if (counted || !visible || document.hidden) return;
      counted = trackGooglePlay('google_play_promo_view', placement, language, path);
      if (counted) {
        if (bannerView) bannerView.current = true;
        observer.disconnect();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      record();
    }, { threshold: 0.5 });
    observer.observe(element);
    document.addEventListener('visibilitychange', record);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', record);
    };
  }, [placement, language, path, bannerView]);

  const store = {
    href: googlePlayUrl(placement),
    rel: 'noopener noreferrer',
    target: '_blank',
    onClick() {
      hidePlayBanner('click');
      trackGooglePlay('google_play_click', placement, language, path);
    },
  };
  const wrapper = { ref: root, lang: language, dir: 'ltr', 'data-play-promo': placement };
  const badge = <a {...store} className={`inline-flex min-h-11 w-[154px] shrink-0 items-center rounded-lg ${focus}`}>
    <Image unoptimized src={`/google-play/${language}.png`} width={478} height={142} alt={text.download} className="h-auto w-full" />
  </a>;

  if (variant === 'Compact') return <div {...wrapper} className="inline-flex align-middle">{badge}</div>;

  if (variant === 'Footer') return (
    <div {...wrapper} className="mt-2 flex flex-wrap items-center gap-x-4 text-sm font-semibold text-blue-800 dark:text-teal-300">
      <Link href="/android-app" prefetch={false} className="inline-flex min-h-11 items-center hover:underline">
        {tr ? 'EnglishMeter Android uygulaması' : 'EnglishMeter for Android'}
      </Link>
      <a {...store} className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4">
        {text.download}<ArrowUpRight size={15} aria-hidden />
      </a>
    </div>
  );

  if (variant === 'MobileBanner') return (
    <div {...wrapper} className="fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-teal-300/30 bg-[#0A1833] p-2 pl-3 text-white shadow-lg">
      <AppIcon size={36} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">EnglishMeter</p>
        <p className="text-xs text-slate-200">{tr ? 'İngilizceni geliştir' : 'Practice on Android'}</p>
      </div>
      <a {...store} aria-label={text.download} className={`inline-flex min-h-11 items-center rounded-xl bg-teal-300 px-3 text-sm font-bold text-slate-950 ${focus}`}>
        {tr ? 'İndir' : 'Get app'}
      </a>
      <button type="button" aria-label={tr ? 'Tanıtımı kapat' : 'Dismiss app banner'} className={`grid h-11 w-11 place-items-center rounded-xl ${focus}`}
        onClick={() => {
          hidePlayBanner('close');
          trackGooglePlay('google_play_banner_close', placement, language, path);
        }}>
        <X size={20} aria-hidden />
      </button>
    </div>
  );

  if (variant === 'Homepage') return (
    <div {...wrapper} className="relative isolate overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[#0A1833] bg-[radial-gradient(ellipse_at_95%_25%,#134b56,transparent_50%)] p-5 text-white shadow-md sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-8 sm:py-7 lg:px-10">
      <div className="pointer-events-none absolute -right-6 -top-36 -z-10 h-96 w-96 rounded-full border border-teal-200/10 shadow-[0_0_0_42px_#2dd4bf08,0_0_0_84px_#2dd4bf06]" aria-hidden />
      <div>
        <div className="flex items-center gap-3">
          <div className="sm:hidden"><AppIcon size={48} /></div>
          <h2 className="text-xl font-black leading-tight tracking-tight sm:text-2xl lg:text-3xl">
            EnglishMeter <span className="text-teal-300">{text.home}</span>
          </h2>
        </div>
        <p className="mt-2 text-sm text-slate-200 sm:text-base">{text.intro}</p>
        <ul className="mt-4 grid gap-x-6 gap-y-1.5 text-sm lg:grid-cols-2 lg:gap-x-10 lg:gap-y-2">
          {text.features.map((feature, i) => <li key={feature} className={`items-center gap-2 ${i > 2 ? 'hidden sm:flex' : 'flex'}`}>
            <Check size={16} strokeWidth={3} aria-hidden className="shrink-0 text-amber-300" />{feature}
          </li>)}
        </ul>
      </div>
      <div className="mt-5 flex shrink-0 flex-col items-center gap-5 sm:mt-0 sm:px-3 lg:px-12">
        <div className="relative hidden sm:block">
          <span aria-hidden className="absolute -right-5 top-2 h-2.5 w-2.5 rotate-12 rounded-sm bg-orange-400" />
          <span aria-hidden className="absolute -left-6 bottom-3 h-1.5 w-1.5 rounded-full bg-teal-300" />
          <AppIcon size={82} />
        </div>
        {badge}
      </div>
    </div>
  );

  const category = props.variant === 'TestResult' ? props.category : variant === 'YDS' ? 'yds' : 'vocabulary';
  const [title, description] = text[category === 'grammar' ? 'general' : category];
  return (
    <div {...wrapper} className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-teal-200 bg-teal-50 p-5 text-left text-slate-950 shadow-sm dark:border-teal-800 dark:bg-[#0A1833] dark:text-white sm:gap-6">
      <div className="flex grow basis-72 items-center gap-4">
        <div className="hidden sm:block"><AppIcon size={52} /></div>
        <div>
          <p className="text-xs font-bold tracking-wide text-teal-800 dark:text-teal-300">EnglishMeter · Android</p>
          <p className="mt-1 text-lg font-bold leading-snug">{title}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{description}</p>
        </div>
      </div>
      {badge}
    </div>
  );
}
