import assert from 'node:assert/strict';
import { test } from 'node:test';
import { androidMetadata, application } from '../app/android-app/content';
import sitemap from '../app/sitemap';
import { SITE_URL } from '../lib/seo';

test('the Turkish Android page is canonical and appears once in the sitemap with matching social metadata', () => {
  const url = `${SITE_URL}/android-app`;
  assert.equal(sitemap().filter((entry) => entry.url === url).length, 1);
  assert.equal(androidMetadata.alternates?.canonical, url);
  assert.ok('url' in androidMetadata.openGraph && androidMetadata.openGraph.url === url);
  assert.ok('locale' in androidMetadata.openGraph && androidMetadata.openGraph.locale === 'tr_TR');
  assert.equal(androidMetadata.openGraph.title, androidMetadata.title.absolute);
  assert.equal(androidMetadata.twitter.title, androidMetadata.title.absolute);
  assert.equal(application.url, url);
});

test('Android application schema uses the public listing and excludes unverified endorsements', () => {
  assert.equal(application['@type'], 'SoftwareApplication');
  assert.equal(application.operatingSystem, 'Android');
  assert.equal(application.applicationCategory, 'EducationalApplication');
  assert.equal('review' in application || 'aggregateRating' in application, false);
  const store = new URL(application.downloadUrl);
  assert.equal(store.origin + store.pathname, 'https://play.google.com/store/apps/details');
  assert.equal(store.searchParams.get('id'), 'net.englishmeter.app');
  assert.equal(new URLSearchParams(store.searchParams.get('referrer')!).get('utm_campaign'), 'android_landing');
});
