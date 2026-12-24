import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';
import { getAllVocabulary, slugifyWord } from '@/lib/vocabulary';
import { blogPosts } from '@/data/blogPosts';
import { dailyTestCount } from '@/app/daily-english/data';
import { spanishVocabulary } from '@/app/es/vocabulary/data';
import { arabicVocabulary } from '@/app/ar/vocabulary/data';
import { getCanonicalTestSlug } from '@/app/tests/catalog';
import { LEVEL_CATALOG, LEVEL_CONTENT_UPDATED_AT } from '@/lib/level-catalog';
import { PRACTICE_CATEGORIES } from '@/lib/practice-categories';
import { PRACTICE_TESTS, getPracticeTestPath } from '@/lib/practice-catalog';
import { getVocabularyLanguageAlternates } from '@/lib/vocabulary-locales';
import { ASSESSMENT_SEO_SLUGS } from '@/lib/assessment/seo-pages';

export default function sitemap(): MetadataRoute.Sitemap {
  // Only canonical, public learning pages belong here. Session results, account
  // pages, query-string filters and alternate URLs for the same test are omitted.
  const staticPaths = [
    '/', '/about', '/android-app', '/blog', '/contact', '/privacy', '/terms', '/cookie', '/challenge',
    '/english-tests', '/english-level-test', '/tr/ingilizce-seviye-tespit-sinavi',
    ...ASSESSMENT_SEO_SLUGS.map((slug) => `/english-level-test/${slug}`),
    '/english-level-test/speaking-writing',
    '/yds-preparation',
    '/flashcards', '/flashcards/verbs', '/flashcards/phrasal-verbs',
    '/race', '/speedrun', '/speaking', '/matching', '/verbsense',
    '/advanced-tests', '/phrasal-puzzle', '/vocabulary', '/vocabulary-tests',
    '/grammar', '/test-conditionals', '/test-perfect-tenses', '/test-relatives',
    '/yds-3750', '/yds-5000-mini', '/daily-english',
    '/vocab-finish', '/vocab-finish-ar', '/vocab-es',
    '/ar/vocabulary', '/es/vocabulary',
  ];

  const levelPaths = LEVEL_CATALOG.flatMap((level) => [
    `/levels/${level.key}`,
    ...level.topics.map((topic) => `/levels/${level.key}/${topic.slug}`),
  ]);

  const vocabulary = getAllVocabulary();
  const letterPaths = 'abcdefghijklmnopqrstuvwxyz'.split('')
    .filter((letter) => vocabulary.some((item) => item.word.toLowerCase().startsWith(letter)))
    .map((letter) => `/vocabulary/letter/${letter}`);
  const wordPaths = vocabulary.map((item) => `/vocabulary/${slugifyWord(item.word)}`);
  const localizedWordPaths = [
    ...spanishVocabulary.map((item) => `/es/vocabulary/${item.slug}`),
    ...arabicVocabulary.map((item) => `/ar/vocabulary/${item.slug}`),
  ];

  const testSlugs = [
    'yds-grammar', 'yds-reading', 'yds-synonyms', 'yds-phrasal-verbs',
    'yds-conjunctions', 'ielts-grammar', 'grammar-mega-test-100',
    'vocab-b1-c1-50',
    'test-perfect-past', 'test-conditionals', 'test-relatives', 'test-articles',
    'test-tenses-mixed', 'test-passive-voice', 'test-reported-speech',
    'test-gerunds-infinitives', 'test-clauses-advanced', 'test-modals-advanced',
    'test-prepositions-advanced',
    ...LEVEL_CATALOG.map((level) => `level-${level.key}`),
    // These first 77 tests also have 3750/5000 aliases using identical seeds.
    // Keep the established 3850 URLs canonical; only 78–100 add distinct sets.
    ...Array.from({ length: 77 }, (_, i) => `yds-3850-mini-${i + 1}`),
    ...Array.from({ length: 23 }, (_, i) => `yds-5000-mini-${i + 78}`),
    ...Array.from({ length: 32 }, (_, i) => `yds-exam-test-${i + 1}`),
  ];
  const dailyPaths = Array.from({ length: dailyTestCount }, (_, i) => `/daily-english/test-${i + 1}`);

  const paths = [
    ...staticPaths, ...levelPaths, ...letterPaths, ...wordPaths, ...localizedWordPaths,
    ...PRACTICE_CATEGORIES.map((category) => category.path),
    ...PRACTICE_TESTS.map(getPracticeTestPath),
    ...testSlugs.map(getCanonicalTestSlug).filter((slug): slug is string => slug !== null)
      .map((slug) => `/tests/${slug}`), ...dailyPaths,
    ...blogPosts.map((post) => `/blog/${post.slug}`),
  ];

  // Do not invent last-modified dates: only publish a timestamp when the source
  // records a real content update. The URL list stays stable between builds.
  const updatedLevelPaths = new Set(levelPaths);
  return Array.from(new Set(paths)).map((path) => {
    const localizedWord = /^\/(es|ar)\/vocabulary\/([^/]+)$/.exec(path);
    const languages = localizedWord
      ? getVocabularyLanguageAlternates(localizedWord[1] as 'es' | 'ar', localizedWord[2])
      : undefined;
    return {
      url: `${SITE_URL}${path}`,
      ...(updatedLevelPaths.has(path) ? { lastModified: LEVEL_CONTENT_UPDATED_AT } : {}),
      ...(languages ? { alternates: { languages } } : {}),
    };
  });
}
