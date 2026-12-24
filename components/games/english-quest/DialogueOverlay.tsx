'use client';

import React, { useEffect, useState } from 'react';
import { ChevronRight, ScrollText } from 'lucide-react';
import type { DialoguePayload } from '@/lib/games/english-quest/types';
import PixelAvatarSvg from './PixelAvatarSvg';

interface DialogueOverlayProps {
  dialogue: DialoguePayload;
  onClose: () => void;
}

export default function DialogueOverlay({ dialogue, onClose }: DialogueOverlayProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const isLastLine = lineIndex >= dialogue.lines.length - 1;

  useEffect(() => {
    setLineIndex(0);
  }, [dialogue]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        if (isLastLine) {
          onClose();
        } else {
          setLineIndex((i) => i + 1);
        }
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isLastLine, onClose]);

  return (
    <div className="absolute inset-0 z-30 flex items-end justify-center bg-slate-950/35 p-3 sm:p-6">
      <div className="w-full max-w-2xl rounded-3xl border-2 border-emerald-400/50 bg-slate-950/95 p-4 sm:p-6 text-white shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/90 p-2 shrink-0">
            <PixelAvatarSvg variant="elder" className="w-14 h-14 sm:w-16 sm:h-16" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div className="text-base sm:text-lg font-black text-emerald-300">
                  {dialogue.speaker}
                </div>
                <div className="text-[11px] font-semibold text-slate-400">
                  {dialogue.speakerRole}
                </div>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {lineIndex + 1} / {dialogue.lines.length}
              </span>
            </div>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-100 min-h-[3rem]">
              “{dialogue.lines[lineIndex]}”
            </p>

            <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 flex items-center justify-between gap-2 flex-wrap text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-amber-200">
                <ScrollText className="w-3.5 h-3.5 text-amber-400" />
                {dialogue.questObjective}
              </span>
              <span className="font-mono font-bold text-emerald-300">
                {dialogue.questProgressText}
              </span>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (isLastLine) onClose();
                  else setLineIndex((i) => i + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm px-5 py-2.5 transition active:scale-95"
              >
                {isLastLine ? 'Accept & Continue' : 'Next'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
