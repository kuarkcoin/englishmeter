export type GameState =
  | 'MENU'
  | 'CHARACTER_SELECT'
  | 'EXPLORATION'
  | 'DIALOGUE'
  | 'BATTLE'
  | 'VICTORY'
  | 'DEFEAT'
  | 'WORLD_COMPLETE'
  | 'PAUSED';

export type CharacterClassId = 'warrior' | 'mage' | 'archer' | 'knight';

export type EnemyTypeId = 'slime' | 'goblin' | 'wolf' | 'forest_orc';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type QuestionCategory = 'grammar' | 'vocabulary' | 'fill_in_blanks' | 'turkish_vocab';

export interface ClassDefinition {
  id: CharacterClassId;
  name: string;
  title: string;
  description: string;
  maxHp: number;
  attack: number;
  defense: number;
  maxMana: number;
  critChance: number; // 0..1
  specialName: string;
  specialDescription: string;
  accentColor: string;
  growth: {
    hp: number;
    attack: number;
    defense: number;
    mana: number;
  };
}

export interface EnemyDefinition {
  id: EnemyTypeId;
  name: string;
  title: string;
  maxHp: number;
  attack: number;
  xpReward: number;
  goldReward: number;
  isBoss: boolean;
  respawnSeconds: number;
  spawnTile: { x: number; y: number };
  patrolRadius: number;
  accentColor: string;
}

export interface PlayerStats {
  classId: CharacterClassId;
  name: string;
  cefrLevel: CefrLevel;
  rpgLevel: number; // 1..100
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  mana: number;
  maxMana: number;
  critChance: number;
  gold: number;
}

export interface WorldProgress {
  worldId: 'green-forest';
  npcTalked: boolean;
  chestOpened: boolean;
  defeatedEnemyTypes: EnemyTypeId[]; // unique types defeated at least once
  totalKills: number;
  bossUnlocked: boolean;
  bossDefeated: boolean;
  worldCompleted: boolean;
  playerPos: { x: number; y: number };
}

export interface GameSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  speechEnabled: boolean;
  turkishVocabEnabled: boolean;
  showTouchControls: 'auto' | 'always' | 'hidden';
}

export interface SaveData {
  schemaVersion: number;
  saveId: string;
  updatedAt: string;
  player: PlayerStats;
  world: WorldProgress;
  missedQuestionIds: string[];
  answeredQuestionIds: string[];
  completedBattleIds: string[];
}

export interface QuestQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  category: QuestionCategory;
  cefrLevel: CefrLevel;
  topic: string;
  ttsText: string;
  isTurkishAssisted?: boolean;
}

export interface ActiveBattleState {
  battleId: string;
  enemyInstanceId: string;
  enemyId: EnemyTypeId;
  enemyName: string;
  enemyIsBoss: boolean;
  enemyHp: number;
  enemyMaxHp: number;
  enemyAttack: number;
  streak: number;
  questionsAnswered: number;
  correctAnswers: number;
  fastAnswers: number;
  critsLanded: number;
  specialsUsed: number;
  rewardClaimed: boolean;
}

export interface BattleAttackOutcome {
  correct: boolean;
  damageDealt: number;
  damageTaken: number;
  attackType: 'normal' | 'fast' | 'crit' | 'special' | 'enemy';
  attackLabel: string;
  isFast: boolean;
  isCrit: boolean;
  isSpecial: boolean;
  nextStreak: number;
  playerHp: number;
  playerMana: number;
  enemyHp: number;
  battleResult: 'ongoing' | 'victory' | 'defeat';
}

export interface BattleRewardSummary {
  battleId: string;
  enemyId: EnemyTypeId;
  enemyName: string;
  enemyIsBoss: boolean;
  xpGained: number;
  goldGained: number;
  leveledUp: boolean;
  newLevel: number;
  bossJustUnlocked: boolean;
  worldJustCompleted: boolean;
}

export interface DialoguePayload {
  speaker: string;
  speakerRole: string;
  lines: string[];
  questObjective: string;
  questProgressText: string;
}

export interface MinimapEntity {
  id: string;
  kind: 'player' | 'npc' | 'chest' | 'enemy' | 'boss';
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  active: boolean;
  locked?: boolean;
}

export interface MinimapSnapshot {
  entities: MinimapEntity[];
  zoneName: string;
}

export interface InteractHintPayload {
  visible: boolean;
  label: string;
  targetType?: 'npc' | 'chest' | 'boss_gate';
}

export interface FloatingRewardPayload {
  xp?: number;
  gold?: number;
  label?: string;
}
