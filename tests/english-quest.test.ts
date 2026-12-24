import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CHARACTER_CLASSES,
  ENEMY_DEFINITIONS,
  MIN_ENEMY_DAMAGE,
  MIN_PLAYER_DAMAGE,
  NORMAL_ENEMY_RESPAWN_SECONDS,
  SAVE_SCHEMA_VERSION,
  TREASURE_CHEST_REWARD,
  createInitialPlayerStats,
  createInitialWorldProgress,
} from '../lib/games/english-quest/balanceConfig';
import {
  applyXpAndGold,
  claimBattleVictoryRewards,
  createBattleState,
  isBossUnlocked,
  resolveBattleTurn,
  respawnPlayerAfterDefeat,
} from '../lib/games/english-quest/combatEngine';
import { createGameEventBus } from '../lib/games/english-quest/eventBus';
import {
  drawBattleQuestion,
  getEnglishOnlyA1Pool,
  getTurkishAssistedVocabPool,
  shuffleQuestionOptions,
} from '../lib/games/english-quest/questionAdapter';
import {
  LOCAL_SAVE_KEY,
  LOCAL_SETTINGS_KEY,
  createNewSave,
  loadLocalSave,
  loadSettings,
  mergeSaveData,
  persistLocalSave,
  persistSettings,
  validateAndMigrateSave,
  type StorageLike,
} from '../lib/games/english-quest/saveService';
import { GameStateMachine } from '../lib/games/english-quest/stateMachine';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('character classes match exact balance config stats and unique special abilities', () => {
  assert.deepEqual(
    {
      hp: CHARACTER_CLASSES.warrior.maxHp,
      atk: CHARACTER_CLASSES.warrior.attack,
      def: CHARACTER_CLASSES.warrior.defense,
      mp: CHARACTER_CLASSES.warrior.maxMana,
      crit: CHARACTER_CLASSES.warrior.critChance,
      special: CHARACTER_CLASSES.warrior.specialName,
    },
    { hp: 120, atk: 18, def: 12, mp: 40, crit: 0.1, special: 'Power Slash' }
  );

  assert.deepEqual(
    {
      hp: CHARACTER_CLASSES.mage.maxHp,
      atk: CHARACTER_CLASSES.mage.attack,
      def: CHARACTER_CLASSES.mage.defense,
      mp: CHARACTER_CLASSES.mage.maxMana,
      crit: CHARACTER_CLASSES.mage.critChance,
      special: CHARACTER_CLASSES.mage.specialName,
    },
    { hp: 80, atk: 24, def: 5, mp: 100, crit: 0.1, special: 'Fireball' }
  );

  assert.deepEqual(
    {
      hp: CHARACTER_CLASSES.archer.maxHp,
      atk: CHARACTER_CLASSES.archer.attack,
      def: CHARACTER_CLASSES.archer.defense,
      mp: CHARACTER_CLASSES.archer.maxMana,
      crit: CHARACTER_CLASSES.archer.critChance,
      special: CHARACTER_CLASSES.archer.specialName,
    },
    { hp: 90, atk: 20, def: 7, mp: 60, crit: 0.25, special: 'Arrow Storm' }
  );

  assert.deepEqual(
    {
      hp: CHARACTER_CLASSES.knight.maxHp,
      atk: CHARACTER_CLASSES.knight.attack,
      def: CHARACTER_CLASSES.knight.defense,
      mp: CHARACTER_CLASSES.knight.maxMana,
      crit: CHARACTER_CLASSES.knight.critChance,
      special: CHARACTER_CLASSES.knight.specialName,
    },
    { hp: 150, atk: 14, def: 18, mp: 50, crit: 0.05, special: 'Holy Strike' }
  );
});

