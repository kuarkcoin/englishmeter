'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Hand } from 'lucide-react';

interface MobileControlsProps {
  visible: boolean;
  interactHighlighted: boolean;
  onMove: (vx: number, vy: number) => void;
  onInteract: () => void;
}

export default function MobileControls({
  visible,
  interactHighlighted,
  onMove,
  onInteract,
}: MobileControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });

  const updateVectorFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      const pad = padRef.current;
      if (!pad) return;
      const rect = pad.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxRadius = rect.width * 0.36;

      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      setKnobOffset({ x: dx, y: dy });
      onMove(dx / maxRadius, dy / maxRadius);
    },
    [onMove]
  );

  const resetStick = useCallback(() => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onMove(0, 0);
  }, [onMove]);

  useEffect(() => {
    if (!visible) {
      resetStick();
    }
  }, [visible, resetStick]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-25 flex items-end justify-between px-4 pb-5 sm:px-6 sm:pb-6"
      aria-label="Touch Controls"
    >
      {/* Virtual Analog Joystick */}
      <div
        ref={padRef}
        data-testid="virtual-joystick"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          activePointerId.current = e.pointerId;
          updateVectorFromPoint(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return;
          updateVectorFromPoint(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId.current === e.pointerId) resetStick();
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-emerald-400/45 bg-slate-950/65 backdrop-blur-sm touch-none select-none flex items-center justify-center shadow-2xl"
      >
        {/* Crosshair D-pad directional cues */}
        <span className="absolute top-2 text-[10px] font-black text-emerald-300/60">▲</span>
        <span className="absolute bottom-2 text-[10px] font-black text-emerald-300/60">▼</span>
        <span className="absolute left-2.5 text-[10px] font-black text-emerald-300/60">◀</span>
        <span className="absolute right-2.5 text-[10px] font-black text-emerald-300/60">▶</span>

        <div
          className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 border-2 border-white/70 shadow-lg transition-transform duration-75"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Interact Button */}
      <button
        type="button"
        data-testid="touch-interact-btn"
        onClick={onInteract}
        className={`pointer-events-auto w-20 h-20 sm:w-22 sm:h-22 rounded-full border-2 flex flex-col items-center justify-center gap-0.5 font-black text-xs shadow-2xl touch-none select-none transition active:scale-90 ${
          interactHighlighted
            ? 'border-amber-300 bg-amber-400 text-slate-950 animate-pulse'
            : 'border-emerald-400/50 bg-slate-950/75 text-emerald-200'
        }`}
      >
        <Hand className="w-5 h-5" />
        <span>ACT</span>
      </button>
    </div>
  );
}
