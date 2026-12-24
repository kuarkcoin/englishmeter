'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Cloud, HardDrive, Play, PlusCircle, Settings, ShieldAlert, Sparkles } from 'lucide-react';
import { CHARACTER_CLASSES } from '@/lib/games/english-quest/balanceConfig';
import type { SaveData } from '@/lib/games/english-quest/types';
import PixelAvatarSvg from './PixelAvatarSvg';

interface StartMenuOverlayProps {
  existingSave: SaveData | null;
  isAuthenticated: boolean;
  onContinue: () => void;
  onStartNew: () => void;
  onOpenSettings: () => void;
}

export default function StartMenuOverlay({
  existingSave,
  isAuthenticated,
  onContinue,
  onStartNew,
  onOpenSettings,
}: StartMenuOverlayProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleNewAdventureClick = () => {
    if (existingSave) {
      setConfirmReset(true);
    } else {
      onStartNew();
    }
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl border border-emerald-500/35 bg-gradient-to-b from-slate-900/95 via-emerald-950/90 to-slate-950/95 p-6 sm:p-8 shadow-2xl shadow-emerald-950/80 text-white">
        <div className="flex items-center justify-between gap-2 mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            EnglishMeter
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300">
            {isAuthenticated ? (
              <>
                <Cloud className="w-3.5 h-3.5" />
                Cloud Sync Ready
              </>
            ) : (
              <>
                <HardDrive className="w-3.5 h-3.5" />
                Guest Auto-Save
              </>
            )}
          </span>
        </div>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            World 1 · Green Forest (A1)
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            English Quest
          </h1>
          <p className="text-sm text-emerald-200/85 mt-1 font-medium">
            The Language Adventure — Battle monsters by mastering English!
          </p>
        </div>

        {existingSave && (
          <div className="mb-5 rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-3.5 flex items-center gap-3.5">
            <div className="rounded-xl bg-emerald-950/90 border border-emerald-500/30 p-1.5 shrink-0">
              <PixelAvatarSvg variant={existingSave.player.classId} className="w-12 h-12" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-white truncate">{existingSave.player.name}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  {CHARACTER_CLASSES[existingSave.player.classId].name} · Lv.{existingSave.player.rpgLevel}
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300">
                  CEFR {existingSave.player.cefrLevel}
                </span>
              </div>
              <div className="text-xs text-slate-300 mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                <span>Gold: {existingSave.player.gold}</span>
                <span>Victories: {existingSave.world.totalKills}</span>
                <span>
                  {existingSave.world.worldCompleted
                    ? 'Green Forest Cleared'
                    : existingSave.world.bossUnlocked
                      ? 'Boss Gate Open'
                      : `Quest: ${Math.min(3, existingSave.world.defeatedEnemyTypes.filter((t) => t !== 'forest_orc').length)}/3`}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {existingSave && (
            <button
              type="button"
              onClick={onContinue}
              className="w-full flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-base py-3.5 px-5 shadow-lg shadow-emerald-600/30 transition active:scale-[0.98]"
            >
              <Play className="w-5 h-5 fill-current" />
              Continue Adventure
            </button>
          )}

          <button
            type="button"
            onClick={handleNewAdventureClick}
            className={`w-full flex items-center justify-center gap-2.5 rounded-2xl font-bold text-base py-3.5 px-5 transition active:scale-[0.98] ${
              existingSave
                ? 'border border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black shadow-lg shadow-emerald-600/30'
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            New Adventure
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center justify-center gap-2.5 rounded-2xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-semibold text-sm py-3 px-5 transition"
          >
            <Settings className="w-4 h-4" />
            Settings & Audio
          </button>
        </div>

        <p className="mt-5 text-center text-[11px] text-slate-400">
          Desktop: WASD / Arrow Keys + E or Space · Mobile: On-screen Joystick & Interact
        </p>

        {confirmReset && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-confirm-title"
            className="absolute inset-0 z-20 flex items-center justify-center rounded-3xl bg-slate-950/92 p-6"
          >
            <div className="w-full max-w-sm rounded-2xl border border-red-500/40 bg-slate-900 p-5 text-center shadow-2xl">
              <div className="mx-auto mb-3 w-11 h-11 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 id="reset-confirm-title" className="text-lg font-black text-white">
                Start a New Adventure?
              </h2>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                Your current saved hero ({existingSave?.player.name}, Lv.{existingSave?.player.rpgLevel}) and Green Forest progress will be replaced.
              </p>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 py-2.5 text-sm font-bold text-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onStartNew();
                  }}
                  className="flex-1 rounded-xl bg-red-600 hover:bg-red-500 py-2.5 text-sm font-black text-white transition"
                >
                  Replace Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
