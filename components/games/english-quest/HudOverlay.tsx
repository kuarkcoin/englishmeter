'use client';

import React from 'react';
import { Coins, MapPin, Pause, ScrollText, Settings, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CHARACTER_CLASSES, NORMAL_ENEMY_TYPES } from '@/lib/games/english-quest/balanceConfig';
import type {
  GameSettings,
  InteractHintPayload,
  MinimapSnapshot,
  PlayerStats,
  WorldProgress,
} from '@/lib/games/english-quest/types';
import PixelAvatarSvg from './PixelAvatarSvg';

export interface FloatingToastItem {
  id: string;
  xp?: number;
  gold?: number;
  label?: string;
}

interface HudOverlayProps {
  player: PlayerStats;
  world: WorldProgress;
  settings: GameSettings;
  minimap: MinimapSnapshot | null;
  interactHint: InteractHintPayload;
  noticeText: string | null;
  floatingToasts: FloatingToastItem[];
  onPause: () => void;
  onOpenSettings: () => void;
  onToggleMute: () => void;
  onInteractClick: () => void;
}

export default function HudOverlay({
  player,
  world,
  settings,
  minimap,
  interactHint,
  noticeText,
  floatingToasts,
  onPause,
  onOpenSettings,
  onToggleMute,
  onInteractClick,
}: HudOverlayProps) {
  const hpPct = Math.max(0, Math.min(100, (player.hp / Math.max(1, player.maxHp)) * 100));
  const manaPct = Math.max(0, Math.min(100, (player.mana / Math.max(1, player.maxMana)) * 100));
  const xpPct = Math.max(0, Math.min(100, (player.xp / Math.max(1, player.xpToNext)) * 100));

  const normalDefeatedCount = NORMAL_ENEMY_TYPES.filter((t) =>
    world.defeatedEnemyTypes.includes(t)
  ).length;

  const questSummary = world.worldCompleted
    ? 'Green Forest Completed!'
    : world.bossUnlocked
      ? 'Boss Unlocked: Defeat Forest Orc'
      : `Quest: Defeat Monsters (${normalDefeatedCount}/3)`;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-2">
        {/* Hero Status Panel */}
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-emerald-500/35 bg-slate-950/85 backdrop-blur-md px-3 py-2 shadow-xl max-w-[72vw] sm:max-w-md">
          <div className="rounded-xl bg-emerald-950/90 border border-emerald-500/30 p-1 shrink-0 hidden xs:block sm:block">
            <PixelAvatarSvg variant={player.classId} className="w-10 h-10 sm:w-11 sm:h-11" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-black text-xs sm:text-sm text-white truncate max-w-[110px] sm:max-w-[160px]">
                {player.name}
              </span>
              <span className="rounded-md bg-emerald-500/20 border border-emerald-400/30 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                {CHARACTER_CLASSES[player.classId].name} Lv.{player.rpgLevel}
              </span>
              <span className="rounded-md bg-sky-500/20 border border-sky-400/30 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                CEFR {player.cefrLevel}
              </span>
            </div>

            {/* HP / MP / XP Bars */}
            <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-x-2.5 gap-y-1">
              <div>
                <div className="flex justify-between text-[10px] font-mono text-rose-200 leading-none mb-0.5">
                  <span>HP</span>
                  <span>
                    {player.hp}/{player.maxHp}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-emerald-400 transition-all duration-300"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] font-mono text-violet-200 leading-none mb-0.5">
                  <span>MP</span>
                  <span>
                    {player.mana}/{player.maxMana}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-300"
                    style={{ width: `${manaPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1">
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-500"
                    style={{ width: `${xpPct}%` }}
                  />
                </div>
              </div>
              <span className="text-[10px] font-mono text-amber-200 shrink-0">
                XP {player.xp}/{player.xpToNext}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 border border-amber-400/30 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 shrink-0">
                <Coins className="w-3 h-3" />
                {player.gold}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Action Buttons + Live Mini-Map */}
        <div className="flex flex-col items-end gap-2">
          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={settings.sfxEnabled ? 'Mute sound' : 'Unmute sound'}
              className="rounded-xl border border-slate-700 bg-slate-950/85 hover:bg-slate-800 p-2 text-slate-200 shadow-lg transition"
            >
              {settings.sfxEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open settings"
              className="rounded-xl border border-slate-700 bg-slate-950/85 hover:bg-slate-800 p-2 text-slate-200 shadow-lg transition"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pause game"
              className="rounded-xl border border-slate-700 bg-slate-950/85 hover:bg-slate-800 p-2 text-slate-200 shadow-lg transition"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>

          {/* Live Mini-Map */}
          {minimap && (
            <div
              className="pointer-events-auto rounded-2xl border border-emerald-500/35 bg-slate-950/85 backdrop-blur-md p-2 shadow-xl w-32 sm:w-40"
              aria-label="Green Forest Minimap"
            >
              <div className="flex items-center justify-between text-[9px] font-bold text-emerald-300 mb-1 px-0.5">
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="w-2.5 h-2.5 shrink-0" />
                  Green Forest
                </span>
                <span className="text-slate-400">A1</span>
              </div>
              <div className="relative h-20 sm:h-24 w-full rounded-xl bg-emerald-950/90 border border-emerald-800/80 overflow-hidden">
                {/* Path hint lines */}
                <div className="absolute left-[14%] right-[18%] top-[71%] h-[5%] bg-amber-700/45 rounded-full" />
                <div className="absolute left-[48%] top-[19%] bottom-[26%] w-[7%] bg-amber-700/45 rounded-full" />
                {/* Boss sanctuary divider */}
                <div className="absolute left-0 right-0 top-[35%] border-t border-dashed border-emerald-500/30" />

                {minimap.entities.map((ent) => {
                  if (!ent.active) return null;
                  const style = {
                    left: `${Math.max(4, Math.min(96, ent.x * 100))}%`,
                    top: `${Math.max(5, Math.min(95, ent.y * 100))}%`,
                  };
                  if (ent.kind === 'player') {
                    return (
                      <span
                        key={ent.id}
                        style={style}
                        title="You"
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white ring-2 ring-emerald-400 shadow"
                      />
                    );
                  }
                  if (ent.kind === 'npc') {
                    return (
                      <span
                        key={ent.id}
                        style={style}
                        title="Elder Rowan (NPC)"
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-sky-400"
                      />
                    );
                  }
                  if (ent.kind === 'chest') {
                    return (
                      <span
                        key={ent.id}
                        style={style}
                        title="Treasure Chest"
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-sm bg-yellow-300"
                      />
                    );
                  }
                  if (ent.kind === 'boss') {
                    return (
                      <span
                        key={ent.id}
                        style={style}
                        title={ent.locked ? 'Forest Orc (Locked)' : 'Forest Orc (Mini Boss)'}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full border border-white ${
                          ent.locked ? 'bg-red-900/80 opacity-60' : 'bg-red-500 animate-pulse'
                        }`}
                      />
                    );
                  }
                  return (
                    <span
                      key={ent.id}
                      style={style}
                      title="Enemy"
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-orange-400"
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* QUEST PILL & FLOATING NOTICES */}
      <div className="flex flex-col items-center gap-2 pointer-events-none my-auto">
        {floatingToasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-bounce rounded-2xl border border-amber-400/50 bg-slate-950/90 px-4 py-2 text-xs sm:text-sm font-black text-amber-300 shadow-2xl flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            {toast.label && <span>{toast.label}</span>}
            {toast.xp ? <span className="text-emerald-300">+{toast.xp} XP</span> : null}
            {toast.gold ? <span className="text-amber-300">+{toast.gold} Gold</span> : null}
          </div>
        ))}

        {noticeText && (
          <div
            role="status"
            className="rounded-2xl border border-amber-400/40 bg-slate-950/90 px-4 py-2 text-xs sm:text-sm font-bold text-amber-200 shadow-xl text-center max-w-md"
          >
            {noticeText}
          </div>
        )}
      </div>

      {/* BOTTOM QUEST STATUS & INTERACTION PROMPT */}
      <div className="flex flex-col items-center gap-2 pb-1">
        {interactHint.visible && (
          <button
            type="button"
            onClick={onInteractClick}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-2xl border border-amber-300/60 bg-slate-950/90 hover:bg-slate-900 px-4 py-2 text-xs sm:text-sm font-black text-amber-300 shadow-xl transition active:scale-95"
          >
            <span className="rounded-md bg-amber-400 text-slate-950 px-1.5 py-0.5 text-[11px] font-black">
              E
            </span>
            {interactHint.label}
          </button>
        )}

        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-slate-950/80 backdrop-blur px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-emerald-200 shadow-lg">
          <ScrollText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>{questSummary}</span>
        </div>
      </div>
    </div>
  );
}
