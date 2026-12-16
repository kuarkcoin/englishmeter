// No query strings, account data or quiz identifiers enter the store referrer.
export const playCampaigns = {
  homepage: 'homepage',
  vocabulary: 'vocabulary_page',
  vocabulary_result: 'kelime_sonuc',
  yds: 'yds_page',
  yds_result: 'yds_sonuc',
  grammar_result: 'grammar_result',
  general_result: 'general_result',
  mobile_banner: 'mobile_banner',
  landing_top: 'android_landing',
  landing_bottom: 'android_landing',
  footer: 'footer',
  desktop_qr: 'desktop_qr',
} as const;

export type PlayPlacement = keyof typeof playCampaigns;
export type PlayLanguage = 'en' | 'tr';
export type ResultCategory = 'vocabulary' | 'yds' | 'grammar' | 'general';

export function googlePlayUrl(placement: PlayPlacement) {
  const url = new URL('https://play.google.com/store/apps/details?id=net.englishmeter.app');
  const referrer = new URLSearchParams({
    utm_source: 'englishmeter_net',
    utm_medium: 'referral',
    utm_campaign: playCampaigns[placement],
  });
  url.searchParams.set('referrer', referrer.toString());
  return url.href;
}

// Opt in only known browsing pages. Test, review, challenge and authenticated
// routes cannot acquire a second promotion from the shared layout.
const browsingPages = new Map([
  ['/', 'home'], ['/yds-3750', 'yds_3750'], ['/yds-preparation', 'yds_preparation'],
  ['/yds-5000-mini', 'yds_5000_mini'], ['/vocabulary', 'vocabulary'],
  ['/vocabulary-tests', 'vocabulary_tests'], ['/practice/vocabulary', 'vocabulary_practice'],
  ['/english-tests', 'test_catalog'], ['/grammar', 'grammar'], ['/english-level-test', 'placement'],
  ['/advanced-tests', 'advanced'], ['/ielts-grammar-tests', 'ielts_grammar'],
  ['/business-english-tests', 'business'], ['/cambridge-english-tests', 'cambridge'],
  ['/toeic-reading-tests', 'toeic'], ['/daily-english', 'daily_english'], ['/blog', 'blog'],
]);

export function browsingPage(path: string) {
  if (/^\/levels\/[abc][12]$/.test(path)) return 'level';
  if (/^\/blog\/[^/]+$/.test(path)) return 'article';
  if (/^\/vocabulary\//.test(path)) return 'dictionary';
  return browsingPages.get(path);
}

export function playEventParams(placement: PlayPlacement, language: PlayLanguage, path: string) {
  if (!Object.hasOwn(playCampaigns, placement) || (language !== 'tr' && language !== 'en')) return null;
  const page = browsingPage(path);
  const page_type = placement.endsWith('_result') ? 'test_result'
    : placement.startsWith('landing_') || placement === 'desktop_qr' ? 'android_app' : page ?? 'other';
  const category = placement === 'footer' || placement === 'mobile_banner' ? page_type : placement;
  const test_category = category.startsWith('yds') ? 'yds'
    : category.startsWith('vocabulary') || category === 'dictionary' ? 'vocabulary'
    : category.includes('grammar') ? 'grammar'
    : category === 'general_result' ? 'general' : 'none';
  return { placement, campaign: playCampaigns[placement], page_type, test_category, language };
}

export const BANNER_KEY = 'em_play_hidden_until';
export const BANNER_CHANGE = 'englishmeter:play-hidden';
const DAY = 86_400_000;
let hiddenUntil = 0;

export function isAndroidBrowser(userAgent: string) {
  return /\bAndroid\b/i.test(userAgent) && !/iPhone|iPad|iPod|; wv\)|Android TV/i.test(userAgent);
}

export function bannerSuppressed(now = Date.now()) {
  try {
    const saved = Number(window.localStorage.getItem(BANNER_KEY));
    if (Number.isFinite(saved) && saved > now) return true;
  } catch { /* Keep using the current page's preference. */ }
  return hiddenUntil > now;
}

export function hidePlayBanner(reason: 'click' | 'close', now = Date.now()) {
  hiddenUntil = now + (reason === 'click' ? 30 : 7) * DAY;
  try { window.localStorage.setItem(BANNER_KEY, String(hiddenUntil)); } catch { /* Memory fallback. */ }
  window.dispatchEvent(new Event(BANNER_CHANGE));
}
