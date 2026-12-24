'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { questAudio } from '@/lib/games/english-quest/audioEngine';
import {
  CHARACTER_CLASSES,
  CORRECT_ANSWER_AUTO_NEXT_MS,
  DEFAULT_SETTINGS,
  MAP_CONFIG,
  WRONG_ANSWER_MIN_WAIT_MS,
  createInitialWorldProgress,
} from '@/lib/games/english-quest/balanceConfig';
import {
  applyXpAndGold,
  claimBattleVictoryRewards,
  createBattleState,
  resolveBattleTurn,
  respawnPlayerAfterDefeat,
} from '@/lib/games/english-quest/combatEngine';
import { createGameEventBus } from '@/lib/games/english-quest/eventBus';
import { drawBattleQuestion } from '@/lib/games/english-quest/questionAdapter';
import {
  clearCloudAndLocalSave,
  createNewSave,
  loadSaveWithCloudSync,
  loadSettings,
  persistSettings,
  saveProgressWithCloudSync,
} from '@/lib/games/english-quest/saveService';
import { GameStateMachine } from '@/lib/games/english-quest/stateMachine';
import type {
  ActiveBattleState,
  BattleRewardSummary,
  CharacterClassId,
  DialoguePayload,
  GameSettings,
  GameState,
  InteractHintPayload,
  MinimapSnapshot,
  QuestQuestion,
  SaveData,
} from '@/lib/games/english-quest/types';
import BattleOverlay, { type BattleFeedbackState } from './BattleOverlay';
import CharacterSelectOverlay from './CharacterSelectOverlay';
import DialogueOverlay from './DialogueOverlay';
import HudOverlay, { type FloatingToastItem } from './HudOverlay';
import MobileControls from './MobileControls';
import ResultOverlay from './ResultOverlay';
import SettingsModal from './SettingsModal';
import StartMenuOverlay from './StartMenuOverlay';

const PhaserGameCanvas = dynamic(() => import('./PhaserGameCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0c241c] text-emerald-200 gap-3">
      <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin" />
      <p className="text-sm font-bold tracking-wide">Loading Green Forest...</p>
    </div>
  ),
});

