'use client';

import React from 'react';
import type { CharacterClassId } from '@/lib/games/english-quest/types';

interface PixelAvatarSvgProps {
  variant: CharacterClassId | 'elder';
  className?: string;
}

export default function PixelAvatarSvg({ variant, className = 'w-14 h-14' }: PixelAvatarSvgProps) {
  if (variant === 'elder') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
        <rect x="4" y="2" width="8" height="2" fill="#92400e" />
        <rect x="5" y="3" width="6" height="4" fill="#fde0c3" />
        <rect x="6" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="9" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="5" y="6" width="6" height="3" fill="#f8fafc" />
        <rect x="4" y="8" width="8" height="5" fill="#047857" />
        <rect x="6" y="8" width="4" height="5" fill="#065f46" />
        <rect x="12" y="3" width="1" height="11" fill="#78350f" />
        <rect x="11" y="1" width="3" height="2" fill="#fbbf24" />
        <rect x="5" y="13" width="6" height="2" fill="#451a03" />
      </svg>
    );
  }

  if (variant === 'warrior') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
        <rect x="3" y="1" width="1" height="2" fill="#e2e8f0" />
        <rect x="12" y="1" width="1" height="2" fill="#e2e8f0" />
        <rect x="4" y="2" width="8" height="2" fill="#94a3b8" />
        <rect x="5" y="4" width="6" height="3" fill="#f6c89f" />
        <rect x="6" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="9" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="3" y="7" width="2" height="5" fill="#b91c1c" />
        <rect x="5" y="7" width="6" height="5" fill="#dc2626" />
        <rect x="5" y="10" width="6" height="1" fill="#e2e8f0" />
        <rect x="12" y="3" width="1" height="6" fill="#e2e8f0" />
        <rect x="11" y="8" width="3" height="1" fill="#f59e0b" />
        <rect x="5" y="12" width="2" height="3" fill="#451a03" />
        <rect x="9" y="12" width="2" height="3" fill="#451a03" />
      </svg>
    );
  }

  if (variant === 'mage') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
        <rect x="7" y="0" width="3" height="1" fill="#5b21b6" />
        <rect x="5" y="1" width="6" height="2" fill="#5b21b6" />
        <rect x="5" y="2" width="6" height="1" fill="#fbbf24" />
        <rect x="3" y="3" width="10" height="1" fill="#5b21b6" />
        <rect x="5" y="4" width="6" height="3" fill="#fde0c3" />
        <rect x="6" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="9" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="4" y="7" width="8" height="6" fill="#6d28d9" />
        <rect x="5" y="10" width="6" height="1" fill="#fbbf24" />
        <rect x="12" y="4" width="1" height="10" fill="#92400e" />
        <rect x="11" y="2" width="3" height="2" fill="#38bdf8" />
        <rect x="5" y="13" width="2" height="2" fill="#1e1b4b" />
        <rect x="9" y="13" width="2" height="2" fill="#1e1b4b" />
      </svg>
    );
  }

  if (variant === 'archer') {
    return (
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
        <rect x="11" y="1" width="2" height="1" fill="#86efac" />
        <rect x="4" y="2" width="8" height="2" fill="#15803d" />
        <rect x="4" y="3" width="1" height="3" fill="#15803d" />
        <rect x="5" y="4" width="6" height="3" fill="#f6c89f" />
        <rect x="6" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="9" y="5" width="1" height="1" fill="#0f172a" />
        <rect x="3" y="7" width="2" height="5" fill="#064e3b" />
        <rect x="5" y="7" width="6" height="5" fill="#166534" />
        <rect x="5" y="10" width="6" height="1" fill="#86efac" />
        <rect x="12" y="5" width="1" height="6" fill="#a16207" />
        <rect x="11" y="6" width="1" height="4" fill="#e5e7eb" />
        <rect x="5" y="12" width="2" height="3" fill="#713f12" />
        <rect x="9" y="12" width="2" height="3" fill="#713f12" />
      </svg>
    );
  }

  // Knight
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <rect x="7" y="0" width="2" height="2" fill="#f59e0b" />
      <rect x="4" y="2" width="8" height="4" fill="#cbd5e1" />
      <rect x="6" y="4" width="4" height="1" fill="#1e293b" />
      <rect x="2" y="7" width="3" height="5" fill="#cbd5e1" />
      <rect x="3" y="8" width="1" height="3" fill="#facc15" />
      <rect x="5" y="7" width="6" height="5" fill="#1d4ed8" />
      <rect x="5" y="10" width="6" height="1" fill="#f59e0b" />
      <rect x="12" y="5" width="1" height="5" fill="#f8fafc" />
      <rect x="11" y="9" width="3" height="1" fill="#facc15" />
      <rect x="5" y="12" width="2" height="3" fill="#334155" />
      <rect x="9" y="12" width="2" height="3" fill="#334155" />
    </svg>
  );
}
