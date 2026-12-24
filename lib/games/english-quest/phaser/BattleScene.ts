'use client';

import Phaser from 'phaser';
import { ASSET_MANIFEST } from '../assetManifest';
import { ENEMY_DEFINITIONS } from '../balanceConfig';
import type { TypedEventBus } from '../eventBus';
import type { CharacterClassId, EnemyTypeId } from '../types';

interface BattleSceneInitData {
  classId: CharacterClassId;
  enemyId: EnemyTypeId;
  enemyHp: number;
  enemyMaxHp: number;
}

export class BattleScene extends Phaser.Scene {
  private eventBus!: TypedEventBus;
  private unsubscribers: Array<() => void> = [];

  private classId: CharacterClassId = 'warrior';
  private enemyId: EnemyTypeId = 'slime';
  private enemyHp = 50;
  private enemyMaxHp = 50;

  private backdrop!: Phaser.GameObjects.Graphics;
  private heroSprite!: Phaser.GameObjects.Sprite;
  private heroShadow!: Phaser.GameObjects.Image;
  private enemySprite!: Phaser.GameObjects.Sprite;
  private enemyShadow!: Phaser.GameObjects.Image;
  private enemyHpBg!: Phaser.GameObjects.Rectangle;
  private enemyHpFill!: Phaser.GameObjects.Rectangle;
  private enemyHpLabel!: Phaser.GameObjects.Text;

  private heroBaseX = 0;
  private heroBaseY = 0;
  private enemyBaseX = 0;
  private enemyBaseY = 0;
  private enemyBarWidth = 104;

  constructor() {
    super({ key: 'BattleScene' });
  }

  init(data: BattleSceneInitData): void {
    this.classId = data?.classId ?? 'warrior';
    this.enemyId = data?.enemyId ?? 'slime';
    this.enemyHp = data?.enemyHp ?? ENEMY_DEFINITIONS[this.enemyId].maxHp;
    this.enemyMaxHp = data?.enemyMaxHp ?? ENEMY_DEFINITIONS[this.enemyId].maxHp;
  }

  create(): void {
    this.eventBus = this.registry.get('eventBus') as TypedEventBus;
    this.cameras.main.setRoundPixels(true);

    this.backdrop = this.add.graphics().setDepth(0);
    this.createActors();
    this.layoutArena(this.scale.width, this.scale.height);
    this.spawnAmbientMotes();
    this.bindEvents();

    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);