export default function EnglishQuestClient() {
  const eventBus = useMemo(() => createGameEventBus(), []);
  const stateMachineRef = useRef<GameStateMachine>(new GameStateMachine('MENU'));

  const [hydrated, setHydrated] = useState(false);
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [save, setSave] = useState<SaveData | null>(null);
  const saveRef = useRef<SaveData | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const settingsRef = useRef<GameSettings>(DEFAULT_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isTouchViewport, setIsTouchViewport] = useState(false);

  const [minimap, setMinimap] = useState<MinimapSnapshot | null>(null);
  const [interactHint, setInteractHint] = useState<InteractHintPayload>({
    visible: false,
    label: '',
  });
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [floatingToasts, setFloatingToasts] = useState<FloatingToastItem[]>([]);

  const [activeDialogue, setActiveDialogue] = useState<DialoguePayload | null>(null);
  const [activeBattle, setActiveBattle] = useState<ActiveBattleState | null>(null);
  const activeBattleRef = useRef<ActiveBattleState | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<QuestQuestion | null>(null);
  const currentQuestionRef = useRef<QuestQuestion | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(Date.now());
  const [answerLocked, setAnswerLocked] = useState(false);
  const answerLockedRef = useRef(false);
  const [battleFeedback, setBattleFeedback] = useState<BattleFeedbackState | null>(null);
  const [rewardSummary, setRewardSummary] = useState<BattleRewardSummary | null>(null);

  const usedInBattleIdsRef = useRef<Set<string>>(new Set());
  const battleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongCountdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sceneReadyRef = useRef(false);

  const updateSave = useCallback((next: SaveData | null, persist = true) => {
    saveRef.current = next;
    setSave(next);
    if (next && persist) {
      void saveProgressWithCloudSync(next);
    }
  }, []);

  const showFloatingToast = useCallback((item: Omit<FloatingToastItem, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setFloatingToasts((prev) => [...prev, { ...item, id }]);
    setTimeout(() => {
      setFloatingToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const showNotice = useCallback((text: string) => {
    setNoticeText(text);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setNoticeText(null), 3200);
  }, []);

  const clearBattleTimers = useCallback(() => {
    if (battleTimerRef.current) {
      clearTimeout(battleTimerRef.current);
      battleTimerRef.current = null;
    }
    if (wrongCountdownRef.current) {
      clearInterval(wrongCountdownRef.current);
      wrongCountdownRef.current = null;
    }
  }, []);

  const transitionTo = useCallback(
    (next: GameState): boolean => {
      const sm = stateMachineRef.current;
      const ok = sm.transition(next);
      if (!ok) return false;
      setGameState(sm.state);
      eventBus.emit('world:set_movement_locked', { locked: !sm.canMoveOnMap });
      return true;
    },
    [eventBus]
  );

  // Sync Phaser with current save whenever world starts or changes
  const syncWorldToPhaser = useCallback(
    (current: SaveData) => {
      eventBus.emit('world:sync', {
        world: current.world,
        classId: current.player.classId,
      });
    },
    [eventBus]
  );

  // Initial load: settings + local/cloud save + touch detection
  useEffect(() => {
    let mounted = true;
    const loadedSettings = loadSettings();
    settingsRef.current = loadedSettings;
    setSettings(loadedSettings);
    questAudio.applySettings(loadedSettings);

    const detectTouch = () => {
      const coarse =
        typeof window !== 'undefined' &&
        (window.matchMedia('(pointer: coarse)').matches ||
          'ontouchstart' in window ||
          window.innerWidth < 1024);
      setIsTouchViewport(coarse);
    };
    detectTouch();
    window.addEventListener('resize', detectTouch);

    void loadSaveWithCloudSync().then((res) => {
      if (!mounted) return;
      setIsAuthenticated(res.isAuthenticated);
      if (res.save) {
        saveRef.current = res.save;
        setSave(res.save);
        if (sceneReadyRef.current) {
          syncWorldToPhaser(res.save);
        }
      }
      setHydrated(true);
    });

    return () => {
      mounted = false;
      window.removeEventListener('resize', detectTouch);
    };
  }, [syncWorldToPhaser]);

  // Draw next unique battle question
  const loadNextQuestion = useCallback((currentSave: SaveData) => {
    const q = drawBattleQuestion({
      turkishVocabEnabled: settingsRef.current.turkishVocabEnabled,
      usedInBattleIds: usedInBattleIdsRef.current,
      recentlyAskedIds: new Set(currentSave.answeredQuestionIds.slice(-180)),
      missedQuestionIds: currentSave.missedQuestionIds,
    });
    usedInBattleIdsRef.current.add(q.id);
    currentQuestionRef.current = q;
    setCurrentQuestion(q);
    setQuestionStartedAt(Date.now());
    answerLockedRef.current = false;
    setAnswerLocked(false);
    setBattleFeedback(null);
  }, []);

  // Subscribe to Phaser -> React events
  useEffect(() => {
    const unsubs = [
      eventBus.on('scene:ready', ({ scene }) => {
        if (scene === 'GreenForestScene') {
          sceneReadyRef.current = true;
          if (saveRef.current) {
            syncWorldToPhaser(saveRef.current);
          }
          eventBus.emit('world:set_movement_locked', {
            locked: !stateMachineRef.current.canMoveOnMap,
          });
        }
      }),

      eventBus.on('minimap:update', (snapshot) => {
        setMinimap(snapshot);
      }),

      eventBus.on('interact:hint', (hint) => {
        setInteractHint(hint);
      }),

      eventBus.on('boss:locked_notice', ({ missingNames }) => {
        questAudio.playWrong();
        showNotice(
          `Northern Gate Sealed! Defeat ${missingNames.join(', ')} first to unlock the Forest Orc.`
        );
      }),

      eventBus.on('player:moved', ({ x, y }) => {
        const cur = saveRef.current;
        if (!cur || stateMachineRef.current.state !== 'EXPLORATION') return;
        const updated: SaveData = {
          ...cur,
          world: { ...cur.world, playerPos: { x, y } },
        };
        updateSave(updated, true);
      }),

      eventBus.on('dialogue:open', (payload) => {
        if (!transitionTo('DIALOGUE')) return;
        questAudio.playButton();
        setActiveDialogue(payload);
        const cur = saveRef.current;
        if (cur && !cur.world.npcTalked) {
          const updated: SaveData = {
            ...cur,
            world: { ...cur.world, npcTalked: true },
          };
          updateSave(updated, true);
          syncWorldToPhaser(updated);
        }
      }),

      eventBus.on('chest:opened', ({ gold, xp }) => {
        const cur = saveRef.current;
        if (!cur || cur.world.chestOpened) return;
        questAudio.playChest();
        const { nextPlayer, leveledUp } = applyXpAndGold(cur.player, xp, gold);
        if (leveledUp) {
          setTimeout(() => questAudio.playLevelUp(), 350);
        }
        const updated: SaveData = {
          ...cur,
          player: nextPlayer,
          world: { ...cur.world, chestOpened: true },
        };
        updateSave(updated, true);
        syncWorldToPhaser(updated);
        showFloatingToast({
          label: leveledUp ? `Treasure! Lv.${nextPlayer.rpgLevel}!` : 'Treasure Chest!',
          xp,
          gold,
        });
      }),

      eventBus.on('encounter:triggered', ({ enemyInstanceId, enemyId }) => {
        const cur = saveRef.current;
        if (!cur) return;
        // Guard: prevent simultaneous battles or triggers outside exploration
        if (!stateMachineRef.current.tryStartBattle(enemyInstanceId)) return;

        questAudio.playButton();
        clearBattleTimers();
        usedInBattleIdsRef.current = new Set();

        const battle = createBattleState(enemyId, enemyInstanceId);
        activeBattleRef.current = battle;
        setActiveBattle(battle);
        setGameState('BATTLE');
        setRewardSummary(null);

        eventBus.emit('world:set_movement_locked', { locked: true });
        eventBus.emit('battle:enter', {
          classId: cur.player.classId,
          enemyId,
          enemyHp: battle.enemyHp,
          enemyMaxHp: battle.enemyMaxHp,
        });

        loadNextQuestion(cur);
      }),
    ];

    return () => {
      for (const unsub of unsubs) unsub();
      clearBattleTimers();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
      eventBus.clear();
      questAudio.dispose();
    };
  }, [
    eventBus,
    clearBattleTimers,
    loadNextQuestion,
    showFloatingToast,
    showNotice,
    syncWorldToPhaser,
    transitionTo,
    updateSave,
  ]);

  // Escape key pauses exploration cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && !settingsOpen) {
        if (stateMachineRef.current.state === 'EXPLORATION') {
          if (stateMachineRef.current.pause()) {
            setGameState('PAUSED');
            eventBus.emit('world:set_movement_locked', { locked: true });
          }
        } else if (stateMachineRef.current.state === 'PAUSED') {
          if (stateMachineRef.current.resume()) {
            const nextState = stateMachineRef.current.state;
            setGameState(nextState);
            eventBus.emit('world:set_movement_locked', {
              locked: !stateMachineRef.current.canMoveOnMap,
            });
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [eventBus, settingsOpen]);

  // Advance after feedback (next question, victory, or defeat)
  const advanceAfterFeedback = useCallback(
    (battleResult: 'ongoing' | 'victory' | 'defeat') => {
      clearBattleTimers();
      const curSave = saveRef.current;
      const curBattle = activeBattleRef.current;
      if (!curSave || !curBattle) return;

      if (battleResult === 'victory') {
        const reward = claimBattleVictoryRewards({
          player: curSave.player,
          world: curSave.world,
          battle: curBattle,
          completedBattleIds: curSave.completedBattleIds,
        });

        activeBattleRef.current = reward.nextBattle;
        setActiveBattle(reward.nextBattle);

        const nextSave: SaveData = {
          ...curSave,
          player: reward.nextPlayer,
          world: reward.nextWorld,
          completedBattleIds: reward.nextCompletedBattleIds,
        };
        updateSave(nextSave, true);

        eventBus.emit('battle:exit', { outcome: 'victory' });
        eventBus.emit('world:enemy_defeated', {
          enemyInstanceId: curBattle.enemyInstanceId,
          enemyId: curBattle.enemyId,
          bossUnlocked: reward.nextWorld.bossUnlocked,
        });
        syncWorldToPhaser(nextSave);

        if (reward.summary) {
          setRewardSummary(reward.summary);
          if (reward.summary.leveledUp) {
            questAudio.playLevelUp();
          } else {
            questAudio.playVictory();
          }
          if (reward.summary.bossJustUnlocked) {
            setTimeout(() => questAudio.playUnlock(), 450);
          }

          if (reward.summary.enemyIsBoss) {
            stateMachineRef.current.transition('VICTORY');
            stateMachineRef.current.transition('WORLD_COMPLETE');
            setGameState('WORLD_COMPLETE');
          } else {
            transitionTo('VICTORY');
          }
        } else {
          transitionTo('EXPLORATION');
        }
        return;
      }

      if (battleResult === 'defeat') {
        questAudio.playDefeat();
        eventBus.emit('battle:exit', { outcome: 'defeat' });
        transitionTo('DEFEAT');
        return;
      }

      // Ongoing battle -> load next unique question
      loadNextQuestion(curSave);
    },
    [clearBattleTimers, eventBus, loadNextQuestion, syncWorldToPhaser, transitionTo, updateSave]
  );

  // Answer handler with strict double-click lock
  const handleSelectAnswer = useCallback(
    (optionIndex: number) => {
      if (answerLockedRef.current) return;
      const curSave = saveRef.current;
      const curBattle = activeBattleRef.current;
      const curQuestion = currentQuestionRef.current;
      if (!curSave || !curBattle || !curQuestion) return;

      answerLockedRef.current = true;
      setAnswerLocked(true);

      const responseTimeMs = Math.max(100, Date.now() - questionStartedAt);
      const isCorrect = optionIndex === curQuestion.correctIndex;

      const { outcome, nextPlayer, nextBattle } = resolveBattleTurn({
        player: curSave.player,
        battle: curBattle,
        isCorrect,
        responseTimeMs,
      });

      // Track missed vs mastered question IDs
      const nextMissed = isCorrect
        ? curSave.missedQuestionIds.filter((id) => id !== curQuestion.id)
        : Array.from(new Set([...curSave.missedQuestionIds, curQuestion.id])).slice(-200);
      const nextAnswered = Array.from(
        new Set([...curSave.answeredQuestionIds, curQuestion.id])
      ).slice(-500);

      // Update live battle HP/Mana & question history (note: battle rewards are NOT persisted until enemy HP === 0)
      const updatedSave: SaveData = {
        ...curSave,
        player: nextPlayer,
        missedQuestionIds: nextMissed,
        answeredQuestionIds: nextAnswered,
      };
      // Persist question history only (keep pre-battle HP safe on reload by not writing 0 HP mid-battle)
      saveRef.current = updatedSave;
      setSave(updatedSave);
      activeBattleRef.current = nextBattle;
      setActiveBattle(nextBattle);

      if (isCorrect) {
        if (outcome.isSpecial) {
          questAudio.playSpecial();
        } else if (outcome.isCrit) {
          questAudio.playCrit();
        } else {
          questAudio.playCorrect();
          questAudio.playAttack();
        }

        eventBus.emit('battle:play_action', {
          actor: 'player',
          attackType: outcome.attackType,
          damage: outcome.damageDealt,
          label: outcome.attackLabel,
          enemyHp: outcome.enemyHp,
          enemyMaxHp: nextBattle.enemyMaxHp,
          playerClassId: nextPlayer.classId,
        });

        setBattleFeedback({
          selectedIndex: optionIndex,
          correctIndex: curQuestion.correctIndex,
          outcome,
          explanation: curQuestion.explanation,
          correctAnswerText: curQuestion.options[curQuestion.correctIndex],
          canTapToContinue: false,
          secondsRemaining: 1,
        });

        clearBattleTimers();
        battleTimerRef.current = setTimeout(() => {
          advanceAfterFeedback(outcome.battleResult);
        }, CORRECT_ANSWER_AUTO_NEXT_MS);
      } else {
        questAudio.playWrong();
        eventBus.emit('battle:play_action', {
          actor: 'enemy',
          attackType: 'enemy',
          damage: outcome.damageTaken,
          label: outcome.attackLabel,
          enemyHp: nextBattle.enemyHp,
          enemyMaxHp: nextBattle.enemyMaxHp,
          playerClassId: nextPlayer.classId,
        });

        const totalWaitMs = Math.max(WRONG_ANSWER_MIN_WAIT_MS, 4000);
        const startWait = Date.now();

        setBattleFeedback({
          selectedIndex: optionIndex,
          correctIndex: curQuestion.correctIndex,
          outcome,
          explanation: curQuestion.explanation,
          correctAnswerText: curQuestion.options[curQuestion.correctIndex],
          canTapToContinue: false,
          secondsRemaining: Math.ceil(totalWaitMs / 1000),
        });

        clearBattleTimers();
        // Allow tapping to continue after 600ms (prevents accidental double-click skip)
        // and guarantee at least 3+ seconds of readable display before auto-advancing.
        wrongCountdownRef.current = setInterval(() => {
          const elapsed = Date.now() - startWait;
          const remainingSec = Math.max(0, Math.ceil((totalWaitMs - elapsed) / 1000));
          setBattleFeedback((prev) =>
            prev
              ? {
                  ...prev,
                  canTapToContinue: elapsed >= 600,
                  secondsRemaining: remainingSec,
                }
              : null
          );
          if (elapsed >= totalWaitMs) {
            advanceAfterFeedback(outcome.battleResult);
          }
        }, 200);
      }
    },
    [advanceAfterFeedback, clearBattleTimers, eventBus, questionStartedAt]
  );

  const handleContinueFromFeedback = useCallback(() => {
    if (!battleFeedback || battleFeedback.outcome.correct) return;
    advanceAfterFeedback(battleFeedback.outcome.battleResult);
  }, [advanceAfterFeedback, battleFeedback]);

  // Menu & navigation handlers
  const handleContinueAdventure = useCallback(() => {
    const cur = saveRef.current;
    if (!cur) return;
    questAudio.playButton();
    syncWorldToPhaser(cur);
    transitionTo('EXPLORATION');
  }, [syncWorldToPhaser, transitionTo]);

  const handleOpenNewCharacterSelect = useCallback(() => {
    questAudio.playButton();
    transitionTo('CHARACTER_SELECT');
  }, [transitionTo]);

  const handleConfirmCharacter = useCallback(
    (classId: CharacterClassId, heroName: string) => {
      questAudio.playLevelUp();
      void clearCloudAndLocalSave().then(() => {
        const fresh = createNewSave(classId, heroName);
        updateSave(fresh, true);
        syncWorldToPhaser(fresh);
        eventBus.emit('world:respawn_player', {
          x: fresh.world.playerPos.x,
          y: fresh.world.playerPos.y,
        });
        transitionTo('EXPLORATION');
        showNotice(
          `Welcome, ${fresh.player.name} the ${CHARACTER_CLASSES[classId].name}! Talk to Elder Rowan nearby.`
        );
      });
    },
    [eventBus, showNotice, syncWorldToPhaser, transitionTo, updateSave]
  );

  const handleCloseDialogue = useCallback(() => {
    questAudio.playButton();
    setActiveDialogue(null);
    transitionTo('EXPLORATION');
  }, [transitionTo]);

  const handleContinueFromResult = useCallback(() => {
    questAudio.playButton();
    setRewardSummary(null);
    setActiveBattle(null);
    activeBattleRef.current = null;
    transitionTo('EXPLORATION');
  }, [transitionTo]);

  const handleRespawnAfterDefeat = useCallback(() => {
    const cur = saveRef.current;
    if (!cur) return;
    questAudio.playUnlock();
    const spawnX = MAP_CONFIG.spawnTile.x * MAP_CONFIG.tileSize + 16;
    const spawnY = MAP_CONFIG.spawnTile.y * MAP_CONFIG.tileSize + 16;
    const restored: SaveData = {
      ...cur,
      player: respawnPlayerAfterDefeat(cur.player),
      world: { ...cur.world, playerPos: { x: spawnX, y: spawnY } },
    };
    updateSave(restored, true);
    setActiveBattle(null);
    activeBattleRef.current = null;
    eventBus.emit('world:respawn_player', { x: spawnX, y: spawnY });
    transitionTo('EXPLORATION');
    showNotice('Restored to full HP at Green Forest Entrance. Your progress is safe!');
  }, [eventBus, showNotice, transitionTo, updateSave]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    settingsRef.current = next;
    setSettings(next);
    persistSettings(next);
    questAudio.applySettings(next);
  }, []);

  const handleToggleMute = useCallback(() => {
    const next: GameSettings = {
      ...settingsRef.current,
      sfxEnabled: !settingsRef.current.sfxEnabled,
      musicEnabled: settingsRef.current.sfxEnabled ? false : settingsRef.current.musicEnabled,
    };
    handleUpdateSettings(next);
  }, [handleUpdateSettings]);

  const handlePause = useCallback(() => {
    questAudio.playButton();
    if (stateMachineRef.current.pause()) {
      setGameState('PAUSED');
      eventBus.emit('world:set_movement_locked', { locked: true });
    }
  }, [eventBus]);

  const handleResumePause = useCallback(() => {
    questAudio.playButton();
    if (stateMachineRef.current.resume()) {
      setGameState(stateMachineRef.current.state);
      eventBus.emit('world:set_movement_locked', {
        locked: !stateMachineRef.current.canMoveOnMap,
      });
    }
  }, [eventBus]);

  const handleReturnToMenu = useCallback(() => {
    questAudio.playButton();
    clearBattleTimers();
    eventBus.emit('battle:exit', { outcome: 'retreat' });
    setActiveDialogue(null);
    setActiveBattle(null);
    activeBattleRef.current = null;
    setRewardSummary(null);
    stateMachineRef.current.forceReset('MENU');
    setGameState('MENU');
    eventBus.emit('world:set_movement_locked', { locked: true });
  }, [clearBattleTimers, eventBus]);

  const handleJoystickMove = useCallback(
    (vx: number, vy: number) => {
      eventBus.emit('input:joystick', { vx, vy });
    },
    [eventBus]
  );

  const handleTouchInteract = useCallback(() => {
    eventBus.emit('input:interact', {});
  }, [eventBus]);

  const showMobileControls =
    gameState === 'EXPLORATION' &&
    !settingsOpen &&
    (settings.showTouchControls === 'always' ||
      (settings.showTouchControls === 'auto' && isTouchViewport));

  const initialWorld = useMemo(
    () => save?.world ?? createInitialWorldProgress(),
    // Only computed once for initial canvas mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hydrated]
  );

  return (
    <div className="relative w-full h-[100dvh] min-h-[420px] overflow-hidden bg-[#0c241c] select-none">
      {/* Phaser 3 2D RPG Canvas (Client-only) */}
      {hydrated && (
        <PhaserGameCanvas
          eventBus={eventBus}
          initialClassId={save?.player.classId ?? 'warrior'}
          initialWorld={initialWorld}
          initialMovementLocked={true}
        />
      )}

      {/* START MENU */}
      {hydrated && gameState === 'MENU' && (
        <StartMenuOverlay
          existingSave={save}
          isAuthenticated={isAuthenticated}
          onContinue={handleContinueAdventure}
          onStartNew={handleOpenNewCharacterSelect}
          onOpenSettings={() => {
            questAudio.playButton();
            setSettingsOpen(true);
          }}
        />
      )}

      {/* CHARACTER SELECTION */}
      {gameState === 'CHARACTER_SELECT' && (
        <CharacterSelectOverlay
          onConfirm={handleConfirmCharacter}
          onBack={() => {
            questAudio.playButton();
            transitionTo('MENU');
          }}
        />
      )}

      {/* EXPLORATION HUD */}
      {save && gameState === 'EXPLORATION' && (
        <HudOverlay
          player={save.player}
          world={save.world}
          settings={settings}
          minimap={minimap}
          interactHint={interactHint}
          noticeText={noticeText}
          floatingToasts={floatingToasts}
          onPause={handlePause}
          onOpenSettings={() => {
            questAudio.playButton();
            setSettingsOpen(true);
          }}
          onToggleMute={handleToggleMute}
          onInteractClick={handleTouchInteract}
        />
      )}

      {/* ON-SCREEN MOBILE JOYSTICK & INTERACT */}
      <MobileControls
        visible={showMobileControls}
        interactHighlighted={interactHint.visible}
        onMove={handleJoystickMove}
        onInteract={handleTouchInteract}
      />

      {/* NPC DIALOGUE */}
      {gameState === 'DIALOGUE' && activeDialogue && (
        <DialogueOverlay dialogue={activeDialogue} onClose={handleCloseDialogue} />
      )}

      {/* BATTLE OVERLAY */}
      {save && gameState === 'BATTLE' && activeBattle && currentQuestion && (
        <BattleOverlay
          player={save.player}
          battle={activeBattle}
          question={currentQuestion}
          questionStartedAt={questionStartedAt}
          answerLocked={answerLocked}
          feedback={battleFeedback}
          speechEnabled={settings.speechEnabled}
          onSelectAnswer={handleSelectAnswer}
          onContinueFromFeedback={handleContinueFromFeedback}
          onSpeak={(text) => questAudio.speakEnglish(text)}
        />
      )}

      {/* VICTORY / DEFEAT / WORLD COMPLETE / PAUSE */}
      {save &&
        (gameState === 'VICTORY' ||
          gameState === 'DEFEAT' ||
          gameState === 'WORLD_COMPLETE' ||
          gameState === 'PAUSED') && (
          <ResultOverlay
            gameState={gameState}
            player={save.player}
            world={save.world}
            rewardSummary={rewardSummary}
            onContinueExplore={handleContinueFromResult}
            onRespawn={handleRespawnAfterDefeat}
            onResumePause={handleResumePause}
            onOpenSettings={() => {
              questAudio.playButton();
              setSettingsOpen(true);
            }}
            onReturnToMenu={handleReturnToMenu}
          />
        )}

      {/* SETTINGS MODAL */}
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onChange={handleUpdateSettings}
          onClose={() => {
            questAudio.playButton();
            setSettingsOpen(false);
          }}
        />
      )}
    </div>
  );
}
