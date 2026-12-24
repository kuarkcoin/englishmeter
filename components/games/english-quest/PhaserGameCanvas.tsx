'use client';

import React, { useEffect, useRef } from 'react';
import type Phaser from 'phaser';
import type { TypedEventBus } from '@/lib/games/english-quest/eventBus';
import { createEnglishQuestGame } from '@/lib/games/english-quest/phaser/createGame';
import type { CharacterClassId, WorldProgress } from '@/lib/games/english-quest/types';

interface PhaserGameCanvasProps {
  eventBus: TypedEventBus;
  initialClassId: CharacterClassId;
  initialWorld: WorldProgress;
  initialMovementLocked: boolean;
}

export default function PhaserGameCanvas({
  eventBus,
  initialClassId,
  initialWorld,
  initialMovementLocked,
}: PhaserGameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const initDataRef = useRef({ initialClassId, initialWorld, initialMovementLocked });

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent || gameRef.current) return;

    const { initialClassId: cls, initialWorld: world, initialMovementLocked: locked } =
      initDataRef.current;

    const game = createEnglishQuestGame({
      parent,
      eventBus,
      initialClassId: cls,
      initialWorld: world,
      initialMovementLocked: locked,
    });
    gameRef.current = game;

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [eventBus]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-hidden select-none [&_canvas]:block [&_canvas]:w-full [&_canvas]:h-full"
      style={{ imageRendering: 'pixelated' }}
      aria-label="English Quest 2D RPG Game World"
    />
  );
}