test('enemy definitions match exact HP, Attack, XP, Gold, and 60s respawn balance', () => {
  assert.equal(ENEMY_DEFINITIONS.slime.maxHp, 50);
  assert.equal(ENEMY_DEFINITIONS.slime.attack, 8);
  assert.equal(ENEMY_DEFINITIONS.slime.xpReward, 25);
  assert.equal(ENEMY_DEFINITIONS.slime.goldReward, 10);
  assert.equal(ENEMY_DEFINITIONS.slime.respawnSeconds, NORMAL_ENEMY_RESPAWN_SECONDS);

  assert.equal(ENEMY_DEFINITIONS.goblin.maxHp, 80);
  assert.equal(ENEMY_DEFINITIONS.goblin.attack, 12);
  assert.equal(ENEMY_DEFINITIONS.goblin.xpReward, 40);
  assert.equal(ENEMY_DEFINITIONS.goblin.goldReward, 20);

  assert.equal(ENEMY_DEFINITIONS.wolf.maxHp, 100);
  assert.equal(ENEMY_DEFINITIONS.wolf.attack, 15);
  assert.equal(ENEMY_DEFINITIONS.wolf.xpReward, 60);
  assert.equal(ENEMY_DEFINITIONS.wolf.goldReward, 30);

  assert.equal(ENEMY_DEFINITIONS.forest_orc.maxHp, 250);
  assert.equal(ENEMY_DEFINITIONS.forest_orc.attack, 22);
  assert.equal(ENEMY_DEFINITIONS.forest_orc.xpReward, 150);
  assert.equal(ENEMY_DEFINITIONS.forest_orc.goldReward, 100);
  assert.equal(ENEMY_DEFINITIONS.forest_orc.isBoss, true);
});

test('state machine freezes map movement during dialogue/battle and prevents simultaneous battles', () => {
  const sm = new GameStateMachine('MENU');
  assert.equal(sm.canMoveOnMap, false);

  assert.equal(sm.transition('CHARACTER_SELECT'), true);
  assert.equal(sm.transition('EXPLORATION'), true);
  assert.equal(sm.canMoveOnMap, true);

  assert.equal(sm.transition('DIALOGUE'), true);
  assert.equal(sm.canMoveOnMap, false);
  // Cannot start a battle while in dialogue
  assert.equal(sm.tryStartBattle('enemy_slime_1'), false);

  assert.equal(sm.transition('EXPLORATION'), true);
  assert.equal(sm.tryStartBattle('enemy_slime_1'), true);
  assert.equal(sm.state, 'BATTLE');
  assert.equal(sm.canMoveOnMap, false);
  // Second simultaneous battle trigger must be rejected
  assert.equal(sm.tryStartBattle('enemy_slime_1'), false);
  assert.equal(sm.tryStartBattle('enemy_goblin_1'), false);

  assert.equal(sm.pause(), true);
  assert.equal(sm.state, 'PAUSED');
  assert.equal(sm.resume(), true);
  assert.equal(sm.state, 'BATTLE');
  assert.equal(sm.transition('VICTORY'), true);
  assert.equal(sm.transition('EXPLORATION'), true);
  assert.equal(sm.canMoveOnMap, true);
});

test('combat engine handles fast bonus (+25%), 3-streak crit, 5-streak class special, and minimum damage floor', () => {
  let player = createInitialPlayerStats('knight', 'Sir Test');
  let battle = createBattleState('forest_orc', 'enemy_forest_orc_1');

  // Normal slow hit (no random crit: randomValue=0.99)
  const slowHit = resolveBattleTurn({
    player,
    battle,
    isCorrect: true,
    responseTimeMs: 7000,
    randomValue: 0.99,
  });
  assert.equal(slowHit.outcome.attackType, 'normal');
  assert.ok(slowHit.outcome.damageDealt >= MIN_PLAYER_DAMAGE);
  player = slowHit.nextPlayer;
  battle = slowHit.nextBattle;

  // Fast hit (< 5s) gives +25% bonus over normal
  const fastHit = resolveBattleTurn({
    player,
    battle,
    isCorrect: true,
    responseTimeMs: 2500,
    randomValue: 0.99,
  });
  assert.equal(fastHit.outcome.isFast, true);
  assert.ok(fastHit.outcome.damageDealt > slowHit.outcome.damageDealt);
  player = fastHit.nextPlayer;
  battle = fastHit.nextBattle;

  // 3rd consecutive correct -> Critical Attack
  const critHit = resolveBattleTurn({
    player,
    battle,
    isCorrect: true,
    responseTimeMs: 6500,
    randomValue: 0.99,
  });
  assert.equal(critHit.outcome.isCrit, true);
  assert.equal(critHit.outcome.attackType, 'crit');
  assert.ok(critHit.outcome.damageDealt > fastHit.outcome.damageDealt);
  player = critHit.nextPlayer;
  battle = critHit.nextBattle;

  // 4th correct
  const fourth = resolveBattleTurn({
    player,
    battle,
    isCorrect: true,
    responseTimeMs: 6500,
    randomValue: 0.99,
  });
  player = fourth.nextPlayer;
  battle = fourth.nextBattle;

  // 5th consecutive correct -> Class Special Ability (Knight: Holy Strike)
  const fifth = resolveBattleTurn({
    player,
    battle,
    isCorrect: true,
    responseTimeMs: 6500,
    randomValue: 0.99,
  });
  assert.equal(fifth.outcome.isSpecial, true);
  assert.equal(fifth.outcome.attackType, 'special');
  assert.equal(fifth.outcome.attackLabel, 'HOLY STRIKE');
  assert.ok(fifth.outcome.damageDealt > critHit.outcome.damageDealt);

  // Wrong answer with extreme high defense -> enemy damage is NEVER 0 or negative
  const highDefPlayer = { ...player, defense: 999 };
  const wrongTurn = resolveBattleTurn({
    player: highDefPlayer,
    battle: createBattleState('slime', 'enemy_slime_1'),
    isCorrect: false,
    responseTimeMs: 4000,
  });
  assert.equal(wrongTurn.outcome.correct, false);
  assert.equal(wrongTurn.outcome.nextStreak, 0);
  assert.ok(wrongTurn.outcome.damageTaken >= MIN_ENEMY_DAMAGE);
});

