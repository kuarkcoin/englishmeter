import type { CharacterClassId, EnemyTypeId } from './types';

export interface SpriteAssetEntry {
  key: string;
  externalUrl: string; // Drop real sprite sheets into /public/games/english-quest/assets/ to override later
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
}

export const ASSET_BASE_PATH = '/games/english-quest/assets';

/**
 * Centralized sprite/tile manifest.
 * Currently backed by crisp procedural pixel-art textures in spriteGenerator.ts
 * because /public/games/english-quest/assets/ is empty.
 * Flip `useExternalAssets` to true once real sprite sheets are placed at the paths below.
 */
export const ASSET_MANIFEST = {
  useExternalAssets: false,
  heroes: {
    warrior: {
      key: 'hero_warrior',
      externalUrl: `${ASSET_BASE_PATH}/heroes/warrior.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 6,
    },
    mage: {
      key: 'hero_mage',
      externalUrl: `${ASSET_BASE_PATH}/heroes/mage.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 6,
    },
    archer: {
      key: 'hero_archer',
      externalUrl: `${ASSET_BASE_PATH}/heroes/archer.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 6,
    },
    knight: {
      key: 'hero_knight',
      externalUrl: `${ASSET_BASE_PATH}/heroes/knight.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 6,
    },
  } satisfies Record<CharacterClassId, SpriteAssetEntry>,
  enemies: {
    slime: {
      key: 'enemy_slime',
      externalUrl: `${ASSET_BASE_PATH}/enemies/slime.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 4,
    },
    goblin: {
      key: 'enemy_goblin',
      externalUrl: `${ASSET_BASE_PATH}/enemies/goblin.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 4,
    },
    wolf: {
      key: 'enemy_wolf',
      externalUrl: `${ASSET_BASE_PATH}/enemies/wolf.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 4,
    },
    forest_orc: {
      key: 'enemy_forest_orc',
      externalUrl: `${ASSET_BASE_PATH}/enemies/forest_orc.png`,
      frameWidth: 48,
      frameHeight: 48,
      frameCount: 4,
    },
  } satisfies Record<EnemyTypeId, SpriteAssetEntry>,
  props: {
    npcElder: {
      key: 'npc_elder',
      externalUrl: `${ASSET_BASE_PATH}/props/npc_elder.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 2,
    },
    chest: {
      key: 'prop_chest',
      externalUrl: `${ASSET_BASE_PATH}/props/chest.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 2,
    },
    water: {
      key: 'tile_water',
      externalUrl: `${ASSET_BASE_PATH}/tiles/water.png`,
      frameWidth: 32,
      frameHeight: 32,
      frameCount: 2,
    },
    grassTuft: {
      key: 'prop_grass_tuft',
      externalUrl: `${ASSET_BASE_PATH}/props/grass_tuft.png`,
      frameWidth: 16,
      frameHeight: 16,
      frameCount: 2,
    },
  },
  tiles: {
    grass1: 'tile_grass_1',
    grass2: 'tile_grass_2',
    grassFlower: 'tile_grass_flower',
    path: 'tile_path',
    tree: 'prop_tree',
    rock: 'prop_rock',
    bush: 'prop_bush',
    gatePillar: 'prop_gate_pillar',
    gateBarrier: 'prop_gate_barrier',
    shadow: 'fx_shadow',
    particleDot: 'fx_dot',
    particleStar: 'fx_star',
    particleFire: 'fx_fire',
    particleArrow: 'fx_arrow',
    particleSlash: 'fx_slash',
    particleHoly: 'fx_holy',
  },
} as const;
