'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Languages, RotateCcw, Volume2 } from 'lucide-react';
import { speak } from './speech';

type Card = { word: string; meaning: string; sentenceEn: string; sentenceTr: string };
type Props = { deck: 'verbs' | 'phrasal-verbs'; cards: Card[] };

const SET_SIZE = 20;

export default function DailyDeck({ deck, cards }: Props) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);
  const storageKey = `englishmeter:flashcards:${deck}`;
  const card = cards[index];
  const currentSet = Math.floor(index / SET_SIZE);
  const setStart = currentSet * SET_SIZE;
  const setLength = Math.min(SET_SIZE, cards.length - setStart);
  const isLast = index === cards.length - 1;

  useEffect(() => {
    setHasAudio(Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance));
    try {
      const word = localStorage.getItem(storageKey);
      setIndex(Math.max(0, cards.findIndex(item => item.word === word)));
    } catch {
      // Storage can be disabled in private browsing.
    }
    return () => window.speechSynthesis?.cancel();
  }, [cards, storageKey]);

  function goTo(next: number) {
    window.speechSynthesis?.cancel();
    setRevealed(false);
    setIndex(next);
    try {
      localStorage.setItem(storageKey, cards[next].word);
    } catch {
      // Keep the current session usable without persistent storage.
    }
  }

  return (
    <main lang="tr" className="mx-auto max-w-lg px-4 pb-10">
      <div className="mt-1 flex items-center justify-between text-sm font-semibold text-slate-600 dark:text-slate-300 sm:mt-3">
        <span className="tabular-nums">Kart <strong className="text-slate-900 dark:text-white">{index + 1}</strong> / {cards.length}</span>
        <div className="relative">
          <select
            aria-label="Kart aralığı"
            className="h-11 cursor-pointer appearance-none rounded-lg bg-transparent pl-2 pr-6 dark:[color-scheme:dark]"
            value={currentSet}
            onChange={event => goTo(Number(event.target.value) * SET_SIZE)}
          >
            {Array.from({ length: Math.ceil(cards.length / SET_SIZE) }, (_, i) => (
              <option key={i} value={i}>
                Set {i + 1} · {i * SET_SIZE + 1}–{Math.min((i + 1) * SET_SIZE, cards.length)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-1 top-3.5" size={16} aria-hidden />
        </div>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 sm:mb-5">
        <div
          className="h-full rounded-full bg-emerald-500 motion-safe:transition-[width]"
          style={{ width: `${(index - setStart + 1) * 100 / setLength}%` }}
        />
      </div>

      <div className="relative rounded-3xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5 dark:border-slate-700 dark:bg-slate-900">
        <button
          type="button"
          aria-expanded={revealed}
          onClick={() => setRevealed(!revealed)}
          className="flex min-h-[19rem] w-full flex-col items-center rounded-3xl px-4 pb-4 pt-14 text-center focus-visible:outline-emerald-600 min-[380px]:min-h-[21rem] sm:px-8"
        >
          <span aria-live="polite" aria-atomic="true" className="flex w-full flex-1 flex-col items-center justify-center">
            <span lang="en" className="text-3xl font-black tracking-tight min-[380px]:text-4xl sm:text-5xl">{card.word}</span>
            <span lang="en" className="mt-3 text-base text-slate-600 dark:text-slate-300 min-[380px]:text-lg">{card.sentenceEn}</span>
            {revealed && (
              <span className="mt-3 block w-full border-t border-emerald-200 pt-3 dark:border-emerald-800 sm:mt-5 sm:pt-4">
                <span className="block text-xl font-extrabold text-emerald-700 dark:text-emerald-400 min-[380px]:text-2xl">{card.meaning}</span>
                <span className="mt-2 block text-base">{card.sentenceTr}</span>
              </span>
            )}
          </span>
          <span className="mt-4 flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-400 sm:mt-6">
            <Languages size={18} aria-hidden />
            {revealed ? 'Türkçeyi gizle' : 'Türkçeyi göster'}
          </span>
        </button>
        {hasAudio && (
          <button
            type="button"
            aria-label="Fiili ve örnek cümleyi dinle"
            onClick={() => speak(`${card.word}. ${card.sentenceEn}`)}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
          >
            <Volume2 size={21} aria-hidden />
          </button>
        )}
      </div>

      <div className="mt-3 flex gap-3 font-bold sm:mt-5">
        <button
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-4 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
        >
          <ArrowLeft size={18} aria-hidden /> Önceki
        </button>
        <button
          onClick={() => goTo(isLast ? 0 : index + 1)}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-700 py-4 text-white hover:bg-emerald-800"
        >
          {isLast ? <>Başa dön <RotateCcw size={18} aria-hidden /></> : <>Sonraki <ArrowRight size={18} aria-hidden /></>}
        </button>
      </div>
    </main>
  );
}
