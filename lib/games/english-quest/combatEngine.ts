import {
  CHARACTER_CLASSES,
  CRIT_DAMAGE_MULTIPLIER,
  CRIT_STREAK_THRESHOLD,
  ENEMY_DEFINITIONS,
  FAST_ANSWER_BONUS_MULTIPLIER,
  FAST_ANSWER_THRESHOLD_MS,
  MAX_RPG_LEVEL,
  MIN_ENEMY_DAMAGE,
  MIN_PLAYER_DAMAGE,
  NORMAL_ENEMY_TYPES,
  SPECIAL_DAMAGE_MULTIPLIER,
  SPECIAL_STREAK_THRESHOLD,
  xpRequiredForLevel,
} from './balanceConfig';
import type {
  ActiveBattleState,
  BattleAttackOutcome,
  BattleRewardSummary,
  EnemyTypeId,
  PlayerStats,
  WorldProgress,
} from './types';

export function createBattleState(enemyId: EnemyTypeId, enemyInstanceId: string): ActiveBattleState {
  const def = ENEMY_DEFINITIONS[enemyId];
  return {
    battleId: `battle_${enemyId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    enemyInstanceId,
    enemyId,
    enemyName: def.name,
    enemyIsBoss: def.isBoss,
    enemyHp: def.maxHp,
    enemyMaxHp: def.maxHp,
    enemyAttack: def.attack,
    streak: 0,
    questionsAnswered: 0,
    correctAnswers: 0,
    fastAnswers: 0,
    critsLanded: 0,
    specialsUsed: 0,
    rewardClaimed: false,
  };
}

export interface ResolveAnswerInput {
  player: PlayerStats;
  battle: ActiveBattleState;
  isCorrect: boolean;
  responseTimeMs: number;
  randomValue?: number; // 0..1 for deterministic tests
}

export function resolveBattleTurn(input: ResolveAnswerInput): {
  outcome: BattleAttackOutcome;
  nextPlayer: PlayerStats;
  nextBattle: ActiveBattleState;
} {
  const { player, battle, isCorrect, responseTimeMs } = input;
  const rand = input.randomValue ?? Math.random();
  const classDef = CHARACTER_CLASSES[player.classId];

  const nextPlayer: PlayerStats = { ...player };
  const nextBattle: ActiveBattleState = {
    ...battle,
    questionsAnswered: battle.questionsAnswered + 1,
  };

  if (isCorrect) {
    const nextStreak = battle.streak + 1;
    const isFast = responseTimeMs > 0 && responseTimeMs <= FAST_ANSWER_THRESHOLD_MS;
    const isSpecial = nextStreak > 0 && nextStreak % SPECIAL_STREAK_THRESHOLD === 0;
    const isStreakCrit = !isSpecial && nextStreak > 0 && nextStreak % CRIT_STREAK_THRESHOLD === 0;
    const isLuckCrit = !isSpecial && !isStreakCrit && rand < player.critChance;
    const isCrit = isStreakCrit || isLuckCrit;

    let rawDamage = player.attack;
    if (isFast) {
      rawDamage *= FAST_ANSWER_BONUS_MULTIPLIER;
    }

    let attackType: BattleAttackOutcome['attackType'] = isFast ? 'fast' : 'normal';
    let attackLabel = isFast ? 'SWIFT STRIKE (+25%)' : 'DIRECT HIT';

    if (isSpecial) {
      rawDamage *= SPECIAL_DAMAGE_MULTIPLIER;
      attackType = 'special';
      attackLabel = classDef.specialName.toUpperCase();
      // Special ability costs a little mana if available, and Knight heals slightly
      nextPlayer.mana = Math.max(0, nextPlayer.mana - 10);
      if (player.classId === 'knight') {
        nextPlayer.hp = Math.min(nextPlayer.maxHp, nextPlayer.hp + Math.round(nextPlayer.maxHp * 0.1));
      }
      nextBattle.specialsUsed += 1;
    } else if (isCrit) {
      rawDamage *= CRIT_DAMAGE_MULTIPLIER;
      attackType = 'crit';
      attackLabel = isFast ? 'SWIFT CRITICAL!' : 'CRITICAL HIT!';
      nextBattle.critsLanded += 1;
    } else {
      // Correct non-special answers regenerate a bit of mana
      nextPlayer.mana = Math.min(nextPlayer.maxMana, nextPlayer.mana + 5);
    }

    // Enemy mitigation is gentle and never reduces player damage below MIN_PLAYER_DAMAGE
    const enemyMitigation = battle.enemyIsBoss ? 3 : 1;
    const damageDealt = Math.max(MIN_PLAYER_DAMAGE, Math.round(rawDamage - enemyMitigation));
    const nextEnemyHp = Math.max(0, battle.enemyHp - damageDealt);

    nextBattle.streak = nextStreak;
    nextBattle.correctAnswers += 1;
    if (isFast) nextBattle.fastAnswers += 1;
    nextBattle.enemyHp = nextEnemyHp;

    const battleResult: BattleAttackOutcome['battleResult'] =
      nextEnemyHp <= 0 ? 'victory' : 'ongoing';

    return {
      outcome: {
        correct: true,
        damageDealt,
        damageTaken: 0,
        attackType,
        attackLabel,
        isFast,
        isCrit,
        isSpecial,
        nextStreak,
        playerHp: nextPlayer.hp,
        playerMana: nextPlayer.mana,
        enemyHp: nextEnemyHp,
        battleResult,
      },
      nextPlayer,
      nextBattle,
    };
  }

  // Wrong answer -> Enemy attacks! Defense reduces damage but never to 0 or negative.
  const defenseReduction = Math.floor(player.defense * 0.4);
  const damageTaken = Math.max(MIN_ENEMY_DAMAGE, battle.enemyAttack - defenseReduction);
  const nextPlayerHp = Math.max(0, player.hp - damageTaken);

  nextPlayer.hp = nextPlayerHp;
  nextBattle.streak = 0;

  const battleResult: BattleAttackOutcome['battleResult'] =
    nextPlayerHp <= 0 ? 'defeat' : 'ongoing';

  return {
    outcome: {
      correct: false,
      damageDealt: 0,
      damageTaken,
      attackType: 'enemy',
      attackLabel: `${battle.enemyName.toUpperCase()} ATTACKS!`,
      isFast: false,
      isCrit: false,
      isSpecial: false,
      nextStreak: 0,
      playerHp: nextPlayerHp,
      playerMana: nextPlayer.mana,
      enemyHp: battle.enemyHp,
      battleResult,
    },
    nextPlayer,
    nextBattle,
  };
}

export function applyXpAndGold(
  player: PlayerStats,
  xpGain: number,
  goldGain: number
): { nextPlayer: PlayerStats; leveledUp: boolean; levelsGained: number } {
  const classDef = CHARACTER_CLASSES[player.classId];
  const next: PlayerStats = {
    ...player,
    xp: player.xp + Math.max(0, Math.round(xpGain)),
    gold: player.gold + Math.max(0, Math.round(goldGain)),
  };

  let levelsGained = 0;
  while (next.rpgLevel < MAX_RPG_LEVEL && next.xp >= next.xpToNext) {
    next.xp -= next.xpToNext;
    next.rpgLevel += 1;
    levelsGained += 1;
    next.maxHp += classDef.growth.hp;
    next.attack += classDef.growth.attack;
    next.defense += classDef.growth.defense;
    next.maxMana += classDef.growth.mana;
    next.hp = next.maxHp;
    next.mana = next.maxMana;
    next.xpToNext = xpRequiredForLevel(next.rpgLevel);
  }

  if (next.rpgLevel >= MAX_RPG_LEVEL) {
    next.xp = 0;
    next.xpToNext = xpRequiredForLevel(MAX_RPG_LEVEL);
  }

  return {
    nextPlayer: next,
    leveledUp: levelsGained > 0,
    levelsGained,
  };
}

export function isBossUnlocked(defeatedEnemyTypes: EnemyTypeId[]): boolean {
  const set = new Set(defeatedEnemyTypes);
  return NORMAL_ENEMY_TYPES.every((enemyType) => set.has(enemyType));
}

export function claimBattleVictoryRewards(params: {
  player: PlayerStats;
  world: WorldProgress;
  battle: ActiveBattleState;
  completedBattleIds: string[];
}): {
  nextPlayer: PlayerStats;
  nextWorld: WorldProgress;
  nextBattle: ActiveBattleState;
  nextCompletedBattleIds: string[];
  summary: BattleRewardSummary | null;
} {
  const { player, world, battle, completedBattleIds } = params;

  // Guard against double-claiming rewards or reload exploits
  if (
    battle.rewardClaimed ||
    battle.enemyHp > 0 ||
    completedBattleIds.includes(battle.battleId)
  ) {
    return {
      nextPlayer: player,
      nextWorld: world,
      nextBattle: { ...battle, rewardClaimed: true },
      nextCompletedBattleIds: completedBattleIds,
      summary: null,
    };
  }

  const enemyDef = ENEMY_DEFINITIONS[battle.enemyId];
  const { nextPlayer, leveledUp } = applyXpAndGold(
    player,
    enemyDef.xpReward,
    enemyDef.goldReward
  );

  // Restore small amount of HP/Mana on victory so exploration feels smooth
  nextPlayer.hp = Math.min(nextPlayer.maxHp, nextPlayer.hp + Math.round(nextPlayer.maxHp * 0.15));
  nextPlayer.mana = Math.min(nextPlayer.maxMana, nextPlayer.mana + 10);

  const defeatedSet = new Set<EnemyTypeId>(world.defeatedEnemyTypes);
  defeatedSet.add(battle.enemyId);
  const nextDefeatedTypes = Array.from(defeatedSet);

  const wasBossUnlocked = world.bossUnlocked;
  const nowBossUnlocked = wasBossUnlocked || isBossUnlocked(nextDefeatedTypes);
  const bossJustUnlocked = !wasBossUnlocked && nowBossUnlocked;

  const wasWorldCompleted = world.worldCompleted;
  const nowBossDefeated = world.bossDefeated || enemyDef.isBoss;
  const nowWorldCompleted = world.worldCompleted || enemyDef.isBoss;
  const worldJustCompleted = !wasWorldCompleted && nowWorldCompleted;

  const nextWorld: WorldProgress = {
    ...world,
    defeatedEnemyTypes: nextDefeatedTypes,
    totalKills: world.totalKills + 1,
    bossUnlocked: nowBossUnlocked,
    bossDefeated: nowBossDefeated,
    worldCompleted: nowWorldCompleted,
  };

  const nextCompletedBattleIds = [...completedBattleIds.slice(-99), battle.battleId];

  return {
    nextPlayer,
    nextWorld,
    nextBattle: { ...battle, rewardClaimed: true },
    nextCompletedBattleIds,
    summary: {
      battleId: battle.battleId,
      enemyId: battle.enemyId,
      enemyName: enemyDef.name,
      enemyIsBoss: enemyDef.isBoss,
      xpGained: enemyDef.xpReward,
      goldGained: enemyDef.goldReward,
      leveledUp,
      newLevel: nextPlayer.rpgLevel,
      bossJustUnlocked,
      worldJustCompleted,
    },
  };
}

export function respawnPlayerAfterDefeat(player: PlayerStats): PlayerStats {
  return {
    ...player,
    hp: player.maxHp,
    mana: player.maxMana,
  };
}
