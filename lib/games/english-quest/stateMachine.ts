import type { GameState } from './types';

const ALLOWED_TRANSITIONS: Record<GameState, readonly GameState[]> = {
  MENU: ['CHARACTER_SELECT', 'EXPLORATION'],
  CHARACTER_SELECT: ['MENU', 'EXPLORATION'],
  EXPLORATION: ['DIALOGUE', 'BATTLE', 'PAUSED', 'MENU', 'WORLD_COMPLETE'],
  DIALOGUE: ['EXPLORATION', 'PAUSED', 'MENU'],
  BATTLE: ['VICTORY', 'DEFEAT', 'PAUSED', 'EXPLORATION', 'MENU'],
  VICTORY: ['EXPLORATION', 'WORLD_COMPLETE', 'MENU'],
  DEFEAT: ['EXPLORATION', 'MENU'],
  WORLD_COMPLETE: ['EXPLORATION', 'MENU'],
  PAUSED: ['EXPLORATION', 'DIALOGUE', 'BATTLE', 'MENU'],
};

export class GameStateMachine {
  private current: GameState;
  private previousBeforePause: GameState | null = null;
  private activeBattleEnemyInstanceId: string | null = null;
  private subscribers = new Set<(next: GameState, prev: GameState) => void>();

  constructor(initial: GameState = 'MENU') {
    this.current = initial;
  }

  get state(): GameState {
    return this.current;
  }

  get canMoveOnMap(): boolean {
    return this.current === 'EXPLORATION';
  }

  get lockedEnemyInstanceId(): string | null {
    return this.activeBattleEnemyInstanceId;
  }

  canTransition(next: GameState): boolean {
    if (next === this.current) return true;
    return ALLOWED_TRANSITIONS[this.current].includes(next);
  }

  transition(next: GameState): boolean {
    if (next === this.current) return true;
    if (!this.canTransition(next)) {
      return false;
    }
    const prev = this.current;
    if (next === 'PAUSED') {
      this.previousBeforePause = prev;
    } else if (prev === 'PAUSED') {
      this.previousBeforePause = null;
    }
    if (prev === 'BATTLE' && next !== 'PAUSED') {
      this.activeBattleEnemyInstanceId = null;
    }
    this.current = next;
    for (const sub of Array.from(this.subscribers)) {
      sub(next, prev);
    }
    return true;
  }

  pause(): boolean {
    if (this.current === 'PAUSED') return true;
    if (this.current !== 'EXPLORATION' && this.current !== 'DIALOGUE' && this.current !== 'BATTLE') {
      return false;
    }
    return this.transition('PAUSED');
  }

  resume(): boolean {
    if (this.current !== 'PAUSED') return false;
    const target = this.previousBeforePause ?? 'EXPLORATION';
    return this.transition(target);
  }

  tryStartBattle(enemyInstanceId: string): boolean {
    if (this.current !== 'EXPLORATION') return false;
    if (this.activeBattleEnemyInstanceId !== null) return false;
    this.activeBattleEnemyInstanceId = enemyInstanceId;
    return this.transition('BATTLE');
  }

  releaseBattleLock(): void {
    this.activeBattleEnemyInstanceId = null;
  }

  forceReset(state: GameState = 'MENU'): void {
    const prev = this.current;
    this.current = state;
    this.previousBeforePause = null;
    this.activeBattleEnemyInstanceId = null;
    if (prev !== state) {
      for (const sub of Array.from(this.subscribers)) {
        sub(state, prev);
      }
    }
  }

  subscribe(fn: (next: GameState, prev: GameState) => void): () => void {
    this.subscribers.add(fn);
    return () => this.subscribers.delete(fn);
  }
}
