'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BANNER_CHANGE, bannerSuppressed, browsingPage, isAndroidBrowser } from '@/lib/google-play';
import GooglePlayPromo from './GooglePlayPromo';

const notifications = [
  '#analytics-preference-title', '[role="dialog"]', 'dialog[open]', '[aria-modal="true"]',
  '[role="alert"]', '[role="status"]', 'details[open] > nav',
  '[id*="cookie" i]', '[class*="consent" i]', '[id*="consent" i]',
  'input:focus', 'textarea:focus', 'select:focus', '[contenteditable="true"]:focus',
];
const bottomObstacles = [
  'iframe', 'ins.adsbygoogle', '[id^="google_ads"]', '.google-auto-placed', '[data-ad-slot]',
  'nav.fixed', 'nav.sticky', '.fixed:not([data-play-promo])', '.sticky', '[style*="fixed"]',
];

// Reuse the same node lists while scrolling long catalogs.
function obstacles() {
  return {
    toast: document.querySelector('[data-sonner-toast]'),
    promos: document.querySelectorAll('[data-play-promo]:not([data-play-promo="mobile_banner"])'),
    notices: document.querySelectorAll(notifications.join(',')),
    bottom: document.querySelectorAll(bottomObstacles.join(',')),
  };
}

function hasRoom(elements: ReturnType<typeof obstacles>) {
  if (document.hidden || window.innerHeight < 480 || window.innerWidth < 320 || window.innerWidth >= 768) return false;
  // Toast transitions start outside the visible viewport.
  if (elements.toast) return false;
  const inView = (element: Element, top = 0) => {
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height && rect.bottom > top && rect.top < window.innerHeight;
  };
  for (const element of elements.promos) {
    if (element.getAttribute('data-play-promo')?.endsWith('_result') || inView(element)) return false;
  }
  for (const element of elements.notices) {
    if (inView(element)) return false;
  }
  // Reserve extra clearance for ads, device insets and bottom navigation.
  for (const element of elements.bottom) {
    if (inView(element, window.innerHeight - 160)) return false;
  }
  return true;
}

export default function GooglePlayBanner() {
  const path = usePathname();
  const viewed = useRef(false);
  const [shownOn, setShownOn] = useState<string | null>(null);

  useEffect(() => {
    viewed.current = false;
    setShownOn(null);
    if (!browsingPage(path) || !isAndroidBrowser(navigator.userAgent) || bannerSuppressed()) return;
    let elements: ReturnType<typeof obstacles> | null = null;
    let ready = false;
    let frame = 0;
    function check() {
      frame = 0;
      if (!ready && window.scrollY < 400) return;
      ready = true;
      if (!elements) elements = obstacles();
      setShownOn(hasRoom(elements) ? path : null);
    }
    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(check);
    }
    function refresh() {
      elements = null;
      schedule();
    }
    function onPreference() {
      if (bannerSuppressed()) {
        setShownOn(null);
        stop();
      }
    }
    const timer = window.setTimeout(() => { ready = true; schedule(); }, 8000);
    const events = ['resize', 'focusin', 'focusout', 'pageshow'];
    events.forEach(event => window.addEventListener(event, refresh));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('storage', onPreference);
    window.addEventListener(BANNER_CHANGE, onPreference);
    document.addEventListener('visibilitychange', schedule);
    // Auto ads and consent surfaces may be inserted after the page has loaded.
    const changes = new MutationObserver(refresh);
    changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'open', 'hidden'] });
    function stop() {
      changes.disconnect();
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
      events.forEach(event => window.removeEventListener(event, refresh));
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('storage', onPreference);
      window.removeEventListener(BANNER_CHANGE, onPreference);
      document.removeEventListener('visibilitychange', schedule);
    }
    return stop;
  }, [path]);

  return shownOn === path ? <GooglePlayPromo variant="MobileBanner" viewed={viewed} language={path === '/yds-3750' ? 'tr' : 'en'} /> : null;
}
