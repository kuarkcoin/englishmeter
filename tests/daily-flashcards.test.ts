import assert from 'node:assert/strict';
import { test } from 'node:test';
import verbs from '../data/daily_verbs.json';
import phrasalVerbs from '../data/daily_phrasal_verbs.json';

const cards = [...verbs, ...phrasalVerbs];

test('each daily flashcard has a unique headword for restoring progress in its deck', () => {
  assert.equal(verbs.length, 1000);
  assert.equal(phrasalVerbs.length, 600);
  assert.equal(new Set(cards.map(card => card.word.toLowerCase().trim())).size, cards.length);
  for (const { word } of verbs) assert.match(word, /^[a-z]+$/);
  for (const { word } of phrasalVerbs) assert.match(word, /^[a-z]+( [a-z]+){1,2}$/);
});

test('each card provides a distinct example and a Turkish meaning and translation without generation', () => {
  const examples = new Set<string>();
  for (const { word, meaning, sentenceEn, sentenceTr } of cards) {
    assert.ok(meaning.trim() && meaning !== word, word);
    assert.match(sentenceEn, /^[A-Z].+\s.+[.!?]$/, word);
    assert.match(sentenceTr, /^[A-ZÇĞİÖŞÜ].+\s.+[.!?]$/, word);
    assert.notEqual(sentenceEn, sentenceTr, word);
    assert.ok(!examples.has(sentenceEn), `Repeated example for ${word}`);
    examples.add(sentenceEn);
  }
});

test('phrasal verb examples include the particles in order, allowing separated objects', () => {
  for (const { word, sentenceEn } of phrasalVerbs) {
    const tokens = sentenceEn.toLowerCase().split(/[^a-z]+/);
    let position = 0;
    for (const particle of word.split(' ').slice(1)) {
      position = tokens.indexOf(particle, position + 1);
      assert.ok(position > 0, `${word} — ${sentenceEn}`);
    }
  }
});
