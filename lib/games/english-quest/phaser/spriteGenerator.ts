'use client';

import type Phaser from 'phaser';
import { ASSET_MANIFEST } from '../assetManifest';
import type { CharacterClassId, EnemyTypeId } from '../types';

type PixelDrawer = (
  ctx: CanvasRenderingContext2D,
  px: (x: number, y: number, w: number, h: number, color: string) => void,
  frameIndex: number
) => void;

function makeSheetCanvas(
  frameWidth: number,
  frameHeight: number,
  frameCount: number,
  pixelScale: number,
  drawFrame: PixelDrawer
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = frameWidth * frameCount;
  canvas.height = frameHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  for (let f = 0; f < frameCount; f += 1) {
    const offsetX = f * frameWidth;
    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        offsetX + Math.round(x * pixelScale),
        Math.round(y * pixelScale),
        Math.round(w * pixelScale),
        Math.round(h * pixelScale)
      );
    };
    drawFrame(ctx, px, f);
  }
  return canvas;
}

function registerSheet(
  scene: Phaser.Scene,
  key: string,
  canvas: HTMLCanvasElement,
  frameWidth: number,
  frameHeight: number
): void {
  if (scene.textures.exists(key)) return;
  scene.textures.addSpriteSheet(key, canvas as unknown as HTMLImageElement, {
    frameWidth,
    frameHeight,
  });
  const tex = scene.textures.get(key);
  if (tex) {
    tex.setFilter(1); // NEAREST filter prevents pixel blur
  }
}

function registerSingle(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  pixelScale: number,
  draw: (
    ctx: CanvasRenderingContext2D,
    px: (x: number, y: number, w: number, h: number, color: string) => void
  ) => void
): void {
  if (scene.textures.exists(key)) return;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    const px = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.round(x * pixelScale),
        Math.round(y * pixelScale),
        Math.round(w * pixelScale),
        Math.round(h * pixelScale)
      );
    };
    draw(ctx, px);
  }
  scene.textures.addCanvas(key, canvas);
  const tex = scene.textures.get(key);
  if (tex) {
    tex.setFilter(1); // NEAREST
  }
}

