'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, Square, RotateCcw, Headphones } from 'lucide-react';
import type { AssessmentAudioClip } from '@/lib/assessment/types';
import { ASSESSMENT_COPY, type AssessmentLocale } from '@/lib/assessment/i18n';

type ListeningAudioPlayerProps = {
  clip: AssessmentAudioClip;
  locale: AssessmentLocale;
  maxPlays?: number;
  allowTranscript?: boolean;
};

export default function ListeningAudioPlayer({
  clip,
  locale,
  maxPlays = 3,
  allowTranscript = false,
}: ListeningAudioPlayerProps) {
  const copy = ASSESSMENT_COPY[locale];
  const [isPlaying, setIsPlaying] = useState(false);
  const [playsUsed, setPlaysUsed] = useState(0);
  const [speed, setSpeed] = useState<number>(clip.rate || 0.95);
  const [supported, setSupported] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setPlaysUsed(0);
    setSpeed(clip.rate || 0.95);
    setShowTranscript(false);
    if (typeof window !== 'undefined') {
      const ok = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
      setSupported(ok);
      if (ok) window.speechSynthesis.cancel();
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clip.id, clip.rate]);

  const stopAudio = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }, []);

  const playAudio = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (maxPlays > 0 && playsUsed >= maxPlays) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clip.script);
    utterance.lang = clip.accent;
    utterance.rate = speed;
    utterance.pitch = 1;

    // Pick a matching English voice when available
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === clip.accent.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    utteranceRef.current = utterance;
    setPlaysUsed((prev) => prev + 1);
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  }, [clip.accent, clip.script, maxPlays, playsUsed, speed]);

  const remaining = maxPlays > 0 ? Math.max(0, maxPlays - playsUsed) : Infinity;

  return (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800/60 dark:bg-indigo-950/40 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-indigo-800 dark:text-indigo-200">
          <Headphones className="h-5 w-5" aria-hidden="true" />
          <div>
            <div className="text-sm font-black">{clip.title}</div>
            <div className="text-xs text-indigo-700/80 dark:text-indigo-300/80">
              {clip.context} · {clip.speaker} · {clip.accent}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {[0.85, 1.0, 1.15].map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => setSpeed(rate)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                Math.abs(speed - rate) < 0.05
                  ? 'bg-indigo-700 text-white'
                  : 'bg-white text-indigo-700 hover:bg-indigo-100 dark:bg-slate-900 dark:text-indigo-200'
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>

      {!supported ? (
        <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
          {locale === 'tr'
            ? 'Bu tarayıcıda ses sentezleme desteklenmiyor. Dinleme sorularını en iyi deneyim için Chrome, Safari veya Edge ile açın.'
            : 'Speech audio playback is unavailable in this browser. For the best listening test experience, use Chrome, Safari, or Edge.'}
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {isPlaying ? (
            <button
              type="button"
              onClick={stopAudio}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-rose-700"
            >
              <Square className="h-4 w-4" aria-hidden="true" />
              {locale === 'tr' ? 'Durdur' : 'Stop Audio'}
            </button>
          ) : (
            <button
              type="button"
              onClick={playAudio}
              disabled={remaining === 0}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {playsUsed > 0 ? <RotateCcw className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              {playsUsed > 0 ? (locale === 'tr' ? 'Tekrar Dinle' : 'Replay Audio') : copy.replayAudio}
            </button>
          )}

          {maxPlays > 0 && (
            <span className="text-xs font-semibold text-indigo-800/80 dark:text-indigo-200/80">
              {remaining} {copy.replaysLeft}
            </span>
          )}

          {isPlaying && (
            <div className="flex items-end gap-1" aria-label="Playing audio">
              {[12, 20, 14, 24, 16, 20].map((h, i) => (
                <span
                  key={i}
                  className="w-1 rounded-full bg-indigo-600 animate-pulse dark:bg-indigo-300"
                  style={{ height: `${h}px`, animationDelay: `${i * 90}ms` }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {allowTranscript ? (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="text-xs font-bold text-indigo-700 underline hover:text-indigo-900 dark:text-indigo-300"
          >
            {showTranscript
              ? locale === 'tr'
                ? 'Metin dökümünü gizle'
                : 'Hide transcript'
              : locale === 'tr'
                ? 'Metin dökümünü göster'
                : 'Show audio transcript'}
          </button>
          {showTranscript && (
            <p className="mt-2 rounded-xl border border-indigo-200 bg-white p-3 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              “{clip.script}”
            </p>
          )}
        </div>
      ) : (
        <p className="mt-3 text-xs text-indigo-800/75 dark:text-indigo-300/80">
          {copy.showTranscriptAfter}
        </p>
      )}
    </div>
  );
}
