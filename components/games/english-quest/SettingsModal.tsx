'use client';

import React from 'react';
import { Gamepad2, Globe2, Music, Volume2, VolumeX, X } from 'lucide-react';
import type { GameSettings } from '@/lib/games/english-quest/types';

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}

export default function SettingsModal({ settings, onChange, onClose }: SettingsModalProps) {
  const toggle = (key: 'sfxEnabled' | 'musicEnabled' | 'speechEnabled' | 'turkishVocabEnabled') => {
    onChange({ ...settings, [key]: !settings[key] });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="eq-settings-title"
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 id="eq-settings-title" className="text-xl font-black">
            Game Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => toggle('sfxEnabled')}
            className="w-full flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-left hover:border-slate-700 transition"
          >
            <div className="flex items-center gap-3">
              {settings.sfxEnabled ? (
                <Volume2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-500" />
              )}
              <div>
                <div className="text-sm font-bold">Sound Effects</div>
                <div className="text-[11px] text-slate-400">Attacks, crits, chests & level-up chimes</div>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                settings.sfxEnabled
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.sfxEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggle('musicEnabled')}
            className="w-full flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-left hover:border-slate-700 transition"
          >
            <div className="flex items-center gap-3">
              <Music className={`w-5 h-5 ${settings.musicEnabled ? 'text-emerald-400' : 'text-slate-500'}`} />
              <div>
                <div className="text-sm font-bold">Forest Music</div>
                <div className="text-[11px] text-slate-400">Gentle synthesized RPG background melody</div>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                settings.musicEnabled
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.musicEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggle('speechEnabled')}
            className="w-full flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-left hover:border-slate-700 transition"
          >
            <div className="flex items-center gap-3">
              <Volume2 className={`w-5 h-5 ${settings.speechEnabled ? 'text-sky-400' : 'text-slate-500'}`} />
              <div>
                <div className="text-sm font-bold">Word Pronunciation</div>
                <div className="text-[11px] text-slate-400">Web Speech API audio button in battle</div>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                settings.speechEnabled
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.speechEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggle('turkishVocabEnabled')}
            className="w-full flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-left hover:border-slate-700 transition"
          >
            <div className="flex items-center gap-3">
              <Globe2
                className={`w-5 h-5 ${
                  settings.turkishVocabEnabled ? 'text-amber-400' : 'text-slate-500'
                }`}
              />
              <div>
                <div className="text-sm font-bold">Turkish Vocabulary Support</div>
                <div className="text-[11px] text-slate-400">
                  Off by default (English-only). Turn on to mix EN-TR word questions.
                </div>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                settings.turkishVocabEnabled
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {settings.turkishVocabEnabled ? 'EN + TR' : 'EN ONLY'}
            </span>
          </button>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-bold mb-2">
              <Gamepad2 className="w-4 h-4 text-emerald-400" />
              On-Screen Touch Controls
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['auto', 'always', 'hidden'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChange({ ...settings, showTouchControls: mode })}
                  className={`rounded-xl py-1.5 text-xs font-bold capitalize transition ${
                    settings.showTouchControls === mode
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 text-sm transition"
        >
          Done
        </button>
      </div>
    </div>
  );
}