    this.cameras.main.fadeIn(220, 8, 22, 16);
    this.eventBus.emit('scene:ready', { scene: 'BattleScene' });
  }

  private createActors(): void {
    const heroKey = ASSET_MANIFEST.heroes[this.classId].key;
    const enemyKey = ASSET_MANIFEST.enemies[this.enemyId].key;
    const isBoss = ENEMY_DEFINITIONS[this.enemyId].isBoss;

    this.heroShadow = this.add.image(0, 0, ASSET_MANIFEST.tiles.shadow).setDepth(10);
    this.heroSprite = this.add.sprite(0, 0, heroKey, 0).setDepth(12);
    this.heroSprite.play(`${heroKey}_idle`);

    this.enemyShadow = this.add.image(0, 0, ASSET_MANIFEST.tiles.shadow).setDepth(10);
    this.enemySprite = this.add.sprite(0, 0, enemyKey, 0).setDepth(12);
    this.enemySprite.play(`${enemyKey}_idle`);

    this.enemyBarWidth = isBoss ? 130 : 96;
    this.enemyHpBg = this.add
      .rectangle(0, 0, this.enemyBarWidth + 4, 12, 0x0f172a, 0.92)
      .setStrokeStyle(1, 0x475569)
      .setDepth(20);
    this.enemyHpFill = this.add
      .rectangle(0, 0, this.enemyBarWidth, 8, isBoss ? 0xef4444 : 0x22c55e, 1)
      .setOrigin(0, 0.5)
      .setDepth(21);
    this.enemyHpLabel = this.add
      .text(0, 0, `${ENEMY_DEFINITIONS[this.enemyId].name}  ${this.enemyHp}/${this.enemyMaxHp}`, {
        fontFamily: 'monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: '#0f172a',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(22);
  }

  private layoutArena(width: number, height: number): void {
    const isCompactLandscape = height < 460;
    const isNarrow = width < 560;

    // Keep the battle arena in the top ~40-44% of the screen so the React question overlay never blocks characters!
    const arenaGroundY = isCompactLandscape ? Math.round(height * 0.34) : Math.round(height * 0.31);
    const spriteScale = isCompactLandscape ? 2.4 : isNarrow ? 2.8 : 3.6;
    const isBoss = ENEMY_DEFINITIONS[this.enemyId].isBoss;
    const enemyScale = isBoss ? spriteScale * 0.92 : spriteScale;

    this.heroBaseX = Math.round(width * (isNarrow ? 0.25 : 0.3));
    this.heroBaseY = arenaGroundY;
    this.enemyBaseX = Math.round(width * (isNarrow ? 0.75 : 0.7));
    this.enemyBaseY = arenaGroundY - (isBoss ? 10 : 0);

    // Draw rich illustrated pixel-style forest clearing backdrop
    this.backdrop.clear();
    // Sky / forest twilight canopy gradient bands
    this.backdrop.fillStyle(0x0c241c, 1);
    this.backdrop.fillRect(0, 0, width, height);
    this.backdrop.fillStyle(0x123828, 1);
    this.backdrop.fillRect(0, 0, width, arenaGroundY + 34);
    this.backdrop.fillStyle(0x194d36, 1);
    this.backdrop.fillRect(0, Math.round(arenaGroundY * 0.28), width, Math.round(arenaGroundY * 0.72));

    // Distant silhouette pine trees
    this.backdrop.fillStyle(0x0d3022, 1);
    const treeStep = Math.max(44, Math.round(width / 16));
    for (let x = -10; x < width + treeStep; x += treeStep) {
      const h = 50 + ((x * 13) % 36);
      this.backdrop.fillTriangle(
        x,
        arenaGroundY + 14,
        x + treeStep * 0.55,
        arenaGroundY - h,
        x + treeStep * 1.1,
        arenaGroundY + 14
      );
    }

    // Dappled sunlight shafts
    this.backdrop.fillStyle(0xfef08a, 0.06);
    this.backdrop.fillTriangle(
      width * 0.2,
      0,
      width * 0.36,
      0,
      width * 0.5,
      arenaGroundY + 55
    );
    this.backdrop.fillTriangle(
      width * 0.58,
      0,
      width * 0.72,
      0,
      width * 0.85,
      arenaGroundY + 55
    );

    // Battle clearing meadow floor
    this.backdrop.fillStyle(0x215e38, 1);
    this.backdrop.fillEllipse(width / 2, arenaGroundY + 26, width * 0.88, 108);
    this.backdrop.fillStyle(0x2c7846, 1);
    this.backdrop.fillEllipse(width / 2, arenaGroundY + 22, width * 0.72, 74);

    // Lower subtle dark vignette where the React battle UI sits
    this.backdrop.fillStyle(0x06130e, 0.88);
    this.backdrop.fillRect(0, arenaGroundY + 56, width, Math.max(0, height - (arenaGroundY + 56)));

    // Position actors
    this.heroSprite.setPosition(this.heroBaseX, this.heroBaseY).setScale(spriteScale);
    this.heroShadow
      .setPosition(this.heroBaseX, this.heroBaseY + 14 * spriteScale)
      .setScale(spriteScale * 0.9, spriteScale * 0.65);

    this.enemySprite.setPosition(this.enemyBaseX, this.enemyBaseY).setScale(enemyScale);
    this.enemyShadow
      .setPosition(this.enemyBaseX, this.enemyBaseY + (isBoss ? 20 : 14) * enemyScale)
      .setScale(enemyScale * (isBoss ? 1.3 : 0.9), enemyScale * 0.65);

    // Enemy overhead HP bar
    const barY = this.enemyBaseY - (isBoss ? 30 : 22) * enemyScale;
    this.enemyHpBg.setPosition(this.enemyBaseX, barY);
    this.enemyHpFill.setPosition(this.enemyBaseX - this.enemyBarWidth / 2, barY);
    this.enemyHpLabel.setPosition(this.enemyBaseX, barY - 16);
    this.updateEnemyHpBar(this.enemyHp, this.enemyMaxHp, false);
  }

  private spawnAmbientMotes(): void {
    for (let i = 0; i < 14; i += 1) {
      const mx = Phaser.Math.Between(30, Math.max(120, this.scale.width - 30));
      const my = Phaser.Math.Between(24, Math.max(80, Math.round(this.scale.height * 0.42)));
      const mote = this.add.circle(mx, my, 2, 0xfef08a, 0.55).setDepth(6);
      this.tweens.add({
        targets: mote,
        y: my - Phaser.Math.Between(12, 28),
        alpha: { from: 0.15, to: 0.75 },
        duration: Phaser.Math.Between(1800, 3400),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.backdrop || !this.heroSprite) return;
    this.layoutArena(gameSize.width, gameSize.height);
  }

  private updateEnemyHpBar(hp: number, maxHp: number, animate: boolean): void {
    this.enemyHp = hp;
    this.enemyMaxHp = maxHp;
    const ratio = Math.max(0, Math.min(1, maxHp > 0 ? hp / maxHp : 0));
    const targetWidth = Math.round(this.enemyBarWidth * ratio);
    this.enemyHpLabel.setText(
      `${ENEMY_DEFINITIONS[this.enemyId].name}  ${Math.max(0, hp)}/${maxHp}`
    );

    if (animate) {
      this.tweens.add({
        targets: this.enemyHpFill,
        width: targetWidth,
        duration: 280,
        ease: 'Quad.easeOut',
      });
    } else {
      this.enemyHpFill.width = targetWidth;
    }
  }

  private spawnFloatingDamage(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize: number
  ): void {
    const dmgText = this.add
      .text(x, y, text, {
        fontFamily: 'monospace',
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color,
        stroke: '#0f172a',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(60)
      .setScale(0.6);

    this.tweens.add({
      targets: dmgText,
      y: y - 54,
      scale: 1.15,
      alpha: { from: 1, to: 0 },
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => dmgText.destroy(),
    });
  }

  private spawnBurst(x: number, y: number, textureKey: string, count: number, tint?: number): void {
    for (let i = 0; i < count; i += 1) {
      const p = this.add.image(x, y, textureKey).setDepth(45);
      if (tint !== undefined) p.setTint(tint);
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const dist = Phaser.Math.Between(28, 86);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scale: { from: 1.3, to: 0.2 },
        rotation: Phaser.Math.FloatBetween(-2, 2),
        duration: Phaser.Math.Between(380, 620),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private playSpecialAbilityVfx(classId: CharacterClassId): void {
    const ex = this.enemyBaseX;
    const ey = this.enemyBaseY;

    if (classId === 'warrior') {
      // Power Slash: giant crimson crescent slash + sparks
      const slash = this.add
        .image(ex, ey, ASSET_MANIFEST.tiles.particleSlash)
        .setScale(2.8)
        .setDepth(50)
        .setAlpha(0.95);
      this.tweens.add({
        targets: slash,
        scale: 4.2,
        angle: 35,
        alpha: 0,
        duration: 420,
        onComplete: () => slash.destroy(),
      });
      this.spawnBurst(ex, ey, ASSET_MANIFEST.tiles.particleStar, 16, 0xef4444);
    } else if (classId === 'mage') {
      // Fireball: blazing projectile flying from hero to enemy
      const orb = this.add
        .image(this.heroBaseX + 26, this.heroBaseY - 8, ASSET_MANIFEST.tiles.particleFire)
        .setScale(2.2)
        .setDepth(50);
      this.tweens.add({
        targets: orb,
        x: ex,
        y: ey,
        scale: 3.4,
        duration: 280,
        ease: 'Quad.easeIn',
        onComplete: () => {
          orb.destroy();
          this.spawnBurst(ex, ey, ASSET_MANIFEST.tiles.particleFire, 14);
          this.spawnBurst(ex, ey, ASSET_MANIFEST.tiles.particleStar, 12, 0xfacc15);
        },
      });
    } else if (classId === 'archer') {
      // Arrow Storm: 7 diagonal emerald arrows raining onto the enemy
      for (let i = 0; i < 7; i += 1) {
        const startX = ex - 120 + i * 24;
        const startY = ey - 140 - (i % 3) * 18;
        const arrow = this.add
          .image(startX, startY, ASSET_MANIFEST.tiles.particleArrow)
          .setScale(2)
          .setAngle(45)
          .setDepth(50);
        this.tweens.add({
          targets: arrow,
          x: ex + Phaser.Math.Between(-24, 24),
          y: ey + Phaser.Math.Between(-16, 16),
          delay: i * 45,
          duration: 220,
          onComplete: () => {
            arrow.destroy();
            if (i === 6) {
              this.spawnBurst(ex, ey, ASSET_MANIFEST.tiles.particleStar, 14, 0x34d399);
            }
          },
        });
      }
    } else {
      // Knight Holy Strike: radiant gold pillar descends on enemy + healing aura on knight
      const beam = this.add
        .image(ex, ey - 100, ASSET_MANIFEST.tiles.particleHoly)
        .setScale(2.8, 3.6)
        .setDepth(50)
        .setAlpha(0.95);
      this.tweens.add({
        targets: beam,
        y: ey,
        alpha: 0,
        scaleX: 4,
        duration: 500,
        onComplete: () => beam.destroy(),
      });
      this.spawnBurst(ex, ey, ASSET_MANIFEST.tiles.particleStar, 16, 0xfacc15);
      this.spawnBurst(this.heroBaseX, this.heroBaseY, ASSET_MANIFEST.tiles.particleStar, 8, 0x4ade80);
    }
  }

  private bindEvents(): void {
    this.unsubscribers.push(
      this.eventBus.on('battle:play_action', (payload) => {
        const heroKey = ASSET_MANIFEST.heroes[this.classId].key;
        const enemyKey = ASSET_MANIFEST.enemies[this.enemyId].key;

        if (payload.actor === 'player') {
          this.heroSprite.play(`${heroKey}_attack`);
          const lungeDist = this.classId === 'mage' || this.classId === 'archer' ? 28 : 74;

          this.tweens.add({
            targets: this.heroSprite,
            x: this.heroBaseX + lungeDist,
            duration: 150,
            yoyo: true,
            ease: 'Quad.easeOut',
            onYoyo: () => {
              // Impact frame
              this.enemySprite.play(`${enemyKey}_hurt`);
              this.enemySprite.setTintFill(0xffffff);
              this.time.delayedCall(120, () => {
                if (this.enemySprite?.active) this.enemySprite.clearTint();
              });

              const shakeIntensity =
                payload.attackType === 'special'
                  ? 0.016
                  : payload.attackType === 'crit'
                    ? 0.012
                    : 0.006;
              this.cameras.main.shake(220, shakeIntensity);

              if (payload.attackType === 'special') {
                this.cameras.main.flash(180, 255, 235, 160);
                this.playSpecialAbilityVfx(payload.playerClassId);
                this.spawnFloatingDamage(
                  this.enemyBaseX,
                  this.enemyBaseY - 40,
                  `${payload.label}\n-${payload.damage}!`,
                  '#fde047',
                  18
                );
              } else if (payload.attackType === 'crit') {
                this.spawnBurst(this.enemyBaseX, this.enemyBaseY, ASSET_MANIFEST.tiles.particleStar, 14, 0xf59e0b);
                this.spawnFloatingDamage(
                  this.enemyBaseX,
                  this.enemyBaseY - 36,
                  `CRIT -${payload.damage}!`,
                  '#fbbf24',
                  20
                );
              } else if (payload.attackType === 'fast') {
                this.spawnBurst(this.enemyBaseX, this.enemyBaseY, ASSET_MANIFEST.tiles.particleDot, 10, 0x38bdf8);
                this.spawnFloatingDamage(
                  this.enemyBaseX,
                  this.enemyBaseY - 34,
                  `-${payload.damage} FAST`,
                  '#7dd3fc',
                  17
                );
              } else {
                this.spawnBurst(this.enemyBaseX, this.enemyBaseY, ASSET_MANIFEST.tiles.particleDot, 8, 0xf8fafc);
                this.spawnFloatingDamage(
                  this.enemyBaseX,
                  this.enemyBaseY - 32,
                  `-${payload.damage}`,
                  '#ffffff',
                  18
                );
              }

              this.updateEnemyHpBar(payload.enemyHp, payload.enemyMaxHp, true);

              if (payload.enemyHp <= 0) {
                this.tweens.add({
                  targets: [this.enemySprite, this.enemyShadow],
                  alpha: 0,
                  y: this.enemyBaseY + 24,
                  duration: 420,
                });
              } else {
                this.time.delayedCall(340, () => {
                  if (this.enemySprite?.active) this.enemySprite.play(`${enemyKey}_idle`, true);
                });
              }
            },
            onComplete: () => {
              if (this.heroSprite?.active) this.heroSprite.play(`${heroKey}_idle`, true);
              this.eventBus.emit('battle:vfx_done', { attackType: payload.attackType });
            },
          });
        } else {
          // Enemy counter-attack
          this.enemySprite.play(`${enemyKey}_attack`);
          this.tweens.add({
            targets: this.enemySprite,
            x: this.enemyBaseX - 68,
            duration: 170,
            yoyo: true,
            ease: 'Quad.easeOut',
            onYoyo: () => {
              this.heroSprite.play(`${heroKey}_hurt`);
              this.heroSprite.setTintFill(0xff6b6b);
              this.time.delayedCall(140, () => {
                if (this.heroSprite?.active) this.heroSprite.clearTint();
              });
              this.cameras.main.shake(240, 0.011);
              this.spawnBurst(this.heroBaseX, this.heroBaseY, ASSET_MANIFEST.tiles.particleDot, 10, 0xef4444);
              this.spawnFloatingDamage(
                this.heroBaseX,
                this.heroBaseY - 32,
                `-${payload.damage}`,
                '#f87171',
                19
              );
              this.time.delayedCall(340, () => {
                if (this.heroSprite?.active) this.heroSprite.play(`${heroKey}_idle`, true);
              });
            },
            onComplete: () => {
              if (this.enemySprite?.active) this.enemySprite.play(`${enemyKey}_idle`, true);
              this.eventBus.emit('battle:vfx_done', { attackType: 'enemy' });
            },
          });
        }
      })
    );
  }

  private cleanup(): void {
    this.scale.off('resize', this.handleResize, this);
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
  }
}