test('boss unlocks after defeating 3 normal enemies, anti-duplicate reward guard works, and defeat respawn preserves progress', () => {
  let player = createInitialPlayerStats('warrior', 'Aria');
  let world = createInitialWorldProgress();
  let completedBattleIds: string[] = [];

  // Open chest once
  const chestRes = applyXpAndGold(player, TREASURE_CHEST_REWARD.xp, TREASURE_CHEST_REWARD.gold);
  player = chestRes.nextPlayer;
  world = { ...world, chestOpened: true };
  assert.equal(player.gold, 75);

  // Defeat Slime, Goblin, Wolf
  for (const enemyId of ['slime', 'goblin', 'wolf'] as const) {
    const battle = { ...createBattleState(enemyId, `enemy_${enemyId}_1`), enemyHp: 0 };
    const claim = claimBattleVictoryRewards({ player, world, battle, completedBattleIds });
    assert.ok(claim.summary);
    player = claim.nextPlayer;
    world = claim.nextWorld;
    completedBattleIds = claim.nextCompletedBattleIds;

    // Attempting to claim the same battleId again must be blocked
    const dupClaim = claimBattleVictoryRewards({
      player,
      world,
      battle,
      completedBattleIds,
    });
    assert.equal(dupClaim.summary, null);
  }

  assert.equal(isBossUnlocked(world.defeatedEnemyTypes), true);
  assert.equal(world.bossUnlocked, true);
  assert.equal(world.worldCompleted, false);
  // CEFR level remains A1 independently of RPG Level up!
  assert.equal(player.cefrLevel, 'A1');
  assert.ok(player.rpgLevel >= 2);

  // Defeat Forest Orc Mini Boss -> Green Forest Completed!
  const bossBattle = { ...createBattleState('forest_orc', 'enemy_forest_orc_1'), enemyHp: 0 };
  const bossClaim = claimBattleVictoryRewards({
    player,
    world,
    battle: bossBattle,
    completedBattleIds,
  });
  assert.ok(bossClaim.summary);
  assert.equal(bossClaim.summary.worldJustCompleted, true);
  assert.equal(bossClaim.nextWorld.bossDefeated, true);
  assert.equal(bossClaim.nextWorld.worldCompleted, true);

  // Player defeat respawn restores full HP/MP while keeping XP, Gold, Level, and World progress
  const fallenPlayer = { ...bossClaim.nextPlayer, hp: 0, mana: 0 };
  const respawned = respawnPlayerAfterDefeat(fallenPlayer);
  assert.equal(respawned.hp, respawned.maxHp);
  assert.equal(respawned.mana, respawned.maxMana);
  assert.equal(respawned.gold, bossClaim.nextPlayer.gold);
  assert.equal(respawned.rpgLevel, bossClaim.nextPlayer.rpgLevel);
});

