'use client';

import React, { useEffect, useState } from 'react';
import { Flame, Shield, Sparkles, Timer, Volume2, Zap } from 'lucide-react';
import {
  CHARACTER_CLASSES,
  CRIT_STREAK_THRESHOLD,
  FAST_ANSWER_THRESHOLD_MS,
  SPECIAL_STREAK_THRESHOLD,
} from '@/lib/games/english-quest/balanceConfig';
import type {
  ActiveBattleState,
  BattleAttackOutcome,
  PlayerStats,
  QuestQuestion,
} from '@/lib/games/english-quest/types';

export interface BattleFeedbackState {
  selectedIndex: number;
  correctIndex: number;
  outcome: BattleAttackOutcome;
  explanation: string;
  correctAnswerText: string;
  canTapToContinue: boolean;
  secondsRemaining: number;
}

interface BattleOverlayProps {
  player: PlayerStats;
  battle: ActiveBattleState;
  question: QuestQuestion;
  questionStartedAt: number;
  answerLocked: boolean;
  feedback: BattleFeedbackState | null;
  speechEnabled: boolean;
  onSelectAnswer: (optionIndex: number) => void;
  onContinueFromFeedback: () => void;
  onSpeak: (text: string) => void;
}

export default function BattleOverlay({
  player,
  battle,
  question,
  questionStartedAt,
  answerLocked,
  feedback,
  speechEnabled,
  onSelectAnswer,
  onContinueFromFeedback,
  onSpeak,
}: BattleOverlayProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const classDef = CHARACTER_CLASSES[player.classId];

  useEffect(() => {
    setElapsedMs(0);
    if (answerLocked) return;
    const interval = setInterval(() => {
      setElapsedMs(Date.now() - questionStartedAt);
    }, 80);
    return () => clearInterval(interval);
  }, [questionStartedAt, answerLocked, question.id]);

  // Keyboard shortcuts 1-4 for options and Enter/Space to skip wrong-answer wait after tap-enabled
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!answerLocked) {
        if (e.key === '1') onSelectAnswer(0);
        else if (e.key === '2') onSelectAnswer(1);
        else if (e.key === '3') onSelectAnswer(2);
        else if (e.key === '4') onSelectAnswer(3);
      } else if (feedback && !feedback.outcome.correct && feedback.canTapToContinue) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          onContinueFromFeedback();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [answerLocked, feedback, onSelectAnswer, onContinueFromFeedback]);

  const fastPct = Math.max(
    0,
    Math.min(100, ((FAST_ANSWER_THRESHOLD_MS - elapsedMs) / FAST_ANSWER_THRESHOLD_MS) * 100)
  );
  const isFastWindowActive = elapsedMs <= FAST_ANSWER_THRESHOLD_MS && !answerLocked;

  const hpPct = Math.max(0, Math.min(100, (player.hp / Math.max(1, player.maxHp)) * 100));
  const manaPct = Math.max(0, Math.min(100, (player.mana / Math.max(1, player.maxMana)) * 100));

  const nextStreakNum = battle.streak + 1;
  const nextIsSpecial = nextStreakNum % SPECIAL_STREAK_THRESHOLD === 0;
  const nextIsCrit = !nextIsSpecial && nextStreakNum % CRIT_STREAK_THRESHOLD === 0;

  const categoryLabel: Record<QuestQuestion['category'], string> = {
    grammar: 'A1 Grammar',
    vocabulary: 'A1 Vocabulary',
    fill_in_blanks: 'Fill in the Blanks',
    turkish_vocab: 'EN → TR Vocab',
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-between p-2 sm:p-4">
      {/* TOP COMPACT BATTLE BAR */}
      <div className="pointer-events-auto mx-auto w-full max-w-3xl flex items-center justify-between gap-2 rounded-2xl border border-emerald-500/35 bg-slate-950/85 backdrop-blur-md px-3 py-2 text-white shadow-xl">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-[112px] sm:min-w-[150px]">
            <div className="flex items-center justify-between text-[10px] font-bold">
              <span className="truncate text-emerald-300">
                {player.name} · Lv.{player.rpgLevel}
              </span>
              <span className="font-mono text-rose-200">
                {player.hp}/{player.maxHp}
              </span>
            </div>
            <div className="mt-0.5 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${hpPct}%` }}
              />
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-300"
                style={{ width: `${manaPct}%` }}
              />
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold">
            <span className="rounded-lg bg-slate-800 px-2 py-1 text-amber-300 inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              Streak: {battle.streak}
            </span>
            {nextIsSpecial ? (
              <span className="rounded-lg bg-amber-500/25 border border-amber-400/50 px-2 py-1 text-amber-200 animate-pulse inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Next: {classDef.specialName}!
              </span>
            ) : nextIsCrit ? (
              <span className="rounded-lg bg-orange-500/25 border border-orange-400/50 px-2 py-1 text-orange-200 inline-flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" />
                Next: Critical Hit!
              </span>
            ) : null}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[11px] sm:text-xs font-black text-rose-300 flex items-center justify-end gap-1">
            {battle.enemyIsBoss && (
              <span className="rounded bg-red-600 px-1.5 py-0.5 text-[9px] text-white uppercase">
                Mini Boss
              </span>
            )}
            <span>{battle.enemyName}</span>
          </div>
          <div className="text-[10px] font-mono text-slate-300">
            HP {battle.enemyHp}/{battle.enemyMaxHp} · ATK {battle.enemyAttack}
          </div>
        </div>
      </div>

      {/* LOWER BATTLE QUESTION CARD (keeps upper Phaser arena unobstructed) */}
      <div className="pointer-events-auto mx-auto w-full max-w-3xl rounded-3xl border border-emerald-500/40 bg-slate-950/94 backdrop-blur-md p-3 sm:p-5 text-white shadow-2xl">
        {/* Question Header + Speed Bonus Timer */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-emerald-300">
              {categoryLabel[question.category]}
            </span>
            <span className="sm:hidden rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              Streak {battle.streak}
            </span>
            {isFastWindowActive && (
              <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-sky-300">
                <Timer className="w-3 h-3" />
                Fast Bonus +25%
              </span>
            )}
          </div>

          {speechEnabled && (
            <button
              type="button"
              onClick={() => onSpeak(question.ttsText)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-sky-300 transition"
              title="Listen to pronunciation"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">Listen</span>
            </button>
          )}
        </div>

        {/* Speed Bonus Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden mb-3">
          <div
            className={`h-full transition-all duration-75 ${
              isFastWindowActive
                ? 'bg-gradient-to-r from-sky-400 to-emerald-400'
                : 'bg-slate-600'
            }`}
            style={{ width: `${fastPct}%` }}
          />
        </div>

        {/* Question Prompt */}
        <h3 className="text-sm sm:text-lg font-extrabold text-white leading-snug mb-3">
          {question.prompt}
        </h3>

        {/* 4 Shuffled Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {question.options.map((opt, idx) => {
            let stateClasses =
              'border-slate-700 bg-slate-900/90 hover:border-emerald-400 hover:bg-emerald-950/60 text-slate-100';

            if (feedback) {
              if (idx === feedback.correctIndex) {
                stateClasses =
                  'border-emerald-400 bg-emerald-500/25 text-emerald-100 ring-2 ring-emerald-400/50';
              } else if (idx === feedback.selectedIndex && !feedback.outcome.correct) {
                stateClasses =
                  'border-rose-500 bg-rose-500/25 text-rose-100 ring-2 ring-rose-500/40';
              } else {
                stateClasses = 'border-slate-800 bg-slate-900/50 text-slate-500 opacity-65';
              }
            }

            return (
              <button
                key={`${question.id}-${idx}`}
                type="button"
                disabled={answerLocked}
                onClick={() => onSelectAnswer(idx)}
                className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 sm:py-3 text-left text-xs sm:text-sm font-bold transition active:scale-[0.98] disabled:cursor-default ${stateClasses}`}
              >
                <span className="w-6 h-6 rounded-lg bg-slate-950/70 border border-slate-700 flex items-center justify-center text-[11px] font-mono font-black shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-snug">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            onClick={() => {
              if (!feedback.outcome.correct && feedback.canTapToContinue) {
                onContinueFromFeedback();
              }
            }}
            className={`mt-3 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-sm transition ${
              feedback.outcome.correct
                ? 'border-emerald-400/45 bg-emerald-950/80 text-emerald-100'
                : 'border-rose-400/45 bg-rose-950/80 text-rose-100 cursor-pointer hover:bg-rose-950'
            }`}
          >
            {feedback.outcome.correct ? (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="font-black text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  {feedback.outcome.attackLabel} — {feedback.outcome.damageDealt} DMG!
                </div>
                <span className="text-[11px] text-emerald-200/80">Next question incoming...</span>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-black text-rose-300 inline-flex items-center gap-1.5">
                    <Shield className="w-4 h-4" />
                    {battle.enemyName} dealt {feedback.outcome.damageTaken} DMG · Correct:{' '}
                    <span className="text-emerald-300 underline">{feedback.correctAnswerText}</span>
                  </span>
                  <span className="text-[11px] font-bold text-amber-200">
                    {feedback.canTapToContinue
                      ? `Tap to continue (${feedback.secondsRemaining}s)`
                      : `Reading... ${feedback.secondsRemaining}s`}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-200 leading-relaxed">{feedback.explanation}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