function drawHeroFrame(
  classId: CharacterClassId,
  px: (x: number, y: number, w: number, h: number, color: string) => void,
  frame: number
): void {
  // Frame layout (16x16 logical grid scaled 2x -> 32x32):
  // 0: idle A, 1: idle B (breathe), 2: walk A, 3: walk B, 4: attack, 5: hurt
  const bobY = frame === 1 ? 1 : 0;
  const hurtShift = frame === 5 ? -1 : 0;
  const attackShift = frame === 4 ? 1 : 0;
  const ox = hurtShift + attackShift;
  const legLeftY = frame === 2 ? 12 : 13;
  const legRightY = frame === 3 ? 12 : 13;

  const palettes: Record<
    CharacterClassId,
    {
      hairOrHelm: string;
      helmTrim: string;
      skin: string;
      body: string;
      bodyShade: string;
      cape: string;
      boots: string;
      weapon: string;
      weaponAccent: string;
    }
  > = {
    warrior: {
      hairOrHelm: '#94a3b8',
      helmTrim: '#e2e8f0',
      skin: '#f6c89f',
      body: '#dc2626',
      bodyShade: '#991b1b',
      cape: '#b91c1c',
      boots: '#451a03',
      weapon: '#e2e8f0',
      weaponAccent: '#f59e0b',
    },
    mage: {
      hairOrHelm: '#5b21b6',
      helmTrim: '#fbbf24',
      skin: '#fde0c3',
      body: '#6d28d9',
      bodyShade: '#4c1d95',
      cape: '#312e81',
      boots: '#1e1b4b',
      weapon: '#92400e',
      weaponAccent: '#38bdf8',
    },
    archer: {
      hairOrHelm: '#15803d',
      helmTrim: '#86efac',
      skin: '#f6c89f',
      body: '#166534',
      bodyShade: '#14532d',
      cape: '#064e3b',
      boots: '#713f12',
      weapon: '#a16207',
      weaponAccent: '#fef08a',
    },
    knight: {
      hairOrHelm: '#cbd5e1',
      helmTrim: '#f59e0b',
      skin: '#f6c89f',
      body: '#1d4ed8',
      bodyShade: '#1e3a8a',
      cape: '#f59e0b',
      boots: '#334155',
      weapon: '#f8fafc',
      weaponAccent: '#facc15',
    },
  };

  const p = palettes[classId];
  const flash = frame === 5;
  const c = (col: string) => (flash ? '#fca5a5' : col);

  // Dark outline silhouette behind cape
  px(4 + ox, 7 + bobY, 8, 6, '#0f172a');
  // Cape / back cloak
  px(3 + ox, 7 + bobY, 2, 5, c(p.cape));

  // Legs & boots
  px(5 + ox, legLeftY, 2, 2, c(p.boots));
  px(9 + ox, legRightY, 2, 2, c(p.boots));

  // Torso armor/robe
  px(5 + ox, 7 + bobY, 6, 5, c(p.body));
  px(5 + ox, 10 + bobY, 6, 2, c(p.bodyShade));
  // Belt / trim
  px(5 + ox, 10 + bobY, 6, 1, c(p.helmTrim));

  // Head & face
  px(5 + ox, 3 + bobY, 6, 4, c(p.skin));
  // Eyes
  px(6 + ox, 5 + bobY, 1, 1, '#0f172a');
  px(9 + ox, 5 + bobY, 1, 1, '#0f172a');

  // Class-specific headwear
  if (classId === 'warrior') {
    px(4 + ox, 2 + bobY, 8, 2, c(p.hairOrHelm));
    px(3 + ox, 1 + bobY, 1, 2, c(p.helmTrim)); // left horn
    px(12 + ox, 1 + bobY, 1, 2, c(p.helmTrim)); // right horn
  } else if (classId === 'mage') {
    px(3 + ox, 3 + bobY, 10, 1, c(p.hairOrHelm)); // hat brim
    px(5 + ox, 1 + bobY, 6, 2, c(p.hairOrHelm));
    px(7 + ox, 0 + bobY, 3, 1, c(p.hairOrHelm));
    px(5 + ox, 2 + bobY, 6, 1, c(p.helmTrim)); // gold band
  } else if (classId === 'archer') {
    px(4 + ox, 2 + bobY, 8, 2, c(p.hairOrHelm)); // ranger hood
    px(4 + ox, 3 + bobY, 1, 3, c(p.hairOrHelm));
    px(11 + ox, 1 + bobY, 2, 1, c(p.helmTrim)); // feather
  } else {
    // Knight plumed helm
    px(4 + ox, 2 + bobY, 8, 3, c(p.hairOrHelm));
    px(6 + ox, 4 + bobY, 4, 1, '#1e293b'); // visor slit
    px(7 + ox, 0 + bobY, 2, 2, c(p.helmTrim)); // plume
  }

  // Arms & class weapon
  if (classId === 'warrior') {
    // Broadsword on right
    if (frame === 4) {
      px(11 + ox, 6 + bobY, 4, 2, c(p.weapon));
      px(14 + ox, 5 + bobY, 2, 3, '#ffffff');
      px(11 + ox, 8 + bobY, 2, 1, c(p.weaponAccent));
    } else {
      px(12 + ox, 4 + bobY, 1, 5, c(p.weapon));
      px(11 + ox, 8 + bobY, 3, 1, c(p.weaponAccent));
      px(12 + ox, 9 + bobY, 1, 2, '#78350f');
    }
    // Small buckler shield on left
    px(3 + ox, 8 + bobY, 2, 3, c(p.hairOrHelm));
  } else if (classId === 'mage') {
    const staffX = frame === 4 ? 13 + ox : 12 + ox;
    px(staffX, 4 + bobY, 1, 9, c(p.weapon));
    px(staffX - 1, 2 + bobY, 3, 2, c(p.weaponAccent));
    if (frame === 4) {
      px(staffX, 1 + bobY, 2, 2, '#e0f2fe');
    }
  } else if (classId === 'archer') {
    const bowX = frame === 4 ? 13 + ox : 12 + ox;
    px(bowX, 5 + bobY, 1, 6, c(p.weapon));
    px(bowX - 1, 6 + bobY, 1, 4, '#e5e7eb'); // bowstring
    if (frame === 4) {
      px(bowX, 7 + bobY, 3, 1, c(p.weaponAccent)); // arrow flying
    }
  } else {
    // Knight heater shield + radiant blade
    px(2 + ox, 7 + bobY, 3, 5, c(p.hairOrHelm));
    px(3 + ox, 8 + bobY, 1, 3, c(p.weaponAccent));
    if (frame === 4) {
      px(11 + ox, 5 + bobY, 4, 2, c(p.weaponAccent));
      px(13 + ox, 4 + bobY, 2, 4, '#fef9c3');
    } else {
      px(12 + ox, 5 + bobY, 1, 5, c(p.weapon));
      px(11 + ox, 9 + bobY, 3, 1, c(p.weaponAccent));
    }
  }
}

