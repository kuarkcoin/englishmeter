'use client';

import React, { useState } from 'react';
import { ArrowLeft, Shield, Sparkles, Sword, Zap } from 'lucide-react';
import { CHARACTER_CLASS_LIST } from '@/lib/games/english-quest/balanceConfig';
import type { CharacterClassId } from '@/lib/games/english-quest/types';
import PixelAvatarSvg from './PixelAvatarSvg';

interface CharacterSelectOverlayProps {
  onConfirm: (classId: CharacterClassId, heroName: string) => void;
  onBack: () => void;
}

export default function CharacterSelectOverlay({ onConfirm, onBack }: CharacterSelectOverlayProps) {
  const [selectedClass, setSelectedClass] = useState<CharacterClassId>('warrior');
  const [heroName, setHeroName] = useState('');

  const activeDef =
    CHARACTER_CLASS_LIST.find((c) => c.id === selectedClass) ?? CHARACTER_CLASS_LIST[0];

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-3xl border border-emerald-500/35 bg-gradient-to-b from-slate-900/95 to-slate-950/98 p-5 sm:p-7 shadow-2xl text-white my-auto">
        <div className="flex items-center justify-between gap-3 mb-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            CEFR A1 · RPG Level 1
          </span>
        </div>

        <div className="text-center mb-5">
          <h2 className="text-2xl sm:text-3xl font-black text-white">Choose Your Hero</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Each class has unique combat stats and a signature 5-streak Special Ability.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
          {CHARACTER_CLASS_LIST.map((cls) => {
            const isSelected = cls.id === selectedClass;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => setSelectedClass(cls.id)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  isSelected
                    ? 'border-emerald-400 bg-emerald-950/70 ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-900/40 -translate-y-0.5'
                    : 'border-slate-800 bg-slate-900/75 hover:border-slate-600 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="rounded-xl bg-slate-950/80 border border-slate-700/80 p-1.5 shrink-0">
                    <PixelAvatarSvg variant={cls.id} className="w-12 h-12" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-base text-white">{cls.name}</div>
                    <div className="text-[11px] font-semibold text-emerald-300">{cls.title}</div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-300 leading-snug mb-3 min-h-[2.4rem]">
                  {cls.description}
                </p>

                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                  <div className="rounded-lg bg-slate-950/70 px-2 py-1 flex justify-between">
                    <span className="text-rose-300">HP</span>
                    <span className="font-bold text-white">{cls.maxHp}</span>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 px-2 py-1 flex justify-between">
                    <span className="text-amber-300">ATK</span>
                    <span className="font-bold text-white">{cls.attack}</span>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 px-2 py-1 flex justify-between">
                    <span className="text-sky-300">DEF</span>
                    <span className="font-bold text-white">{cls.defense}</span>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 px-2 py-1 flex justify-between">
                    <span className="text-violet-300">MP</span>
                    <span className="font-bold text-white">{cls.maxMana}</span>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-300">
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <Zap className="w-3 h-3" /> Crit {Math.round(cls.critChance * 100)}%
                  </span>
                </div>

                <div className="mt-2.5 rounded-xl bg-slate-950/80 border border-slate-800 px-2.5 py-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Special (5-Streak)
                  </div>
                  <div className="text-xs font-bold text-white">{cls.specialName}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex-1">
            <label htmlFor="hero-name-input" className="block text-xs font-bold text-slate-300 mb-1.5">
              Hero Name (Optional)
            </label>
            <input
              id="hero-name-input"
              type="text"
              maxLength={20}
              value={heroName}
              onChange={(e) => setHeroName(e.target.value)}
              placeholder={activeDef.name}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs text-slate-300 px-2 pb-2">
            <span className="inline-flex items-center gap-1">
              <Sword className="w-3.5 h-3.5 text-amber-400" /> {activeDef.specialName}
            </span>
            <span className="inline-flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-sky-400" /> DEF {activeDef.defense}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onConfirm(selectedClass, heroName.trim() || activeDef.name)}
            className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm sm:text-base px-6 py-3 shadow-lg shadow-emerald-600/30 transition active:scale-[0.98]"
          >
            Enter Green Forest
          </button>
        </div>
      </div>
    </div>
  );
}
