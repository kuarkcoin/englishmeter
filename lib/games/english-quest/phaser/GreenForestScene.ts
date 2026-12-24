'use client';

import Phaser from 'phaser';
import { ASSET_MANIFEST } from '../assetManifest';
import {
  ENEMY_DEFINITIONS,
  MAP_CONFIG,
  NORMAL_ENEMY_TYPES,
  TREASURE_CHEST_REWARD,
} from '../balanceConfig';
import type { TypedEventBus } from '../eventBus';
import type {
  CharacterClassId,
  DialoguePayload,
  EnemyTypeId,
  MinimapEntity,
  WorldProgress,
} from '../types';

interface WorldEnemyActor {
  instanceId: string;
  enemyId: EnemyTypeId;
  sprite: Phaser.Physics.Arcade.Sprite;
  shadow: Phaser.GameObjects.Image;
  hpBarBg: Phaser.GameObjects.Rectangle;
  hpBarFill: Phaser.GameObjects.Rectangle;
  nameText: Phaser.GameObjects.Text;
  respawnText: Phaser.GameObjects.Text;
  spawnX: number;
  spawnY: number;
  patrolRadiusPx: number;
  patrolAngle: number;
  patrolSpeed: number;
  alive: boolean;
  respawnAt: number | null;
}

export class GreenForestScene extends Phaser.Scene {
  private eventBus!: TypedEventBus;
  private unsubscribers: Array<() => void> = [];

  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow!: Phaser.GameObjects.Image;
  private playerClassId: CharacterClassId = 'warrior';
  private worldProgress!: WorldProgress;

  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private bossBarrierSprite: Phaser.Physics.Arcade.Image | null = null;
  private bossBarrierCollider: Phaser.Physics.Arcade.Collider | null = null;

  private npcSprite!: Phaser.GameObjects.Sprite;
  private npcBadge!: Phaser.GameObjects.Text;
  private chestSprite!: Phaser.GameObjects.Sprite;
  private chestBadge!: Phaser.GameObjects.Text;
  private chestGlow!: Phaser.GameObjects.Arc;

