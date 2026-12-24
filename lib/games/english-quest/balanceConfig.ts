import type {
  CharacterClassId,
  ClassDefinition,
  EnemyDefinition,
  EnemyTypeId,
  GameSettings,
  PlayerStats,
  WorldProgress,
} from './types';

export const SAVE_SCHEMA_VERSION = 1;
export const MAX_RPG_LEVEL = 100;
export const FAST_ANSWER_THRESHOLD_MS = 5000;
export const FAST_ANSWER_BONUS_MULTIPLIER = 1.25;
export const CRIT_STREAK_THRESHOLD = 3;
export const SPECIAL_STREAK_THRESHOLD = 5;
export const CRIT_DAMAGE_MULTIPLIER = 1.75;
export const SPECIAL_DAMAGE_MULTIPLIER = 2.3;
export const MIN_PLAYER_DAMAGE = 4;
export const MIN_ENEMY_DAMAGE = 2;
export const WRONG_ANSWER_MIN_WAIT_MS = 3000;
export const CORRECT_ANSWER_AUTO_NEXT_MS = 1250;
export const NORMAL_ENEMY_RESPAWN_SECONDS = 60;

export const TREASURE_CHEST_REWARD = {
  gold: 75,
  xp: 50,
} as const;

export const MAP_CONFIG = {
  tileSize: 32,
  widthTiles: 36,
  heightTiles: 26,
  spawnTile: { x: 6, y: 19 },
  npcTile: { x: 10, y: 18 },
  chestTile: { x: 29, y: 19 },
  bossGateTile: { x: 18, y: 9 },
} as const;

export const CHARACTER_CLASSES: Record<CharacterClassId, ClassDefinition> = {
  warrior: {
    id: 'warrior',
    name: 'Warrior',
    title: 'Iron Vanguard',
    description: 'High HP and stout defense for steady forest skirmishes.',
    maxHp: 120,
    attack: 18,
    defense: 12,
    maxMana: 40,
    critChance: 0.1,
    specialName: 'Power Slash',
    specialDescription: 'Unleashes a sweeping crimson blade strike for heavy damage.',
    accentColor: '#ef4444',
    growth: { hp: 14, attack: 3, defense: 2, mana: 4 },
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    title: 'Arcane Scholar',
    description: 'Devastating attack power and deep mana reserves.',
    maxHp: 80,
    attack: 24,
    defense: 5,
    maxMana: 100,
    critChance: 0.1,
    specialName: 'Fireball',
    specialDescription: 'Hurls a blazing arcane orb that scorches foes.',
    accentColor: '#8b5cf6',
    growth: { hp: 8, attack: 4, defense: 1, mana: 10 },
  },
  archer: {
    id: 'archer',
    name: 'Archer',
    title: 'Sylvan Ranger',
    description: 'Keen precision with the highest critical hit chance.',
    maxHp: 90,
    attack: 20,
    defense: 7,
    maxMana: 60,
    critChance: 0.25,
    specialName: 'Arrow Storm',
    specialDescription: 'Rains enchanted emerald arrows across the target.',
    accentColor: '#10b981',
    growth: { hp: 10, attack: 3, defense: 1, mana: 6 },
  },
  knight: {
    id: 'knight',
    name: 'Knight',
    title: 'Dawn Guardian',
    description: 'Balanced armored tank with supreme survivability.',
    maxHp: 150,
    attack: 14,
    defense: 18,
    maxMana: 50,
    critChance: 0.05,
    specialName: 'Holy Strike',
    specialDescription: 'Channels radiant light to smite enemies and restore vigor.',
    accentColor: '#f59e0b',
    growth: { hp: 18, attack: 2, defense: 3, mana: 5 },
  },
};

export const CHARACTER_CLASS_LIST: ClassDefinition[] = [
  CHARACTER_CLASSES.warrior,
  CHARACTER_CLASSES.mage,
  CHARACTER_CLASSES.archer,
  CHARACTER_CLASSES.knight,
];

export const ENEMY_DEFINITIONS: Record<EnemyTypeId, EnemyDefinition> = {
  slime: {
    id: 'slime',
    name: 'Slime',
    title: 'Moss Slime',
    maxHp: 50,
    attack: 8,
    xpReward: 25,
    goldReward: 10,
    isBoss: false,
    respawnSeconds: NORMAL_ENEMY_RESPAWN_SECONDS,
    spawnTile: { x: 14, y: 15 },
    patrolRadius: 2,
    accentColor: '#22c55e',
  },
  goblin: {
    id: 'goblin',
    name: 'Goblin',
    title: 'Forest Goblin',
    maxHp: 80,
    attack: 12,
    xpReward: 40,
    goldReward: 20,
    isBoss: false,
    respawnSeconds: NORMAL_ENEMY_RESPAWN_SECONDS,
    spawnTile: { x: 24, y: 15 },
    patrolRadius: 2.5,
    accentColor: '#84cc16',
  },
  wolf: {
    id: 'wolf',
    name: 'Wolf',
    title: 'Shadow Wolf',
    maxHp: 100,
    attack: 15,
    xpReward: 60,
    goldReward: 30,
    isBoss: false,
    respawnSeconds: NORMAL_ENEMY_RESPAWN_SECONDS,
    spawnTile: { x: 8, y: 11 },
    patrolRadius: 2.5,
    accentColor: '#64748b',
  },
  forest_orc: {
    id: 'forest_orc',
    name: 'Forest Orc',
    title: 'Mini Boss · Chieftain',
    maxHp: 250,
    attack: 22,
    xpReward: 150,
    goldReward: 100,
    isBoss: true,
    respawnSeconds: 0,
    spawnTile: { x: 18, y: 5 },
    patrolRadius: 1.5,
    accentColor: '#dc2626',
  },
};

export const NORMAL_ENEMY_TYPES: EnemyTypeId[] = ['slime', 'goblin', 'wolf'];

export const DEFAULT_SETTINGS: GameSettings = {
  sfxEnabled: true,
  musicEnabled: false,
  speechEnabled: true,
  turkishVocabEnabled: false,
  showTouchControls: 'auto',
};

export function xpRequiredForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_RPG_LEVEL, Math.floor(level)));
  return Math.floor(80 * Math.pow(clamped, 1.35));
}

export function createInitialPlayerStats(classId: CharacterClassId, heroName?: string): PlayerStats {
  const cls = CHARACTER_CLASSES[classId];
  return {
    classId,
    name: (heroName ?? cls.name).trim() || cls.name,
    cefrLevel: 'A1',
    rpgLevel: 1,
    xp: 0,
    xpToNext: xpRequiredForLevel(1),
    hp: cls.maxHp,
    maxHp: cls.maxHp,
    attack: cls.attack,
    defense: cls.defense,
    mana: cls.maxMana,
    maxMana: cls.maxMana,
    critChance: cls.critChance,
    gold: 0,
  };
}

export function createInitialWorldProgress(): WorldProgress {
  return {
    worldId: 'green-forest',
    npcTalked: false,
    chestOpened: false,
    defeatedEnemyTypes: [],
    totalKills: 0,
    bossUnlocked: false,
    bossDefeated: false,
    worldCompleted: false,
    playerPos: {
      x: MAP_CONFIG.spawnTile.x * MAP_CONFIG.tileSize + MAP_CONFIG.tileSize / 2,
      y: MAP_CONFIG.spawnTile.y * MAP_CONFIG.tileSize + MAP_CONFIG.tileSize / 2,
    },
  };
}
