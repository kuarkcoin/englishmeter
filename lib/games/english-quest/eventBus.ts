import type {
  CharacterClassId,
  DialoguePayload,
  EnemyTypeId,
  FloatingRewardPayload,
  GameState,
  InteractHintPayload,
  MinimapSnapshot,
  WorldProgress,
} from './types';

export interface GameEventMap {
  // Phaser -> React
  'scene:ready': { scene: 'GreenForestScene' | 'BattleScene' };
  'state:changed': { from: GameState; to: GameState };
  'interact:hint': InteractHintPayload;
  'dialogue:open': DialoguePayload;
  'chest:opened': { gold: number; xp: number };
  'encounter:triggered': { enemyInstanceId: string; enemyId: EnemyTypeId };
  'boss:locked_notice': { remaining: number; missingNames: string[] };
  'minimap:update': MinimapSnapshot;
  'player:moved': { x: number; y: number };
  'battle:vfx_done': { attackType: string };
  'floating:reward': FloatingRewardPayload;

  // React -> Phaser
  'world:init': { classId: CharacterClassId; world: WorldProgress };
  'world:sync': { world: WorldProgress; classId: CharacterClassId };
  'world:set_movement_locked': { locked: boolean };
  'world:enemy_defeated': { enemyInstanceId: string; enemyId: EnemyTypeId; bossUnlocked: boolean };
  'world:respawn_player': { x: number; y: number };
  'input:joystick': { vx: number; vy: number };
  'input:interact': Record<string, never>;
  'battle:enter': { classId: CharacterClassId; enemyId: EnemyTypeId; enemyHp: number; enemyMaxHp: number };
  'battle:play_action': {
    actor: 'player' | 'enemy';
    attackType: 'normal' | 'fast' | 'crit' | 'special' | 'enemy';
    damage: number;
    label: string;
    enemyHp: number;
    enemyMaxHp: number;
    playerClassId: CharacterClassId;
  };
  'battle:exit': { outcome: 'victory' | 'defeat' | 'retreat' };
}

type EventKey = keyof GameEventMap;
type Listener<K extends EventKey> = (payload: GameEventMap[K]) => void;

export class TypedEventBus {
  private listeners = new Map<EventKey, Set<Listener<never>>>();

  on<K extends EventKey>(event: K, listener: Listener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<never>);
    return () => this.off(event, listener);
  }

  once<K extends EventKey>(event: K, listener: Listener<K>): () => void {
    const wrapped: Listener<K> = (payload) => {
      this.off(event, wrapped);
      listener(payload);
    };
    return this.on(event, wrapped);
  }

  off<K extends EventKey>(event: K, listener: Listener<K>): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.delete(listener as Listener<never>);
    if (set.size === 0) {
      this.listeners.delete(event);
    }
  }

  emit<K extends EventKey>(event: K, payload: GameEventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    // Copy to avoid mutation during iteration
    for (const listener of Array.from(set)) {
      (listener as Listener<K>)(payload);
    }
  }

  clear(): void {
    this.listeners.clear();
  }

  listenerCount(event?: EventKey): number {
    if (event) return this.listeners.get(event)?.size ?? 0;
    let total = 0;
    for (const set of this.listeners.values()) total += set.size;
    return total;
  }
}

export function createGameEventBus(): TypedEventBus {
  return new TypedEventBus();
}