test('question adapter provides >= 300 unique A1 English-only questions, shuffles options, avoids in-battle repeats, and supports optional Turkish vocab', () => {
  const englishPool = getEnglishOnlyA1Pool();
  assert.ok(englishPool.length >= 300, `Expected >= 300 unique A1 questions, got ${englishPool.length}`);

  const uniqueIds = new Set(englishPool.map((q) => q.id));
  assert.equal(uniqueIds.size, englishPool.length);

  for (const q of englishPool) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.equal(q.isTurkishAssisted, false);
  }

  // Shuffling randomizes correct answer position across draws
  const sample = englishPool[0];
  const seenCorrectIndexes = new Set<number>();
  for (let i = 0; i < 40; i += 1) {
    const shuffled = shuffleQuestionOptions(sample);
    seenCorrectIndexes.add(shuffled.correctIndex);
    assert.equal(shuffled.options[shuffled.correctIndex], sample.options[sample.correctIndex]);
  }
  assert.ok(seenCorrectIndexes.size >= 3, 'Correct answer position should randomize across options');

  // No repeat within the same battle
  const usedInBattle = new Set<string>();
  const recent = new Set<string>();
  for (let i = 0; i < 40; i += 1) {
    const q = drawBattleQuestion({
      turkishVocabEnabled: false,
      usedInBattleIds: usedInBattle,
      recentlyAskedIds: recent,
      missedQuestionIds: [],
    });
    assert.equal(usedInBattle.has(q.id), false);
    usedInBattle.add(q.id);
  }

  // Missed question resurfacing in a subsequent battle
  const missedId = englishPool[5].id;
  const resurfaced = drawBattleQuestion({
    turkishVocabEnabled: false,
    usedInBattleIds: new Set<string>(),
    recentlyAskedIds: new Set<string>(),
    missedQuestionIds: [missedId],
    rng: () => 0.1, // triggers missed-review priority branch
  });
  assert.equal(resurfaced.id, missedId);

  // Turkish-assisted vocabulary mode pool exists
  const trPool = getTurkishAssistedVocabPool();
  assert.ok(trPool.length >= 100);
  assert.equal(trPool[0].isTurkishAssisted, true);
});

test('save service handles schemaVersion, corrupted localStorage safely, settings persistence, and cloud/local merge without progress loss', () => {
  const storage = createMemoryStorage();

  // Corrupted JSON recovers safely to null and clears corrupt key
  storage.setItem(LOCAL_SAVE_KEY, '{not-valid-json');
  assert.equal(loadLocalSave(storage), null);
  assert.equal(storage.getItem(LOCAL_SAVE_KEY), null);

  // Invalid schema recovers safely
  assert.equal(validateAndMigrateSave({ player: { classId: 'invalid' }, world: {} }), null);

  // Normal save/load round-trip includes schemaVersion
  const created = createNewSave('mage', 'Lyra');
  persistLocalSave(created, storage);
  const reloaded = loadLocalSave(storage);
  assert.ok(reloaded);
  assert.equal(reloaded.schemaVersion, SAVE_SCHEMA_VERSION);
  assert.equal(reloaded.player.classId, 'mage');
  assert.equal(reloaded.player.name, 'Lyra');

  // Settings persistence round-trip
  persistSettings(
    {
      sfxEnabled: false,
      musicEnabled: true,
      speechEnabled: false,
      turkishVocabEnabled: true,
      showTouchControls: 'always',
    },
    storage
  );
  const loadedSettings = loadSettings(storage);
  assert.equal(loadedSettings.sfxEnabled, false);
  assert.equal(loadedSettings.musicEnabled, true);
  assert.equal(loadedSettings.turkishVocabEnabled, true);
  assert.equal(loadedSettings.showTouchControls, 'always');
  assert.ok(storage.getItem(LOCAL_SETTINGS_KEY));

  // Conflict merge between local & cloud preserves milestones from both
  const localSave = {
    ...reloaded,
    player: { ...reloaded.player, gold: 120 },
    world: {
      ...reloaded.world,
      chestOpened: true,
      defeatedEnemyTypes: ['slime', 'goblin'] as ('slime' | 'goblin' | 'wolf' | 'forest_orc')[],
      totalKills: 2,
    },
  };
  const cloudSave = {
    ...reloaded,
    player: { ...reloaded.player, gold: 90 },
    world: {
      ...reloaded.world,
      npcTalked: true,
      defeatedEnemyTypes: ['wolf'] as ('slime' | 'goblin' | 'wolf' | 'forest_orc')[],
      totalKills: 1,
    },
  };
  const merged = mergeSaveData(localSave, cloudSave);
  assert.equal(merged.world.chestOpened, true);
  assert.equal(merged.world.npcTalked, true);
  assert.equal(merged.world.bossUnlocked, true); // slime + goblin + wolf combined!
  assert.equal(merged.player.gold, 120);
});

test('typed EventBus emits, unsubscribes, and clears cleanly', () => {
  const bus = createGameEventBus();
  let count = 0;
  const unsub = bus.on('input:interact', () => {
    count += 1;
  });
  bus.emit('input:interact', {});
  assert.equal(count, 1);
  unsub();
  bus.emit('input:interact', {});
  assert.equal(count, 1);
  bus.on('input:interact', () => {
    count += 10;
  });
  bus.clear();
  assert.equal(bus.listenerCount(), 0);
});
