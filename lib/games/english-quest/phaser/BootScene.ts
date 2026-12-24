'use client';

import Phaser from 'phaser';
import { generateAllProceduralAssets, registerAllAnimations } from './spriteGenerator';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create(): void {
    generateAllProceduralAssets(this);
    registerAllAnimations(this);
    this.scene.start('GreenForestScene');
  }
}