  private enemies: WorldEnemyActor[] = [];

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
  };
  private joystickVector = { vx: 0, vy: 0 };

  private movementLocked = true;
  private encounterCooldownUntil = 0;
  private lastBossNoticeAt = 0;
  private lastMinimapEmitAt = 0;
  private lastMoveSaveAt = 0;
  private lastHintKey = '';

  private worldWidthPx = MAP_CONFIG.widthTiles * MAP_CONFIG.tileSize;
  private worldHeightPx = MAP_CONFIG.heightTiles * MAP_CONFIG.tileSize;

  constructor() {
    super({ key: 'GreenForestScene' });
  }

  create(): void {
    this.eventBus = this.registry.get('eventBus') as TypedEventBus;
    const initialClass = (this.registry.get('initialClassId') as CharacterClassId) || 'warrior';
    const initialWorld = this.registry.get('initialWorld') as WorldProgress | undefined;

    this.playerClassId = initialClass;
    this.worldProgress = initialWorld ?? {
      worldId: 'green-forest',
      npcTalked: false,
      chestOpened: false,
      defeatedEnemyTypes: [],
      totalKills: 0,
      bossUnlocked: false,
      bossDefeated: false,
      worldCompleted: false,
      playerPos: {
        x: MAP_CONFIG.spawnTile.x * MAP_CONFIG.tileSize + 16,
        y: MAP_CONFIG.spawnTile.y * MAP_CONFIG.tileSize + 16,
      },
    };
    this.movementLocked = Boolean(this.registry.get('initialMovementLocked') ?? true);

    this.physics.world.setBounds(0, 0, this.worldWidthPx, this.worldHeightPx);
    this.cameras.main.setBounds(0, 0, this.worldWidthPx, this.worldHeightPx);
    this.cameras.main.setRoundPixels(true);
    this.cameras.main.setZoom(this.computeCameraZoom(this.scale.width, this.scale.height));

    this.obstacles = this.physics.add.staticGroup();

    this.buildTerrainAndDecor();
    this.buildNpcAndChest();
    this.buildBossGate();
    this.buildPlayer();
    this.buildEnemies();
    this.setupControls();
    this.bindEvents();

    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);

    this.eventBus.emit('scene:ready', { scene: 'GreenForestScene' });
    this.emitMinimap(true);
  }

  private computeCameraZoom(width: number, height: number): number {
    const minDim = Math.min(width, height);
    if (minDim < 440) return 1.15;
    if (minDim < 680) return 1.35;
    return 1.55;
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.cameras?.main) return;
    this.cameras.main.setZoom(this.computeCameraZoom(gameSize.width, gameSize.height));
  }

  private isPathTile(tx: number, ty: number): boolean {
    // Horizontal main road near forest entrance -> chest alcove
    if (ty >= 18 && ty <= 19 && tx >= 5 && tx <= 29) return true;
    // Vertical spine from main road up to Boss Gate & Boss Clearing
    if (tx >= 17 && tx <= 19 && ty >= 5 && ty <= 19) return true;
    // Branch west to Wolf Hollow
    if (ty >= 11 && ty <= 12 && tx >= 7 && tx <= 18) return true;
    // Branch east to Goblin Camp
    if (ty >= 14 && ty <= 15 && tx >= 18 && tx <= 25) return true;
    // Boss clearing plaza
    if (tx >= 15 && tx <= 21 && ty >= 4 && ty <= 7) return true;
    return false;
  }

  private isWaterTile(tx: number, ty: number): boolean {
    // Scenic forest pond on southwest
    if (tx >= 2 && tx <= 5 && ty >= 13 && ty <= 15) return true;
    // Eastern forest brook
    if (tx >= 31 && tx <= 33 && ty >= 12 && ty <= 15) return true;
    return false;
  }

  private buildTerrainAndDecor(): void {
    const ts = MAP_CONFIG.tileSize;
    const cols = MAP_CONFIG.widthTiles;
    const rows = MAP_CONFIG.heightTiles;

    for (let ty = 0; ty < rows; ty += 1) {
      for (let tx = 0; tx < cols; tx += 1) {
        const px = tx * ts + ts / 2;
        const py = ty * ts + ts / 2;

        if (this.isWaterTile(tx, ty)) {
          const water = this.add.sprite(px, py, ASSET_MANIFEST.props.water.key).setDepth(1);
          water.play('water_shimmer');
          const collider = this.obstacles.create(px, py, ASSET_MANIFEST.tiles.particleDot) as Phaser.Physics.Arcade.Image;
          collider.setVisible(false);
          collider.setDisplaySize(ts, ts);
          collider.refreshBody();
          continue;
        }

        if (this.isPathTile(tx, ty)) {
          this.add.image(px, py, ASSET_MANIFEST.tiles.path).setDepth(1);
        } else {
          const hash = (tx * 37 + ty * 17) % 13;
          const tileKey =
            hash === 0
              ? ASSET_MANIFEST.tiles.grassFlower
              : hash % 2 === 0
                ? ASSET_MANIFEST.tiles.grass1
                : ASSET_MANIFEST.tiles.grass2;
          this.add.image(px, py, tileKey).setDepth(1);

          // Scattered animated swaying grass tufts
          if (hash === 3 || hash === 9) {
            const tuft = this.add
              .sprite(px + ((tx % 3) - 1) * 5, py + ((ty % 3) - 1) * 4, ASSET_MANIFEST.props.grassTuft.key)
              .setDepth(2);
            tuft.play('grass_sway');
          }
        }
      }
    }

    // Perimeter trees & boss sanctuary tree wall
    const treePositions: Array<{ tx: number; ty: number }> = [];
    for (let tx = 0; tx < cols; tx += 2) {
      treePositions.push({ tx, ty: 0 });
      treePositions.push({ tx, ty: rows - 1 });
    }
    for (let ty = 1; ty < rows - 1; ty += 2) {
      treePositions.push({ tx: 0, ty });
      treePositions.push({ tx: cols - 1, ty });
    }

    // Sanctuary divider wall along y = 9 (leave gap at tx 17..19 for the Runic Gate)
    for (let tx = 2; tx < cols - 2; tx += 2) {
      if (tx >= 15 && tx <= 21) continue;
      treePositions.push({ tx, ty: 9 });
    }

    // Scenic interior tree groves (kept clear of roads, spawn, NPC, chest, enemies)
    const groveCoords = [
      [3, 4], [6, 3], [10, 4], [12, 6],
      [24, 4], [27, 3], [30, 5], [32, 7],
      [3, 22], [8, 23], [14, 22], [22, 23], [27, 22], [32, 22],
      [12, 13], [21, 12], [28, 13], [6, 17],
    ];
    for (const [tx, ty] of groveCoords) {
      treePositions.push({ tx, ty });
    }

    for (const { tx, ty } of treePositions) {
      const x = tx * ts + ts / 2;
      const y = ty * ts + ts / 2;
      this.add.image(x, y + 18, ASSET_MANIFEST.tiles.shadow).setScale(1.4, 1.1).setDepth(3);
      const tree = this.add.image(x, y, ASSET_MANIFEST.tiles.tree).setDepth(y + 16);
      // Subtle breeze canopy sway
      this.tweens.add({
        targets: tree,
        angle: { from: -1.4, to: 1.4 },
        duration: 2400 + ((tx * 97 + ty * 43) % 1200),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      const trunk = this.obstacles.create(x, y + 14, ASSET_MANIFEST.tiles.particleDot) as Phaser.Physics.Arcade.Image;
      trunk.setVisible(false);
      trunk.setDisplaySize(24, 20);
      trunk.refreshBody();
    }

    // Mossy boulders & berry bushes with collisions
    const rocks = [
      [14, 10], [22, 10], [10, 15], [27, 17], [13, 6], [23, 6], [4, 19],
    ];
    for (const [tx, ty] of rocks) {
      const x = tx * ts + ts / 2;
      const y = ty * ts + ts / 2;
      this.add.image(x, y + 10, ASSET_MANIFEST.tiles.shadow).setScale(0.95, 0.8).setDepth(3);
      const rock = this.obstacles.create(x, y, ASSET_MANIFEST.tiles.rock) as Phaser.Physics.Arcade.Image;
      rock.setDepth(y);
      rock.setBodySize(24, 18);
      rock.setOffset(4, 10);
    }

    const bushes = [
      [8, 17], [12, 20], [20, 17], [26, 20], [15, 7], [21, 7],
    ];
    for (const [tx, ty] of bushes) {
      const x = tx * ts + ts / 2;
      const y = ty * ts + ts / 2;
      this.add.image(x, y, ASSET_MANIFEST.tiles.bush).setDepth(y);
    }

    // Ambient floating golden fireflies across Green Forest
    for (let i = 0; i < 20; i += 1) {
      const fx = Phaser.Math.Between(80, this.worldWidthPx - 80);
      const fy = Phaser.Math.Between(80, this.worldHeightPx - 80);
      const firefly = this.add
        .circle(fx, fy, 2, 0xfef08a, 0.75)
        .setDepth(950);
      this.tweens.add({
        targets: firefly,
        x: fx + Phaser.Math.Between(-24, 24),
        y: fy + Phaser.Math.Between(-20, 20),
        alpha: { from: 0.2, to: 0.9 },
        duration: Phaser.Math.Between(2200, 4200),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private buildNpcAndChest(): void {
    const ts = MAP_CONFIG.tileSize;

    // 1. Elder Rowan (NPC)
    const npcX = MAP_CONFIG.npcTile.x * ts + ts / 2;
    const npcY = MAP_CONFIG.npcTile.y * ts + ts / 2;
    this.add.image(npcX, npcY + 13, ASSET_MANIFEST.tiles.shadow).setDepth(npcY - 1);
    this.npcSprite = this.add
      .sprite(npcX, npcY, ASSET_MANIFEST.props.npcElder.key)
      .setDepth(npcY);
    this.npcSprite.play('npc_elder_idle');

    // Solid base collider under NPC
    const npcBody = this.obstacles.create(npcX, npcY + 4, ASSET_MANIFEST.tiles.particleDot) as Phaser.Physics.Arcade.Image;
    npcBody.setVisible(false);
    npcBody.setDisplaySize(22, 18);
    npcBody.refreshBody();

    this.add
      .text(npcX, npcY - 24, 'Elder Rowan', {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ecfdf5',
        backgroundColor: 'rgba(6, 78, 59, 0.85)',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(900);

    this.npcBadge = this.add
      .text(npcX, npcY - 40, this.worldProgress.npcTalked ? '[E] Talk' : '! [E] Quest', {
        fontFamily: 'monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(910);

    this.tweens.add({
      targets: this.npcBadge,
      y: npcY - 45,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 2. Treasure Chest
    const chestX = MAP_CONFIG.chestTile.x * ts + ts / 2;
    const chestY = MAP_CONFIG.chestTile.y * ts + ts / 2;
    this.add.image(chestX, chestY + 12, ASSET_MANIFEST.tiles.shadow).setDepth(chestY - 1);
    this.chestGlow = this.add
      .circle(chestX, chestY, 20, 0xfacc15, this.worldProgress.chestOpened ? 0 : 0.22)
      .setDepth(chestY - 2);
    if (!this.worldProgress.chestOpened) {
      this.tweens.add({
        targets: this.chestGlow,
        scale: { from: 0.9, to: 1.25 },
        alpha: { from: 0.14, to: 0.32 },
        duration: 1100,
        yoyo: true,
        repeat: -1,
      });
    }

    this.chestSprite = this.add
      .sprite(
        chestX,
        chestY,
        ASSET_MANIFEST.props.chest.key,
        this.worldProgress.chestOpened ? 1 : 0
      )
      .setDepth(chestY);

    const chestBody = this.obstacles.create(chestX, chestY + 4, ASSET_MANIFEST.tiles.particleDot) as Phaser.Physics.Arcade.Image;
    chestBody.setVisible(false);
    chestBody.setDisplaySize(24, 18);
    chestBody.refreshBody();

    this.chestBadge = this.add
      .text(chestX, chestY - 28, '[E] Open Chest', {
        fontFamily: 'monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fde047',
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(910)
      .setVisible(!this.worldProgress.chestOpened);

    this.tweens.add({
      targets: this.chestBadge,
      y: chestY - 33,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private buildBossGate(): void {
    const ts = MAP_CONFIG.tileSize;
    const gateX = MAP_CONFIG.bossGateTile.x * ts + ts / 2;
    const gateY = MAP_CONFIG.bossGateTile.y * ts + ts / 2;

    // Two stone rune pillars flanking the northern path
    const leftPillar = this.obstacles.create(
      gateX - 52,
      gateY,
      ASSET_MANIFEST.tiles.gatePillar
    ) as Phaser.Physics.Arcade.Image;
    leftPillar.setDepth(gateY + 8);
    leftPillar.setBodySize(24, 28);
    leftPillar.setOffset(4, 18);

    const rightPillar = this.obstacles.create(
      gateX + 52,
      gateY,
      ASSET_MANIFEST.tiles.gatePillar
    ) as Phaser.Physics.Arcade.Image;
    rightPillar.setDepth(gateY + 8);
    rightPillar.setBodySize(24, 28);
    rightPillar.setOffset(4, 18);

    if (!this.worldProgress.bossUnlocked) {
      this.bossBarrierSprite = this.physics.add.staticImage(
        gateX,
        gateY + 6,
        ASSET_MANIFEST.tiles.gateBarrier
      );
      this.bossBarrierSprite.setDepth(gateY + 12);
      this.bossBarrierSprite.refreshBody();
      this.tweens.add({
        targets: this.bossBarrierSprite,
        alpha: { from: 0.65, to: 1 },
        duration: 650,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  private unlockBossGateVisuals(): void {
    if (!this.bossBarrierSprite) return;
    const bx = this.bossBarrierSprite.x;
    const by = this.bossBarrierSprite.y;

    // Golden shatter burst
    for (let i = 0; i < 16; i += 1) {
      const spark = this.add.image(bx, by, ASSET_MANIFEST.tiles.particleStar).setDepth(960);
      const angle = (Math.PI * 2 * i) / 16;
      const dist = Phaser.Math.Between(24, 64);
      this.tweens.add({
        targets: spark,
        x: bx + Math.cos(angle) * dist,
        y: by + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 650,
        onComplete: () => spark.destroy(),
      });
    }

    if (this.bossBarrierCollider) {
      this.bossBarrierCollider.destroy();
      this.bossBarrierCollider = null;
    }
    this.bossBarrierSprite.destroy();
    this.bossBarrierSprite = null;
  }

  private buildPlayer(): void {
    const heroKey = ASSET_MANIFEST.heroes[this.playerClassId].key;
    const px = this.worldProgress.playerPos.x;
    const py = this.worldProgress.playerPos.y;

    this.playerShadow = this.add.image(px, py + 13, ASSET_MANIFEST.tiles.shadow).setDepth(py - 1);
    this.player = this.physics.add.sprite(px, py, heroKey, 0);
    this.player.setCollideWorldBounds(true);
    this.player.setBodySize(18, 14);
    this.player.setOffset(7, 16);
    this.player.setDepth(py);
    this.player.play(`${heroKey}_idle`);

    this.physics.add.collider(this.player, this.obstacles);

    if (this.bossBarrierSprite) {
      this.bossBarrierCollider = this.physics.add.collider(
        this.player,
        this.bossBarrierSprite,
        () => {
          const now = this.time.now;
          if (now - this.lastBossNoticeAt < 1800) return;
          this.lastBossNoticeAt = now;
          const missing = NORMAL_ENEMY_TYPES.filter(
            (t) => !this.worldProgress.defeatedEnemyTypes.includes(t)
          );
          this.eventBus.emit('boss:locked_notice', {
            remaining: missing.length,
            missingNames: missing.map((m) => ENEMY_DEFINITIONS[m].name),
          });
        }
      );
    }

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
  }

  private buildEnemies(): void {
    const ts = MAP_CONFIG.tileSize;
    const enemyOrder: EnemyTypeId[] = ['slime', 'goblin', 'wolf', 'forest_orc'];

    for (const enemyId of enemyOrder) {
      const def = ENEMY_DEFINITIONS[enemyId];
      const spawnX = def.spawnTile.x * ts + ts / 2;
      const spawnY = def.spawnTile.y * ts + ts / 2;
      const spriteKey = ASSET_MANIFEST.enemies[enemyId].key;

      const shadow = this.add
        .image(spawnX, spawnY + (def.isBoss ? 19 : 13), ASSET_MANIFEST.tiles.shadow)
        .setScale(def.isBoss ? 1.45 : 1, def.isBoss ? 1.2 : 1)
        .setDepth(spawnY - 1);

      const sprite = this.physics.add.sprite(spawnX, spawnY, spriteKey, 0);
      sprite.setImmovable(true);
      sprite.setDepth(spawnY);
      sprite.play(`${spriteKey}_idle`);
      if (def.isBoss) {
        sprite.setBodySize(34, 26);
        sprite.setOffset(7, 18);
      } else {
        sprite.setBodySize(22, 18);
        sprite.setOffset(5, 10);
      }

      const barW = def.isBoss ? 52 : 34;
      const barYOffset = def.isBoss ? 32 : 22;
      const hpBarBg = this.add
        .rectangle(spawnX, spawnY - barYOffset, barW + 2, 6, 0x0f172a, 0.9)
        .setDepth(900);
      const hpBarFill = this.add
        .rectangle(spawnX, spawnY - barYOffset, barW, 4, def.isBoss ? 0xef4444 : 0x22c55e, 1)
        .setDepth(901);

      const nameText = this.add
        .text(
          spawnX,
          spawnY - barYOffset - 10,
          def.isBoss ? `BOSS: ${def.name}` : def.name,
          {
            fontFamily: 'monospace',
            fontSize: '9px',
            fontStyle: 'bold',
            color: def.isBoss ? '#fca5a5' : '#f8fafc',
            backgroundColor: 'rgba(15, 23, 42, 0.78)',
            padding: { x: 3, y: 1 },
          }
        )
        .setOrigin(0.5)
        .setDepth(902);

      const respawnText = this.add
        .text(spawnX, spawnY, '', {
          fontFamily: 'monospace',
          fontSize: '9px',
          color: '#cbd5e1',
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(890)
        .setVisible(false);

      const isAlreadyDefeatedBoss = def.isBoss && this.worldProgress.bossDefeated;
      const actor: WorldEnemyActor = {
        instanceId: `enemy_${enemyId}_1`,
        enemyId,
        sprite,
        shadow,
        hpBarBg,
        hpBarFill,
        nameText,
        respawnText,
        spawnX,
        spawnY,
        patrolRadiusPx: def.patrolRadius * ts,
        patrolAngle: Math.random() * Math.PI * 2,
        patrolSpeed: def.isBoss ? 0.5 : 0.85,
        alive: !isAlreadyDefeatedBoss,
        respawnAt: null,
      };

      if (isAlreadyDefeatedBoss) {
        this.setEnemyVisibility(actor, false);
      }

      this.enemies.push(actor);
    }
  }

  private setEnemyVisibility(actor: WorldEnemyActor, visible: boolean): void {
    actor.sprite.setVisible(visible);
    actor.sprite.setActive(visible);
    if (actor.sprite.body) {
      actor.sprite.body.enable = visible;
    }
    actor.shadow.setVisible(visible);
    actor.hpBarBg.setVisible(visible);
    actor.hpBarFill.setVisible(visible);
    actor.nameText.setVisible(visible);
  }

  private setupControls(): void {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
    };
  }

  private bindEvents(): void {
    this.unsubscribers.push(
      this.eventBus.on('world:sync', ({ world, classId }) => {
        this.worldProgress = world;
        if (classId !== this.playerClassId) {
          this.playerClassId = classId;
          const heroKey = ASSET_MANIFEST.heroes[classId].key;
          this.player.setTexture(heroKey, 0);
          this.player.play(`${heroKey}_idle`);
        }
        if (world.chestOpened) {
          this.chestSprite.setFrame(1);
          this.chestGlow.setAlpha(0);
          this.chestBadge.setVisible(false);
        } else {
          this.chestSprite.setFrame(0);
          this.chestGlow.setAlpha(0.22);
          this.chestBadge.setVisible(true);
        }
        this.npcBadge.setText(world.npcTalked ? '[E] Talk' : '! [E] Quest');
        if (world.bossUnlocked) {
          this.unlockBossGateVisuals();
        }
        this.emitMinimap(true);
      }),

      this.eventBus.on('world:set_movement_locked', ({ locked }) => {
        this.movementLocked = locked;
        if (locked && this.player?.body) {
          this.player.setVelocity(0, 0);
          const heroKey = ASSET_MANIFEST.heroes[this.playerClassId].key;
          this.player.play(`${heroKey}_idle`, true);
        }
      }),

      this.eventBus.on('input:joystick', ({ vx, vy }) => {
        this.joystickVector.vx = vx;
        this.joystickVector.vy = vy;
      }),

      this.eventBus.on('input:interact', () => {
        if (!this.movementLocked) {
          this.tryInteract();
        }
      }),

      this.eventBus.on('world:enemy_defeated', ({ enemyInstanceId, bossUnlocked }) => {
        const actor = this.enemies.find((e) => e.instanceId === enemyInstanceId);
        if (actor) {
          actor.alive = false;
          this.setEnemyVisibility(actor, false);
          const def = ENEMY_DEFINITIONS[actor.enemyId];
          if (!def.isBoss && def.respawnSeconds > 0) {
            actor.respawnAt = Date.now() + def.respawnSeconds * 1000;
            actor.respawnText.setPosition(actor.spawnX, actor.spawnY).setVisible(true);
          }
          // Victory puff particles
          for (let i = 0; i < 10; i += 1) {
            const dot = this.add
              .image(actor.sprite.x, actor.sprite.y, ASSET_MANIFEST.tiles.particleStar)
              .setDepth(950);
            const ang = (Math.PI * 2 * i) / 10;
            this.tweens.add({
              targets: dot,
              x: actor.sprite.x + Math.cos(ang) * 32,
              y: actor.sprite.y + Math.sin(ang) * 32,
              alpha: 0,
              duration: 500,
              onComplete: () => dot.destroy(),
            });
          }
        }
        if (bossUnlocked) {
          this.worldProgress.bossUnlocked = true;
          this.unlockBossGateVisuals();
        }
        this.encounterCooldownUntil = this.time.now + 1200;
        this.emitMinimap(true);
      }),

      this.eventBus.on('world:respawn_player', ({ x, y }) => {
        this.player.setPosition(x, y);
        this.player.setVelocity(0, 0);
        this.playerShadow.setPosition(x, y + 13);
        this.encounterCooldownUntil = this.time.now + 1800;
        this.cameras.main.flash(350, 180, 255, 210);
        this.emitMinimap(true);
      }),

      this.eventBus.on('battle:enter', (payload) => {
        this.movementLocked = true;
        if (this.player?.body) {
          this.player.setVelocity(0, 0);
        }
        this.scene.pause('GreenForestScene');
        this.scene.launch('BattleScene', payload);
      }),

      this.eventBus.on('battle:exit', () => {
        if (this.scene.isActive('BattleScene')) {
          this.scene.stop('BattleScene');
        }
        this.scene.resume('GreenForestScene');
        this.encounterCooldownUntil = this.time.now + 1400;
      })
    );
  }

  private tryInteract(): void {
    const distNpc = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.npcSprite.x,
      this.npcSprite.y
    );
    if (distNpc <= 58) {
      const defeatedNormal = NORMAL_ENEMY_TYPES.filter((t) =>
        this.worldProgress.defeatedEnemyTypes.includes(t)
      ).length;

      let lines: string[];
      if (this.worldProgress.worldCompleted) {
        lines = [
          'Welcome back, champion of Green Forest!',
          'You defeated the Forest Orc and mastered the A1 trials.',
          'Rest here or continue practicing against forest creatures to level up!',
        ];
      } else if (this.worldProgress.bossUnlocked) {
        lines = [
          'Well done, brave adventurer! You defeated Slime, Goblin, and Wolf!',
          'The runic seal to the north is now open.',
          'Walk up the central path and challenge the Forest Orc!',
        ];
      } else {
        lines = [
          'Hello, young hero! Welcome to Green Forest.',
          'Answer English questions in battle to strike monsters with your power.',
          `Your first quest: Defeat 3 enemies (Slime, Goblin, Wolf) to unlock the Forest Orc! (${defeatedNormal}/3 done)`,
        ];
      }

      const payload: DialoguePayload = {
        speaker: 'Elder Rowan',
        speakerRole: 'Forest Guide · A1 Quest',
        lines,
        questObjective: this.worldProgress.bossUnlocked
          ? 'Defeat the Forest Orc in the northern clearing'
          : 'Defeat Slime, Goblin, and Wolf in Green Forest',
        questProgressText: this.worldProgress.worldCompleted
          ? 'Green Forest Completed!'
          : this.worldProgress.bossUnlocked
            ? 'Boss Gate Unlocked (3/3)'
            : `${defeatedNormal} / 3 Normal Enemies Defeated`,
      };
      this.npcBadge.setText('[E] Talk');
      this.eventBus.emit('dialogue:open', payload);
      return;
    }

    const distChest = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.chestSprite.x,
      this.chestSprite.y
    );
    if (distChest <= 56 && !this.worldProgress.chestOpened) {
      this.worldProgress.chestOpened = true;
      this.chestSprite.setFrame(1);
      this.chestGlow.setAlpha(0);
      this.chestBadge.setVisible(false);

      // Golden treasure sparkle burst
      for (let i = 0; i < 14; i += 1) {
        const star = this.add
          .image(this.chestSprite.x, this.chestSprite.y - 6, ASSET_MANIFEST.tiles.particleStar)
          .setDepth(960);
        const ang = (Math.PI * 2 * i) / 14;
        const dist = Phaser.Math.Between(20, 52);
        this.tweens.add({
          targets: star,
          x: this.chestSprite.x + Math.cos(ang) * dist,
          y: this.chestSprite.y - 12 + Math.sin(ang) * dist,
          alpha: 0,
          duration: 650,
          onComplete: () => star.destroy(),
        });
      }

      this.eventBus.emit('chest:opened', {
        gold: TREASURE_CHEST_REWARD.gold,
        xp: TREASURE_CHEST_REWARD.xp,
      });
      this.emitMinimap(true);
    }
  }

  update(time: number, delta: number): void {
    const dt = delta / 1000;
    const heroKey = ASSET_MANIFEST.heroes[this.playerClassId].key;

    // 1. Player movement
    if (!this.movementLocked) {
      let vx = this.joystickVector.vx;
      let vy = this.joystickVector.vy;

      if (this.cursors && this.wasd) {
        if (this.cursors.left.isDown || this.wasd.A.isDown) vx = -1;
        else if (this.cursors.right.isDown || this.wasd.D.isDown) vx = 1;
        if (this.cursors.up.isDown || this.wasd.W.isDown) vy = -1;
        else if (this.cursors.down.isDown || this.wasd.S.isDown) vy = 1;

        if (
          Phaser.Input.Keyboard.JustDown(this.wasd.E) ||
          Phaser.Input.Keyboard.JustDown(this.wasd.SPACE)
        ) {
          this.tryInteract();
        }
      }

      const speed = 138;
      const len = Math.hypot(vx, vy);
      if (len > 0.08) {
        const nx = vx / Math.max(1, len);
        const ny = vy / Math.max(1, len);
        this.player.setVelocity(nx * speed, ny * speed);
        if (nx < -0.1) this.player.setFlipX(true);
        else if (nx > 0.1) this.player.setFlipX(false);
        this.player.play(`${heroKey}_walk`, true);
      } else {
        this.player.setVelocity(0, 0);
        this.player.play(`${heroKey}_idle`, true);
      }
    } else {
      this.player.setVelocity(0, 0);
    }

    this.player.setDepth(this.player.y);
    this.playerShadow.setPosition(this.player.x, this.player.y + 13).setDepth(this.player.y - 1);

    // 2. Interaction proximity hint for React HUD/mobile button
    const distNpc = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.npcSprite.x,
      this.npcSprite.y
    );
    const distChest = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.chestSprite.x,
      this.chestSprite.y
    );
    let hintKey = 'none';
    if (!this.movementLocked && distNpc <= 58) {
      hintKey = 'npc';
      if (this.lastHintKey !== hintKey) {
        this.lastHintKey = hintKey;
        this.eventBus.emit('interact:hint', {
          visible: true,
          label: 'Talk to Elder Rowan',
          targetType: 'npc',
        });
      }
    } else if (!this.movementLocked && distChest <= 56 && !this.worldProgress.chestOpened) {
      hintKey = 'chest';
      if (this.lastHintKey !== hintKey) {
        this.lastHintKey = hintKey;
        this.eventBus.emit('interact:hint', {
          visible: true,
          label: 'Open Treasure Chest',
          targetType: 'chest',
        });
      }
    } else if (this.lastHintKey !== 'none') {
      this.lastHintKey = 'none';
      this.eventBus.emit('interact:hint', { visible: false, label: '' });
    }

    // 3. Enemy patrol, 60s respawn timers, and encounter checks
    const nowWall = Date.now();
    for (const actor of this.enemies) {
      if (!actor.alive) {
        if (actor.respawnAt !== null) {
          const remainMs = actor.respawnAt - nowWall;
          if (remainMs <= 0) {
            actor.alive = true;
            actor.respawnAt = null;
            actor.respawnText.setVisible(false);
            actor.sprite.setPosition(actor.spawnX, actor.spawnY);
            this.setEnemyVisibility(actor, true);
            this.emitMinimap(true);
          } else {
            const sec = Math.ceil(remainMs / 1000);
            actor.respawnText.setText(`${ENEMY_DEFINITIONS[actor.enemyId].name} in ${sec}s`);
          }
        }
        continue;
      }

      // Gentle patrol around spawn tile
      if (!this.movementLocked) {
        actor.patrolAngle += actor.patrolSpeed * dt;
        const targetX = actor.spawnX + Math.cos(actor.patrolAngle) * actor.patrolRadiusPx * 0.65;
        const targetY = actor.spawnY + Math.sin(actor.patrolAngle * 0.7) * actor.patrolRadiusPx * 0.45;
        const dx = targetX - actor.sprite.x;
        const dy = targetY - actor.sprite.y;
        actor.sprite.setPosition(
          actor.sprite.x + dx * Math.min(1, dt * 2.2),
          actor.sprite.y + dy * Math.min(1, dt * 2.2)
        );
        actor.sprite.setFlipX(dx < -0.5);
      }

      const def = ENEMY_DEFINITIONS[actor.enemyId];
      const barYOffset = def.isBoss ? 32 : 22;
      actor.sprite.setDepth(actor.sprite.y);
      actor.shadow.setPosition(actor.sprite.x, actor.sprite.y + (def.isBoss ? 19 : 13)).setDepth(actor.sprite.y - 1);
      actor.hpBarBg.setPosition(actor.sprite.x, actor.sprite.y - barYOffset);
      actor.hpBarFill.setPosition(actor.sprite.x, actor.sprite.y - barYOffset);
      actor.nameText.setPosition(actor.sprite.x, actor.sprite.y - barYOffset - 10);

      // Proximity encounter trigger
      if (!this.movementLocked && time >= this.encounterCooldownUntil) {
        const triggerRadius = def.isBoss ? 44 : 32;
        const dist = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          actor.sprite.x,
          actor.sprite.y
        );
        if (dist <= triggerRadius) {
          // Guard boss entry if somehow reached before unlock
          if (def.isBoss && !this.worldProgress.bossUnlocked) {
            continue;
          }
          this.movementLocked = true;
          this.player.setVelocity(0, 0);
          this.encounterCooldownUntil = time + 1500;
          this.eventBus.emit('encounter:triggered', {
            enemyInstanceId: actor.instanceId,
            enemyId: actor.enemyId,
          });
          break;
        }
      }
    }

    // 4. Throttled minimap & position sync
    if (time - this.lastMinimapEmitAt >= 140) {
      this.lastMinimapEmitAt = time;
      this.emitMinimap(false);
    }
    if (!this.movementLocked && time - this.lastMoveSaveAt >= 2000) {
      this.lastMoveSaveAt = time;
      this.eventBus.emit('player:moved', {
        x: Math.round(this.player.x),
        y: Math.round(this.player.y),
      });
    }
  }

  private emitMinimap(force: boolean): void {
    if (!this.player || !this.eventBus) return;
    if (!force && !this.scene.isActive('GreenForestScene')) return;

    const entities: MinimapEntity[] = [
      {
        id: 'player',
        kind: 'player',
        x: this.player.x / this.worldWidthPx,
        y: this.player.y / this.worldHeightPx,
        active: true,
      },
      {
        id: 'npc',
        kind: 'npc',
        x: this.npcSprite.x / this.worldWidthPx,
        y: this.npcSprite.y / this.worldHeightPx,
        active: true,
      },
      {
        id: 'chest',
        kind: 'chest',
        x: this.chestSprite.x / this.worldWidthPx,
        y: this.chestSprite.y / this.worldHeightPx,
        active: !this.worldProgress.chestOpened,
      },
      ...this.enemies.map((actor) => ({
        id: actor.instanceId,
        kind: (ENEMY_DEFINITIONS[actor.enemyId].isBoss ? 'boss' : 'enemy') as 'boss' | 'enemy',
        x: actor.sprite.x / this.worldWidthPx,
        y: actor.sprite.y / this.worldHeightPx,
        active: actor.alive,
        locked: ENEMY_DEFINITIONS[actor.enemyId].isBoss && !this.worldProgress.bossUnlocked,
      })),
    ];

    this.eventBus.emit('minimap:update', {
      entities,
      zoneName: 'World 1 · Green Forest (A1)',
    });
  }

  private cleanup(): void {
    this.scale.off('resize', this.handleResize, this);
    for (const unsub of this.unsubscribers) unsub();
    this.unsubscribers = [];
  }
}
