'use client';

import React, { useEffect, useState } from 'react';
import {
  Award,
  Coins,
  Compass,
  HeartPulse,
  Lock,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type {
  BattleRewardSummary,
  GameState,
  PlayerStats,
  WorldProgress,
} from '@/lib/games/english-quest/types';

interface ResultOverlayProps {
  gameState: GameState;
  player: PlayerStats;
  world: WorldProgress;
  rewardSummary: BattleRewardSummary | null;
  onContinueExplore: () => void;
  onRespawn: () => void;
  onResumePause: () => void;
  onOpenSettings: () => void;
  onReturnToMenu: () => void;
}

export default function ResultOverlay({
  gameState,
  player,
  world,
  rewardSummary,
  onContinueExplore,
  onRespawn,
  onResumePause,
  onOpenSettings,
  onReturnToMenu,
}: ResultOverlayProps) {
  const [displayXp, setDisplayXp] = useState(0);
  const [displayGold, setDisplayGold] = useState(0);

  useEffect(() => {
    if (!rewardSummary) return;
    setDisplayXp(0);
    setDisplayGold(0);
    const steps = 18;
    let frame = 0;
    const timer = setInterval(() => {
      frame += 1;
      const ratio = Math.min(1, frame / steps);
      setDisplayXp(Math.round(rewardSummary.xpGained * ratio));
      setDisplayGold(Math.round(rewardSummary.goldGained * ratio));
      if (frame >= steps) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [rewardSummary]);

  if (gameState === 'PAUSED') {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
        <div className="w-full max-w-sm rounded-3xl border border-slate-700 bg-slate-900 p-6 text-white text-center shadow-2xl">
          <h2 className="text-2xl font-black mb-1">Adventure Paused</h2>
          <p className="text-xs text-slate-400 mb-5">Your progress is automatically saved.</p>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onResumePause}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 text-sm transition"
            >
              <Play className="w-4 h-4 fill-current" />
              Resume Adventure
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold py-3 text-sm transition"
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
            <button
              type="button"
              onClick={onReturnToMenu}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold py-2.5 text-sm transition"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'VICTORY' && rewardSummary) {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/78 backdrop-blur-sm p-4">
        <div className="w-full max-w-md rounded-3xl border border-emerald-400/50 bg-gradient-to-b from-slate-900 to-emerald-950/95 p-6 text-white text-center shadow-2xl">
          <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Battle Victory
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mt-1">
            {rewardSummary.enemyName} Defeated!
          </h2>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/80 p-3.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase">XP Earned</div>
              <div className="text-2xl font-black text-emerald-300 mt-1 flex items-center justify-center gap-1">
                <Sparkles className="w-5 h-5" />+{displayXp}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-slate-950/80 p-3.5">
              <div className="text-[11px] font-bold text-slate-400 uppercase">Gold Looted</div>
              <div className="text-2xl font-black text-amber-300 mt-1 flex items-center justify-center gap-1">
                <Coins className="w-5 h-5" />+{displayGold}
              </div>
            </div>
          </div>

          {rewardSummary.leveledUp && (
            <div className="mt-4 rounded-2xl border border-yellow-400/50 bg-yellow-500/15 px-4 py-3 text-yellow-200 font-black text-sm flex items-center justify-center gap-2">
              <Award className="w-5 h-5 text-yellow-300" />
              LEVEL UP! You reached RPG Level {rewardSummary.newLevel}!
            </div>
          )}

          {rewardSummary.bossJustUnlocked && (
            <div className="mt-3 rounded-2xl border border-rose-400/50 bg-rose-500/15 px-4 py-3 text-rose-200 font-bold text-xs sm:text-sm">
              The Northern Runic Gate has shattered! Forest Orc Mini Boss is now unlocked!
            </div>
          )}

          <button
            type="button"
            onClick={onContinueExplore}
            className="mt-5 w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black py-3.5 text-sm sm:text-base shadow-lg transition active:scale-[0.98]"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'DEFEAT') {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/82 backdrop-blur-sm p-4">
        <div className="w-full max-w-md rounded-3xl border border-rose-500/40 bg-gradient-to-b from-slate-900 to-rose-950/90 p-6 text-white text-center shadow-2xl">
          <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-rose-300">
            <HeartPulse className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">You Fell in Battle</h2>
          <p className="text-sm text-rose-100/85 mt-2 leading-relaxed">
            Do not worry — none of your XP, Gold, RPG Level, or Quest progress is lost! Return to the forest entrance with full HP and try again.
          </p>

          <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-xs text-slate-300 flex justify-around">
            <span>Lv.{player.rpgLevel} Kept</span>
            <span>{player.gold} Gold Kept</span>
            <span>{world.totalKills} Victories Kept</span>
          </div>

          <button
            type="button"
            onClick={onRespawn}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 text-sm sm:text-base transition active:scale-[0.98]"
          >
            <RotateCcw className="w-4 h-4" />
            Respawn at Forest Entrance (Full HP)
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'WORLD_COMPLETE') {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4 overflow-y-auto">
        <div className="w-full max-w-lg rounded-3xl border-2 border-amber-400/60 bg-gradient-to-b from-emerald-950 via-slate-900 to-slate-950 p-6 sm:p-7 text-white text-center shadow-2xl my-auto">
          <div className="mx-auto mb-3 w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-amber-300">
            <Trophy className="w-9 h-9" />
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-black uppercase tracking-wider text-emerald-300">
            World 1 · A1 Cleared
          </div>
          <h2 className="text-3xl sm:text-4xl font-black mt-2 text-white">
            Green Forest Completed!
          </h2>
          <p className="text-sm text-emerald-100/85 mt-2">
            You defeated the Forest Orc Chieftain and conquered the A1 English trials!
          </p>

          {rewardSummary && (
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl bg-slate-950/80 border border-emerald-500/30 p-3">
                <div className="text-[10px] uppercase text-slate-400 font-bold">Boss XP</div>
                <div className="text-lg font-black text-emerald-300">+{rewardSummary.xpGained}</div>
              </div>
              <div className="rounded-2xl bg-slate-950/80 border border-amber-500/30 p-3">
                <div className="text-[10px] uppercase text-slate-400 font-bold">Boss Gold</div>
                <div className="text-lg font-black text-amber-300">+{rewardSummary.goldGained}</div>
              </div>
              <div className="rounded-2xl bg-slate-950/80 border border-sky-500/30 p-3">
                <div className="text-[10px] uppercase text-slate-400 font-bold">Hero Level</div>
                <div className="text-lg font-black text-sky-300">Lv.{player.rpgLevel}</div>
              </div>
            </div>
          )}

          {/* World 2 Coming Soon Card */}
          <div className="mt-5 rounded-2xl border border-indigo-400/35 bg-gradient-to-r from-indigo-950/80 to-slate-900/90 p-4 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-indigo-300">
                <Compass className="w-4 h-4" />
                Next World · Coming Soon
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 px-2.5 py-0.5 text-[10px] font-bold text-indigo-200">
                <Lock className="w-3 h-3" />
                Phase 2
              </span>
            </div>
            <div className="text-lg font-black text-white mt-1.5">
              World 2: Misty Village (CEFR A2)
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              New A2 quests, village merchants, gear upgrades, and the Shadow Knight boss are on the horizon. Your hero level and gold will carry forward!
            </p>
          </div>

          <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onContinueExplore}
              className="flex-1 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3 text-sm transition"
            >
              Keep Exploring Forest
            </button>
            <button
              type="button"
              onClick={onReturnToMenu}
              className="flex-1 rounded-2xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold py-3 text-sm transition"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
