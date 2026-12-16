import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BANNER_KEY, bannerSuppressed, browsingPage, googlePlayUrl, hidePlayBanner, isAndroidBrowser,
  playCampaigns, playEventParams, type PlayPlacement,
} from '../lib/google-play';
import { ANALYTICS_CONSENT_KEY, configureAnalytics, trackGooglePlay } from '../lib/analytics';

test('each store link has only the public package and a single encoded campaign referrer', () => {
  const expected = {
    homepage: 'homepage', vocabulary: 'vocabulary_page', vocabulary_result: 'kelime_sonuc',
    yds: 'yds_page', yds_result: 'yds_sonuc', grammar_result: 'grammar_result',
    general_result: 'general_result', mobile_banner: 'mobile_banner', landing_top: 'android_landing',
    landing_bottom: 'android_landing', footer: 'footer', desktop_qr: 'desktop_qr',
  };
  assert.deepEqual(playCampaigns, expected);
  for (const placement of Object.keys(expected) as PlayPlacement[]) {
    const url = googlePlayUrl(placement);
    assert.equal(url, 'https://play.google.com/store/apps/details?id=net.englishmeter.app&referrer=utm_source%3Denglishmeter_net%26utm_medium%3Dreferral%26utm_campaign%3D' + expected[placement]);
    const referrer = new URLSearchParams(new URL(url).searchParams.get('referrer')!);
    assert.equal(referrer.get('utm_campaign'), expected[placement]);
    assert.equal(playEventParams(placement, 'en', '/')?.campaign, expected[placement]);
  }
});

test('Android only, with a browsing allowlist shared by banner and footer', () => {
  assert.equal(isAndroidBrowser('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36'), true);
  for (const agent of ['iPhone', 'iPad', 'Mozilla/5.0 (Macintosh)', 'Windows NT', 'Android 10; wv)', 'Android TV']) {
    assert.equal(isAndroidBrowser(agent), false);
  }
  for (const path of ['/', '/grammar', '/blog/abc', '/yds-preparation', '/vocabulary', '/practice/vocabulary']) assert.ok(browsingPage(path));
  for (const path of ['/android-app', '/start', '/quiz/attempt', '/result', '/vocab-finish', '/vocab-es', '/vocab-finish-ar',
    '/tests/yds-grammar', '/challenge', '/race', '/speedrun', '/kids/colours', '/flashcards', '/matching', '/new-route']) {
    assert.equal(browsingPage(path), undefined, path);
  }
});

test('banner suppression expires at 7 and 30 days and survives blocked storage in memory', () => {
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const saved = new Map<string, string>();
  const target = Object.assign(new EventTarget(), { localStorage: { getItem: (k: string) => saved.get(k), setItem: (k: string, v: string) => saved.set(k, v) } });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: target });
  const day = 86400000;
  const now = Date.now();
  try {
    assert.equal(bannerSuppressed(now), false);
    for (const reason of ['close', 'click'] as const) {
      hidePlayBanner(reason, now);
      const expiry = now + (reason === 'close' ? 7 : 30) * day;
      assert.deepEqual([...saved], [[BANNER_KEY, String(expiry)]]);
      assert.equal(bannerSuppressed(expiry - 1), true);
      assert.equal(bannerSuppressed(expiry), false);
    }
    Object.defineProperty(target, 'localStorage', { get() { throw Error('blocked'); } });
    hidePlayBanner('click', now);
    assert.equal(bannerSuppressed(now + 29 * day), true);
    assert.equal(bannerSuppressed(now + 30 * day), false);
  } finally {
    if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('Play events share GA privacy gates and cannot send private path or arbitrary fields', () => {
  const oldWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const events: unknown[][] = [];
  let consent = 'denied';
  const target = {
    location: { hostname: 'www.englishmeter.net' },
    localStorage: { getItem: (key: string) => key === ANALYTICS_CONSENT_KEY ? consent : null },
    gtag: (...args: unknown[]) => events.push(args),
  };
  Object.defineProperty(globalThis, 'window', { configurable: true, value: target });
  const path = '/quiz/private-attempt?user=secret@example.org';
  const click = () => trackGooglePlay('google_play_click', 'grammar_result', 'en', path);
  try {
    configureAnalytics(true);
    assert.equal(click(), false);
    consent = 'granted';
    configureAnalytics(false);
    assert.equal(click(), false);
    assert.match(googlePlayUrl('grammar_result'), /grammar_result$/);
    target.location.hostname = 'example.vercel.app';
    configureAnalytics(true);
    assert.equal(click(), false);
    assert.equal(events.length, 0);
    target.location.hostname = 'www.englishmeter.net';
    configureAnalytics(true);
    assert.equal(playEventParams('constructor' as PlayPlacement, 'en', path), null);
    assert.equal(playEventParams('homepage', 'secret' as 'en', path), null);
    assert.equal(click(), true);
    assert.equal(trackGooglePlay('google_play_promo_view', 'mobile_banner', 'tr', '/yds-3750'), true);
    assert.equal(trackGooglePlay('google_play_banner_close', 'mobile_banner', 'tr', '/yds-3750'), true);
    const banner = { placement: 'mobile_banner', campaign: 'mobile_banner', page_type: 'yds_3750', test_category: 'yds', language: 'tr' };
    assert.deepEqual(events, [
      ['event', 'google_play_click', { placement: 'grammar_result', campaign: 'grammar_result', page_type: 'test_result', test_category: 'grammar', language: 'en' }],
      ['event', 'google_play_promo_view', banner], ['event', 'google_play_banner_close', banner],
    ]);
  } finally {
    configureAnalytics(false);
    if (oldWindow) Object.defineProperty(globalThis, 'window', oldWindow); else Reflect.deleteProperty(globalThis, 'window');
  }
});
