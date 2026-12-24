'use client';

import Phaser from 'phaser';
import type { TypedEventBus } from '../eventBus';
import type { CharacterClassId, WorldProgress } from '../types';
import { BattleScene } from './BattleScene';
import { BootScene } from './BootScene';
import { GreenForestScene } from './GreenForestScene';

export interface CreatePhaserGameParams {
  parent: HTMLElement;
  eventBus: TypedEventBus;
  initialClassId: CharacterClassId;
  initialWorld: WorldProgress;
  initialMovementLocked: boolean;
}

export function createEnglishQuestGame(params: CreatePhaserGameParams): Phaser.Game {
  const { parent, eventBus, initialClassId, initialWorld, initialMovementLocked } = params;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || 960,
    height: parent.clientHeight || 540,
    backgroundColor: '#0c241c',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [BootScene, GreenForestScene, BattleScene],
  };

  const game = new Phaser.Game(config);
  game.registry.set('eventBus', eventBus);
  game.registry.set('initialClassId', initialClassId);
  game.registry.set('initialWorld', initialWorld);
  game.registry.set('initialMovementLocked', initialMovementLocked);
  return game;
}
