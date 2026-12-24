'use client';

import type { GameSettings } from './types';

class QuestAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private speechEnabled = true;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  applySettings(settings: GameSettings): void {
    this.sfxEnabled = settings.sfxEnabled;
    this.speechEnabled = settings.speechEnabled;
    const prevMusic = this.musicEnabled;
    this.musicEnabled = settings.musicEnabled;
    if (this.musicEnabled && !prevMusic) {
      this.startAmbientMusic();
    } else if (!this.musicEnabled && prevMusic) {
      this.stopAmbientMusic();
    }
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    volume = 0.12,
    delaySec = 0,
    endFreq?: number
  ): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playButton(): void {
    this.playTone(520, 0.07, 'sine', 0.08, 0, 660);
  }

  playCorrect(): void {
    this.playTone(523.25, 0.1, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.12, 0.07);
    this.playTone(783.99, 0.16, 'triangle', 0.11, 0.14);
  }

  playAttack(): void {
    this.playTone(260, 0.12, 'sawtooth', 0.1, 0, 110);
    this.playTone(420, 0.09, 'square', 0.07, 0.05, 180);
  }

  playCrit(): void {
    this.playTone(440, 0.1, 'sawtooth', 0.13, 0, 880);
    this.playTone(660, 0.14, 'square', 0.11, 0.07, 1175);
    this.playTone(1046.5, 0.22, 'triangle', 0.13, 0.14, 1318);
  }

  playSpecial(): void {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, i % 2 === 0 ? 'sawtooth' : 'triangle', 0.11, i * 0.055);
    });
  }

  playWrong(): void {
    this.playTone(240, 0.16, 'sawtooth', 0.1, 0, 175);
    this.playTone(170, 0.22, 'sawtooth', 0.1, 0.13, 120);
  }

  playChest(): void {
    const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    arpeggio.forEach((n, i) => {
      this.playTone(n, 0.2, 'triangle', 0.11, i * 0.075);
    });
  }

  playLevelUp(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    fanfare.forEach((n, i) => {
      this.playTone(n, i === fanfare.length - 1 ? 0.35 : 0.14, 'triangle', 0.13, i * 0.09);
    });
  }

  playVictory(): void {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.4 : 0.14, 'triangle', 0.12, i * 0.09);
    });
  }

  playDefeat(): void {
    const notes = [329.63, 293.66, 261.63, 196.0];
    notes.forEach((n, i) => {
      this.playTone(n, 0.26, 'sine', 0.1, i * 0.14);
    });
  }

  playUnlock(): void {
    this.playTone(440, 0.15, 'triangle', 0.1, 0);
    this.playTone(554.37, 0.15, 'triangle', 0.1, 0.1);
    this.playTone(659.25, 0.25, 'triangle', 0.12, 0.2);
  }

  startAmbientMusic(): void {
    if (!this.musicEnabled || this.musicTimer || typeof window === 'undefined') return;
    // Gentle pastoral pentatonic melody loop
    const melody = [261.63, 293.66, 329.63, 392.0, 329.63, 293.66, 220.0, 261.63];
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const freq = melody[this.musicStep % melody.length];
      this.musicStep += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    }, 750);
  }

  stopAmbientMusic(): void {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  speakEnglish(text: string): void {
    if (!this.speechEnabled || typeof window === 'undefined') return;
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;
    const clean = text.trim();
    if (!clean) return;

    try {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = 'en-US';
      utterance.rate = 0.94;
      utterance.pitch = 1.0;
      synth.speak(utterance);
    } catch {
      // Silently ignore on unsupported browsers/devices
    }
  }

  dispose(): void {
    this.stopAmbientMusic();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const questAudio = new QuestAudioEngine();
