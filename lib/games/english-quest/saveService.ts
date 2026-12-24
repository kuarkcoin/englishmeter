import {
  CHARACTER_CLASSES,
  DEFAULT_SETTINGS,
  MAP_CONFIG,
  MAX_RPG_LEVEL,
  SAVE_SCHEMA_VERSION,
  createInitialPlayerStats,
  createInitialWorldProgress,
  xpRequiredForLevel,
} from './balanceConfig';
import { isBossUnlocked } from './combatEngine';
import type {
  CharacterClassId,
  EnemyTypeId,
  GameSettings,
  PlayerStats,
  SaveData,
  WorldProgress,
} from './types';

export const LOCAL_SAVE_KEY = 'english_quest_save_v1';
export const LOCAL_SETTINGS_KEY = 'english_quest_settings_v1';
const VALID_CLASSES = new Set<CharacterClassId>(['warrior', 'mage', 'archer', 'knight']);
const VALID_ENEMIES = new Set<EnemyTypeId>(['slime', 'goblin', 'wolf', 'forest_orc']);

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function createNewSave(classId: CharacterClassId, heroName?: string): SaveData {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    saveId: `eq_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    updatedAt: new Date().toISOString(),
    player: createInitialPlayerStats(classId, heroName),
    world: createInitialWorldProgress(),
    missedQuestionIds: [],
    answeredQuestionIds: [],
    completedBattleIds: [],
  };
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function sanitizeStringArray(val: unknown, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of val) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      out.push(item);
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

/**
 * Validates and migrates raw parsed save data. Returns null if irrecoverably corrupt.
 */
export function validateAndMigrateSave(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const rawPlayer = obj.player as Record<string, unknown> | undefined;
  const rawWorld = obj.world as Record<string, unknown> | undefined;
  if (!rawPlayer || typeof rawPlayer !== 'object' || !rawWorld || typeof rawWorld !== 'object') {
    return null;
  }

  const classId = rawPlayer.classId as CharacterClassId;
  if (!VALID_CLASSES.has(classId)) return null;

  const basePlayer = createInitialPlayerStats(
    classId,
    typeof rawPlayer.name === 'string' ? rawPlayer.name : undefined
  );
  const clsDef = CHARACTER_CLASSES[classId];
  const rpgLevel = Math.floor(clampNumber(rawPlayer.rpgLevel, 1, MAX_RPG_LEVEL, 1));
  const maxHp = Math.floor(clampNumber(rawPlayer.maxHp, clsDef.maxHp, 99999, basePlayer.maxHp));
  const maxMana = Math.floor(clampNumber(rawPlayer.maxMana, clsDef.maxMana, 99999, basePlayer.maxMana));
  const xpToNext = xpRequiredForLevel(rpgLevel);

  const player: PlayerStats = {
    classId,
    name: typeof rawPlayer.name === 'string' && rawPlayer.name.trim()
      ? rawPlayer.name.trim().slice(0, 24)
      : clsDef.name,
    cefrLevel: 'A1',
    rpgLevel,
    xp: Math.floor(clampNumber(rawPlayer.xp, 0, xpToNext, 0)),
    xpToNext,
    hp: Math.floor(clampNumber(rawPlayer.hp, 1, maxHp, maxHp)),
    maxHp,
    attack: Math.floor(clampNumber(rawPlayer.attack, clsDef.attack, 9999, basePlayer.attack)),
    defense: Math.floor(clampNumber(rawPlayer.defense, clsDef.defense, 9999, basePlayer.defense)),
    mana: Math.floor(clampNumber(rawPlayer.mana, 0, maxMana, maxMana)),
    maxMana,
    critChance: clampNumber(rawPlayer.critChance, 0.05, 0.95, clsDef.critChance),
    gold: Math.floor(clampNumber(rawPlayer.gold, 0, 9999999, 0)),
  };

  const defeatedEnemyTypes: EnemyTypeId[] = Array.isArray(rawWorld.defeatedEnemyTypes)
    ? Array.from(
        new Set(
          rawWorld.defeatedEnemyTypes.filter((e): e is EnemyTypeId =>
            typeof e === 'string' && VALID_ENEMIES.has(e as EnemyTypeId)
          )
        )
      )
    : [];

  const bossUnlocked = Boolean(rawWorld.bossUnlocked) || isBossUnlocked(defeatedEnemyTypes);
  const bossDefeated = Boolean(rawWorld.bossDefeated) || defeatedEnemyTypes.includes('forest_orc');

  const rawPos = rawWorld.playerPos as Record<string, unknown> | undefined;
  const maxWorldX = MAP_CONFIG.widthTiles * MAP_CONFIG.tileSize - 32;
  const maxWorldY = MAP_CONFIG.heightTiles * MAP_CONFIG.tileSize - 32;
  const defaultWorld = createInitialWorldProgress();

  const world: WorldProgress = {
    worldId: 'green-forest',
    npcTalked: Boolean(rawWorld.npcTalked),
    chestOpened: Boolean(rawWorld.chestOpened),
    defeatedEnemyTypes,
    totalKills: Math.floor(clampNumber(rawWorld.totalKills, defeatedEnemyTypes.length, 999999, 0)),
    bossUnlocked,
    bossDefeated,
    worldCompleted: Boolean(rawWorld.worldCompleted) || bossDefeated,
    playerPos: {
      x: clampNumber(rawPos?.x, 32, maxWorldX, defaultWorld.playerPos.x),
      y: clampNumber(rawPos?.y, 32, maxWorldY, defaultWorld.playerPos.y),
    },
  };

  const updatedAt =
    typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
      ? obj.updatedAt
      : new Date().toISOString();

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    saveId:
      typeof obj.saveId === 'string' && obj.saveId.trim()
        ? obj.saveId.trim()
        : `eq_migrated_${Date.now()}`,
    updatedAt,
    player,
    world,
    missedQuestionIds: sanitizeStringArray(obj.missedQuestionIds, 200),
    answeredQuestionIds: sanitizeStringArray(obj.answeredQuestionIds, 500),
    completedBattleIds: sanitizeStringArray(obj.completedBattleIds, 150),
  };
}

/**
 * Resolves conflicts between a local save and a cloud save without losing progress.
 * If they represent the same adventure (same saveId) or one has strictly higher progress,
 * merges milestones monotonically so neither chest, boss unlock, nor XP is lost.
 */
export function mergeSaveData(local: SaveData, cloud: SaveData): SaveData {
  const localTime = Date.parse(local.updatedAt) || 0;
  const cloudTime = Date.parse(cloud.updatedAt) || 0;

  const progressScore = (s: SaveData) =>
    s.player.rpgLevel * 10000 +
    s.player.xp +
    s.world.totalKills * 200 +
    (s.world.chestOpened ? 500 : 0) +
    (s.world.bossDefeated ? 5000 : 0) +
    s.player.gold;

  // If they are different adventures (e.g., player started a New Adventure locally after cloud),
  // pick the newer save unless cloud is strictly newer.
  if (local.saveId !== cloud.saveId) {
    return localTime >= cloudTime ? local : cloud;
  }

  const primary = progressScore(local) >= progressScore(cloud) ? local : cloud;
  const secondary = primary === local ? cloud : local;

  const mergedDefeated = Array.from(
    new Set<EnemyTypeId>([
      ...primary.world.defeatedEnemyTypes,
      ...secondary.world.defeatedEnemyTypes,
    ])
  );
  const bossUnlocked =
    primary.world.bossUnlocked || secondary.world.bossUnlocked || isBossUnlocked(mergedDefeated);
  const bossDefeated =
    primary.world.bossDefeated || secondary.world.bossDefeated || mergedDefeated.includes('forest_orc');

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    saveId: primary.saveId,
    updatedAt: new Date(Math.max(localTime, cloudTime)).toISOString(),
    player: {
      ...primary.player,
      gold: Math.max(primary.player.gold, secondary.player.gold),
    },
    world: {
      ...primary.world,
      npcTalked: primary.world.npcTalked || secondary.world.npcTalked,
      chestOpened: primary.world.chestOpened || secondary.world.chestOpened,
      defeatedEnemyTypes: mergedDefeated,
      totalKills: Math.max(primary.world.totalKills, secondary.world.totalKills),
      bossUnlocked,
      bossDefeated,
      worldCompleted: primary.world.worldCompleted || secondary.world.worldCompleted || bossDefeated,
    },
    missedQuestionIds: Array.from(
      new Set([...primary.missedQuestionIds, ...secondary.missedQuestionIds])
    ).slice(0, 200),
    answeredQuestionIds: Array.from(
      new Set([...primary.answeredQuestionIds, ...secondary.answeredQuestionIds])
    ).slice(-500),
    completedBattleIds: Array.from(
      new Set([...primary.completedBattleIds, ...secondary.completedBattleIds])
    ).slice(-150),
  };
}

export function loadLocalSave(storage: StorageLike | null = getBrowserStorage()): SaveData | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LOCAL_SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const valid = validateAndMigrateSave(parsed);
    if (!valid) {
      // Safely clear corrupt save so future runs start cleanly
      storage.removeItem(LOCAL_SAVE_KEY);
      return null;
    }
    return valid;
  } catch {
    try {
      storage.removeItem(LOCAL_SAVE_KEY);
    } catch {
      // ignore storage errors
    }
    return null;
  }
}

export function persistLocalSave(
  save: SaveData,
  storage: StorageLike | null = getBrowserStorage()
): SaveData {
  const stamped: SaveData = {
    ...save,
    schemaVersion: SAVE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  };
  if (storage) {
    try {
      storage.setItem(LOCAL_SAVE_KEY, JSON.stringify(stamped));
    } catch {
      // ignore quota/private-browsing errors
    }
  }
  return stamped;
}

export function clearLocalSave(storage: StorageLike | null = getBrowserStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(LOCAL_SAVE_KEY);
  } catch {
    // ignore
  }
}

export function loadSettings(storage: StorageLike | null = getBrowserStorage()): GameSettings {
  if (!storage) return { ...DEFAULT_SETTINGS };
  try {
    const raw = storage.getItem(LOCAL_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : DEFAULT_SETTINGS.sfxEnabled,
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : DEFAULT_SETTINGS.musicEnabled,
      speechEnabled: typeof parsed.speechEnabled === 'boolean' ? parsed.speechEnabled : DEFAULT_SETTINGS.speechEnabled,
      turkishVocabEnabled:
        typeof parsed.turkishVocabEnabled === 'boolean'
          ? parsed.turkishVocabEnabled
          : DEFAULT_SETTINGS.turkishVocabEnabled,
      showTouchControls:
        parsed.showTouchControls === 'always' ||
        parsed.showTouchControls === 'hidden' ||
        parsed.showTouchControls === 'auto'
          ? parsed.showTouchControls
          : DEFAULT_SETTINGS.showTouchControls,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function persistSettings(
  settings: GameSettings,
  storage: StorageLike | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

/**
 * Optional Supabase cloud sync (uses public anon key via existing createClient;
 * silently degrades to local-only when user is guest or Supabase env is absent).
 */
async function getAuthenticatedSupabase() {
  if (
    typeof window === 'undefined' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return null;
  }
  try {
    const { createClient } = await import('@/lib/supabase/client');
    const supabase = createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return { supabase, userId: user.id };
  } catch {
    return null;
  }
}

export async function loadSaveWithCloudSync(): Promise<{
  save: SaveData | null;
  source: 'local' | 'cloud' | 'merged' | 'none';
  isAuthenticated: boolean;
}> {
  const local = loadLocalSave();
  const auth = await getAuthenticatedSupabase();
  if (!auth) {
    return {
      save: local,
      source: local ? 'local' : 'none',
      isAuthenticated: false,
    };
  }

  try {
    const { data, error } = await auth.supabase
      .from('english_quest_saves')
      .select('save_data, updated_at')
      .eq('user_id', auth.userId)
      .maybeSingle();

    if (error || !data?.save_data) {
      if (local) {
        // Upload existing guest progress to cloud automatically
        await saveProgressWithCloudSync(local);
      }
      return {
        save: local,
        source: local ? 'local' : 'none',
        isAuthenticated: true,
      };
    }

    const cloud = validateAndMigrateSave(data.save_data);
    if (!cloud) {
      return { save: local, source: local ? 'local' : 'none', isAuthenticated: true };
    }

    if (!local) {
      persistLocalSave(cloud);
      return { save: cloud, source: 'cloud', isAuthenticated: true };
    }

    const merged = mergeSaveData(local, cloud);
    persistLocalSave(merged);
    await saveProgressWithCloudSync(merged);
    return { save: merged, source: 'merged', isAuthenticated: true };
  } catch {
    return { save: local, source: local ? 'local' : 'none', isAuthenticated: true };
  }
}

export async function saveProgressWithCloudSync(save: SaveData): Promise<SaveData> {
  const stamped = persistLocalSave(save);
  const auth = await getAuthenticatedSupabase();
  if (!auth) return stamped;

  try {
    await auth.supabase.from('english_quest_saves').upsert(
      {
        user_id: auth.userId,
        schema_version: stamped.schemaVersion,
        character_class: stamped.player.classId,
        rpg_level: stamped.player.rpgLevel,
        cefr_level: stamped.player.cefrLevel,
        gold: stamped.player.gold,
        world_id: stamped.world.worldId,
        world_completed: stamped.world.worldCompleted,
        save_data: stamped,
        updated_at: stamped.updatedAt,
      },
      { onConflict: 'user_id' }
    );
  } catch {
    // Cloud sync failed silently — localStorage still holds the authoritative save
  }

  return stamped;
}

export async function clearCloudAndLocalSave(): Promise<void> {
  clearLocalSave();
  const auth = await getAuthenticatedSupabase();
  if (!auth) return;

  try {
    await auth.supabase.from('english_quest_saves').delete().eq('user_id', auth.userId);
  } catch {
    // ignore
  }
}