function drawEnemyFrame(
  enemyId: EnemyTypeId,
  px: (x: number, y: number, w: number, h: number, color: string) => void,
  frame: number
): void {
  // 0: idle A, 1: idle B, 2: attack, 3: hurt
  const flash = frame === 3;
  const c = (col: string) => (flash ? '#fca5a5' : col);

  if (enemyId === 'slime') {
    const squash = frame === 1 ? 1 : 0;
    const lunge = frame === 2 ? -2 : 0;
    px(3 + lunge, 7 + squash, 10, 6 - squash, '#14532d');
    px(4 + lunge, 6 + squash, 8, 6 - squash, c('#22c55e'));
    px(5 + lunge, 5 + squash, 6, 2, c('#4ade80'));
    // Glossy highlight
    px(5 + lunge, 6 + squash, 2, 1, '#bbf7d0');
    // Eyes
    px(5 + lunge, 9 + squash, 2, 2, '#0f172a');
    px(9 + lunge, 9 + squash, 2, 2, '#0f172a');
    px(5 + lunge, 9 + squash, 1, 1, '#ffffff');
    px(9 + lunge, 9 + squash, 1, 1, '#ffffff');
    return;
  }

  if (enemyId === 'goblin') {
    const bob = frame === 1 ? 1 : 0;
    const lunge = frame === 2 ? -1 : 0;
    // Legs
    px(5 + lunge, 13, 2, 2, c('#4d7c0f'));
    px(9 + lunge, 13, 2, 2, c('#4d7c0f'));
    // Tunic
    px(5 + lunge, 8 + bob, 6, 5, c('#78350f'));
    px(5 + lunge, 11 + bob, 6, 1, '#f59e0b');
    // Head + pointy ears
    px(5 + lunge, 3 + bob, 6, 5, c('#65a30d'));
    px(2 + lunge, 4 + bob, 3, 2, c('#84cc16'));
    px(11 + lunge, 4 + bob, 3, 2, c('#84cc16'));
    // Red eyes + fangs
    px(6 + lunge, 5 + bob, 1, 1, '#ef4444');
    px(9 + lunge, 5 + bob, 1, 1, '#ef4444');
    px(6 + lunge, 7 + bob, 4, 1, '#fef9c3');
    // Jagged dagger
    if (frame === 2) {
      px(1 + lunge, 7 + bob, 4, 2, '#e2e8f0');
    } else {
      px(3 + lunge, 7 + bob, 2, 4, '#cbd5e1');
    }
    return;
  }

  if (enemyId === 'wolf') {
    const bob = frame === 1 ? 1 : 0;
    const lunge = frame === 2 ? -2 : 0;
    // Tail
    px(12 + lunge, 8 + bob, 3, 2, c('#475569'));
    // Body
    px(5 + lunge, 7 + bob, 8, 5, c('#64748b'));
    px(6 + lunge, 7 + bob, 6, 2, c('#334155')); // dark back mane
    // Legs
    px(5 + lunge, 12, 2, 3, c('#334155'));
    px(10 + lunge, 12, 2, 3, c('#334155'));
    // Head & snout facing left
    px(2 + lunge, 5 + bob, 5, 4, c('#64748b'));
    px(1 + lunge, 7 + bob, 3, 2, c('#94a3b8')); // snout
    px(3 + lunge, 3 + bob, 1, 2, c('#334155')); // ear
    px(5 + lunge, 3 + bob, 1, 2, c('#334155')); // ear
    // Glowing amber eye + fangs
    px(4 + lunge, 6 + bob, 1, 1, '#f59e0b');
    if (frame === 2) {
      px(1 + lunge, 9 + bob, 2, 1, '#ffffff');
    }
    return;
  }

  // Forest Orc (Mini Boss: 24x24 logical grid scaled 2x -> 48x48)
  const bob = frame === 1 ? 1 : 0;
  const lunge = frame === 2 ? -2 : 0;
  // Boots & heavy legs
  px(7 + lunge, 19, 4, 4, c('#3f2718'));
  px(13 + lunge, 19, 4, 4, c('#3f2718'));
  // Muscular torso + iron armor straps
  px(6 + lunge, 9 + bob, 12, 10, c('#166534'));
  px(6 + lunge, 13 + bob, 12, 4, c('#78350f'));
  px(7 + lunge, 15 + bob, 10, 2, '#f59e0b'); // war belt
  // Spiked pauldrons
  px(4 + lunge, 9 + bob, 4, 4, c('#475569'));
  px(16 + lunge, 9 + bob, 4, 4, c('#475569'));
  px(4 + lunge, 8 + bob, 1, 1, '#e2e8f0');
  px(19 + lunge, 8 + bob, 1, 1, '#e2e8f0');
  // Head + horned war helm
  px(8 + lunge, 4 + bob, 8, 6, c('#15803d'));
  px(7 + lunge, 3 + bob, 10, 2, c('#334155'));
  px(5 + lunge, 1 + bob, 2, 3, '#f8fafc'); // left horn
  px(17 + lunge, 1 + bob, 2, 3, '#f8fafc'); // right horn
  // Glowing red boss eyes + tusks
  px(9 + lunge, 6 + bob, 2, 1, '#ef4444');
  px(13 + lunge, 6 + bob, 2, 1, '#ef4444');
  px(9 + lunge, 8 + bob, 1, 2, '#fef9c3');
  px(14 + lunge, 8 + bob, 1, 2, '#fef9c3');
  // Giant double-bladed battle axe
  if (frame === 2) {
    px(1 + lunge, 8 + bob, 6, 2, '#78350f');
    px(0 + lunge, 5 + bob, 4, 8, '#e2e8f0');
    px(0 + lunge, 6 + bob, 2, 6, '#dc2626');
  } else {
    px(2 + lunge, 4 + bob, 2, 13, '#78350f');
    px(0 + lunge, 4 + bob, 6, 5, '#cbd5e1');
    px(0 + lunge, 5 + bob, 1, 3, '#ef4444');
  }
}

