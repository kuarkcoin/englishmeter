import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resultPromoCategory } from '../lib/google-play-result';

test('YDS results use the exam campaign even for grammar and vocabulary questions', () => {
  for (const slug of ['yds-grammar', 'yds-5000-mini-1', 'yds-3850-mini-2', 'yds-5000-t1', 'yds-exam-test-10']) {
    assert.equal(resultPromoCategory(slug), 'yds', slug);
  }
});

test('public and saved quizzes use a fixed result category without exposing a test or attempt ID', () => {
  for (const slug of ['vocab-b1-c1-50', 'global-vocab-mini-1', 'practice-vocabulary-food', 'daily-english-1', 'topic-a1-days-months']) {
    assert.equal(resultPromoCategory(slug), 'vocabulary', slug);
  }
  for (const slug of ['test-conditionals', 'grammar-mega-test-100', 'ielts-grammar', 'practice-ielts-grammar-test-2', 'topic-a1-verb-to-be']) {
    assert.equal(resultPromoCategory(slug), 'grammar', slug);
  }
  for (const slug of [undefined, 'quick-placement', 'level-b1', 'practice-reading-test-1', 'private@example.org']) {
    assert.equal(resultPromoCategory(slug), 'general', slug);
  }
});