export function generateAllProceduralAssets(scene: Phaser.Scene): void {
  // 1. Hero spritesheets (6 frames: 0-1 idle, 2-3 walk, 4 attack, 5 hurt)
  const heroIds: CharacterClassId[] = ['warrior', 'mage', 'archer', 'knight'];
  for (const classId of heroIds) {
    const entry = ASSET_MANIFEST.heroes[classId];
    const canvas = makeSheetCanvas(
      entry.frameWidth,
      entry.frameHeight,
      entry.frameCount,
      2,
      (_ctx, px, f) => drawHeroFrame(classId, px, f)
    );
    registerSheet(scene, entry.key, canvas, entry.frameWidth, entry.frameHeight);
  }

  // 2. Enemy spritesheets (4 frames: 0-1 idle, 2 attack, 3 hurt)
  const enemyIds: EnemyTypeId[] = ['slime', 'goblin', 'wolf', 'forest_orc'];
  for (const enemyId of enemyIds) {
    const entry = ASSET_MANIFEST.enemies[enemyId];
    const canvas = makeSheetCanvas(
      entry.frameWidth,
      entry.frameHeight,
      entry.frameCount,
      2,
      (_ctx, px, f) => drawEnemyFrame(enemyId, px, f)
    );
    registerSheet(scene, entry.key, canvas, entry.frameWidth, entry.frameHeight);
  }

  // 3. NPC Elder Rowan (2 frames)
  {
    const entry = ASSET_MANIFEST.props.npcElder;
    const canvas = makeSheetCanvas(32, 32, 2, 2, (_ctx, px, f) => {
      const bob = f === 1 ? 1 : 0;
      px(5, 13, 6, 2, '#451a03'); // boots
      px(4, 7 + bob, 8, 6, '#047857'); // sage robe
      px(6, 7 + bob, 4, 6, '#065f46');
      px(5, 3 + bob, 6, 4, '#fde0c3'); // face
      px(5, 6 + bob, 6, 3, '#f8fafc'); // white beard
      px(4, 2 + bob, 8, 2, '#92400e'); // hood
      px(6, 5 + bob, 1, 1, '#0f172a');
      px(9, 5 + bob, 1, 1, '#0f172a');
      // Lantern staff
      px(12, 4 + bob, 1, 10, '#78350f');
      px(11, 2 + bob, 3, 2, f === 0 ? '#fbbf24' : '#fef08a');
    });
    registerSheet(scene, entry.key, canvas, 32, 32);
  }

  // 4. Treasure Chest (2 frames: 0 closed, 1 open)
  {
    const entry = ASSET_MANIFEST.props.chest;
    const canvas = makeSheetCanvas(32, 32, 2, 2, (_ctx, px, f) => {
      px(2, 5, 12, 9, '#451a03'); // outline
      px(3, 6, 10, 7, '#92400e'); // wood body
      px(3, 8, 10, 1, '#f59e0b'); // gold rim
      px(7, 8, 2, 2, '#fef08a'); // lock
      if (f === 0) {
        px(3, 5, 10, 3, '#b45309'); // closed lid
        px(4, 5, 8, 1, '#f59e0b');
      } else {
        px(3, 2, 10, 3, '#78350f'); // open lid
        // Gold coins & emerald gems inside
        px(4, 6, 8, 2, '#facc15');
        px(5, 5, 2, 2, '#fef08a');
        px(9, 5, 2, 2, '#34d399');
      }
    });
    registerSheet(scene, entry.key, canvas, 32, 32);
  }

  // 5. Animated Water tile (2 frames)
  {
    const entry = ASSET_MANIFEST.props.water;
    const canvas = makeSheetCanvas(32, 32, 2, 2, (_ctx, px, f) => {
      px(0, 0, 16, 16, '#0284c7');
      px(0, 0, 16, 2, '#0369a1');
      const shift = f === 0 ? 0 : 4;
      px((2 + shift) % 14, 4, 4, 1, '#7dd3fc');
      px((8 + shift) % 13, 9, 4, 1, '#bae6fd');
      px((4 + shift) % 13, 13, 3, 1, '#38bdf8');
    });
    registerSheet(scene, entry.key, canvas, 32, 32);
  }

  // 6. Animated swaying grass tuft (2 frames)
  {
    const entry = ASSET_MANIFEST.props.grassTuft;
    const canvas = makeSheetCanvas(16, 16, 2, 2, (_ctx, px, f) => {
      const lean = f === 0 ? 0 : 1;
      px(2 + lean, 3, 1, 4, '#22c55e');
      px(4, 2, 1, 5, '#4ade80');
      px(6 + lean, 4, 1, 3, '#16a34a');
    });
    registerSheet(scene, entry.key, canvas, 16, 16);
  }

  // 7. Static environment tiles & props
  registerSingle(scene, ASSET_MANIFEST.tiles.grass1, 32, 32, 2, (_ctx, px) => {
    px(0, 0, 16, 16, '#2d7a47');
    px(2, 3, 2, 1, '#368f54');
    px(10, 7, 2, 1, '#25663b');
    px(6, 12, 2, 1, '#368f54');
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.grass2, 32, 32, 2, (_ctx, px) => {
    px(0, 0, 16, 16, '#297242');
    px(4, 2, 1, 2, '#3d995c');
    px(12, 11, 2, 1, '#205c34');
    px(8, 6, 1, 1, '#3d995c');
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.grassFlower, 32, 32, 2, (_ctx, px) => {
    px(0, 0, 16, 16, '#2d7a47');
    px(4, 5, 2, 2, '#fef08a');
    px(5, 6, 1, 1, '#f59e0b');
    px(11, 10, 2, 2, '#f9a8d4');
    px(11, 11, 1, 1, '#ffffff');
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.path, 32, 32, 2, (_ctx, px) => {
    px(0, 0, 16, 16, '#b89463');
    px(2, 2, 3, 2, '#caa574');
    px(9, 4, 4, 2, '#a88454');
    px(4, 10, 3, 2, '#a88454');
    px(11, 12, 3, 2, '#caa574');
  });

  // Forest tree (48x64)
  registerSingle(scene, ASSET_MANIFEST.tiles.tree, 48, 64, 2, (_ctx, px) => {
    // Trunk
    px(9, 20, 6, 11, '#5c3a21');
    px(10, 20, 2, 11, '#7c4f2d');
    // Layered pixel foliage
    px(4, 14, 16, 9, '#14532d');
    px(3, 10, 18, 8, '#166534');
    px(5, 6, 14, 7, '#15803d');
    px(7, 3, 10, 5, '#22c55e');
    // Sunlit highlights
    px(8, 4, 4, 2, '#4ade80');
    px(6, 9, 3, 2, '#4ade80');
    px(14, 11, 3, 2, '#22c55e');
  });

  // Mossy rock (32x32)
  registerSingle(scene, ASSET_MANIFEST.tiles.rock, 32, 32, 2, (_ctx, px) => {
    px(2, 5, 12, 9, '#334155');
    px(3, 4, 10, 9, '#64748b');
    px(4, 5, 6, 3, '#94a3b8');
    // Moss patch
    px(4, 4, 5, 2, '#22c55e');
    px(10, 7, 3, 2, '#16a34a');
  });

  // Berry bush (32x32)
  registerSingle(scene, ASSET_MANIFEST.tiles.bush, 32, 32, 2, (_ctx, px) => {
    px(2, 6, 12, 8, '#14532d');
    px(3, 5, 10, 7, '#15803d');
    px(5, 4, 6, 4, '#22c55e');
    px(5, 8, 1, 1, '#ef4444');
    px(10, 7, 1, 1, '#ef4444');
    px(8, 10, 1, 1, '#fbbf24');
  });

  // Ancient gate pillar (32x48)
  registerSingle(scene, ASSET_MANIFEST.tiles.gatePillar, 32, 48, 2, (_ctx, px) => {
    px(3, 2, 10, 21, '#475569');
    px(4, 3, 8, 19, '#64748b');
    px(2, 1, 12, 3, '#94a3b8');
    px(6, 8, 4, 6, '#38bdf8'); // glowing rune
    px(7, 9, 2, 4, '#e0f2fe');
  });

  // Magical seal barrier (96x24)
  registerSingle(scene, ASSET_MANIFEST.tiles.gateBarrier, 96, 24, 2, (_ctx, px) => {
    px(0, 4, 48, 4, '#ef4444');
    px(0, 5, 48, 2, '#fca5a5');
    for (let x = 2; x < 46; x += 6) {
      px(x, 2, 2, 8, '#f87171');
    }
  });

  // Soft ground shadow oval
  registerSingle(scene, ASSET_MANIFEST.tiles.shadow, 32, 12, 1, (ctx) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(16, 6, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Particle textures
  registerSingle(scene, ASSET_MANIFEST.tiles.particleDot, 8, 8, 2, (_ctx, px) => {
    px(1, 1, 2, 2, '#ffffff');
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.particleStar, 16, 16, 2, (_ctx, px) => {
    px(3, 0, 2, 8, '#fef08a');
    px(0, 3, 8, 2, '#fef08a');
    px(2, 2, 4, 4, '#ffffff');
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.particleFire, 24, 24, 2, (_ctx, px) => {
    px(2, 2, 8, 8, '#ef4444');
    px(3, 3, 6, 6, '#f97316');
    px(4, 4, 4, 4, '#fef08a');
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.particleArrow, 24, 10, 2, (_ctx, px) => {
    px(0, 2, 10, 1, '#34d399');
    px(8, 1, 3, 3, '#a7f3d0');
    px(0, 1, 2, 3, '#f8fafc');
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.particleSlash, 40, 40, 2, (_ctx, px) => {
    for (let i = 0; i < 16; i += 1) {
      px(2 + i, 18 - i, 3, 2, '#ef4444');
      px(3 + i, 17 - i, 2, 1, '#fef08a');
    }
  });

  registerSingle(scene, ASSET_MANIFEST.tiles.particleHoly, 32, 64, 2, (_ctx, px) => {
    px(4, 0, 8, 32, '#facc15');
    px(6, 0, 4, 32, '#fef9c3');
  });
}

export function registerAllAnimations(scene: Phaser.Scene): void {
  const heroIds: CharacterClassId[] = ['warrior', 'mage', 'archer', 'knight'];
  for (const classId of heroIds) {
    const key = ASSET_MANIFEST.heroes[classId].key;
    if (!scene.anims.exists(`${key}_idle`)) {
      scene.anims.create({
        key: `${key}_idle`,
        frames: scene.anims.generateFrameNumbers(key, { start: 0, end: 1 }),
        frameRate: 3,
        repeat: -1,
      });
    }
    if (!scene.anims.exists(`${key}_walk`)) {
      scene.anims.create({
        key: `${key}_walk`,
        frames: scene.anims.generateFrameNumbers(key, { start: 2, end: 3 }),
        frameRate: 7,
        repeat: -1,
      });
    }
    if (!scene.anims.exists(`${key}_attack`)) {
      scene.anims.create({
        key: `${key}_attack`,
        frames: [{ key, frame: 4 }, { key, frame: 0 }],
        frameRate: 6,
        repeat: 0,
      });
    }
    if (!scene.anims.exists(`${key}_hurt`)) {
      scene.anims.create({
        key: `${key}_hurt`,
        frames: [{ key, frame: 5 }, { key, frame: 0 }],
        frameRate: 6,
        repeat: 0,
      });
    }
  }

  const enemyIds: EnemyTypeId[] = ['slime', 'goblin', 'wolf', 'forest_orc'];
  for (const enemyId of enemyIds) {
    const key = ASSET_MANIFEST.enemies[enemyId].key;
    if (!scene.anims.exists(`${key}_idle`)) {
      scene.anims.create({
        key: `${key}_idle`,
        frames: scene.anims.generateFrameNumbers(key, { start: 0, end: 1 }),
        frameRate: 3,
        repeat: -1,
      });
    }
    if (!scene.anims.exists(`${key}_attack`)) {
      scene.anims.create({
        key: `${key}_attack`,
        frames: [{ key, frame: 2 }, { key, frame: 0 }],
        frameRate: 6,
        repeat: 0,
      });
    }
    if (!scene.anims.exists(`${key}_hurt`)) {
      scene.anims.create({
        key: `${key}_hurt`,
        frames: [{ key, frame: 3 }, { key, frame: 0 }],
        frameRate: 6,
        repeat: 0,
      });
    }
  }

  if (!scene.anims.exists('npc_elder_idle')) {
    scene.anims.create({
      key: 'npc_elder_idle',
      frames: scene.anims.generateFrameNumbers(ASSET_MANIFEST.props.npcElder.key, {
        start: 0,
        end: 1,
      }),
      frameRate: 2.5,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('water_shimmer')) {
    scene.anims.create({
      key: 'water_shimmer',
      frames: scene.anims.generateFrameNumbers(ASSET_MANIFEST.props.water.key, {
        start: 0,
        end: 1,
      }),
      frameRate: 2,
      repeat: -1,
    });
  }

  if (!scene.anims.exists('grass_sway')) {
    scene.anims.create({
      key: 'grass_sway',
      frames: scene.anims.generateFrameNumbers(ASSET_MANIFEST.props.grassTuft.key, {
        start: 0,
        end: 1,
      }),
      frameRate: 2.2,
      repeat: -1,
    });
  }
}
