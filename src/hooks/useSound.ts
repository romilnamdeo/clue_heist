import { useCallback, useRef } from 'react';

type SoundEffect = 'clue' | 'correct' | 'incorrect' | 'achievement' | 'complete';

/**
 * Lightweight Web Audio API synthesizer for arcade sound effects.
 * Zero external audio assets; only plays after user interaction when enabled.
 */
export function useSound(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const play = useCallback(
    (effect: SoundEffect) => {
      if (!enabled || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        if (!ctxRef.current) {
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        const now = ctx.currentTime;
        const playTone = (freq: number, duration: number, offset = 0, type: OscillatorType = 'triangle', gainPeak = 0.08) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now + offset);
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.exponentialRampToValueAtTime(gainPeak, now + offset + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + duration + 0.02);
        };

        switch (effect) {
          case 'clue':
            playTone(520, 0.09, 0, 'sine', 0.06);
            playTone(680, 0.11, 0.05, 'sine', 0.05);
            break;
          case 'correct':
            playTone(523.25, 0.12, 0, 'triangle', 0.08);
            playTone(659.25, 0.12, 0.08, 'triangle', 0.08);
            playTone(783.99, 0.22, 0.16, 'triangle', 0.09);
            break;
          case 'incorrect':
            playTone(260, 0.14, 0, 'sawtooth', 0.04);
            playTone(196, 0.22, 0.1, 'sawtooth', 0.04);
            break;
          case 'achievement':
            playTone(587.33, 0.12, 0, 'triangle', 0.08);
            playTone(783.99, 0.12, 0.09, 'triangle', 0.08);
            playTone(987.77, 0.14, 0.18, 'triangle', 0.08);
            playTone(1174.66, 0.28, 0.27, 'triangle', 0.09);
            break;
          case 'complete':
            playTone(440, 0.12, 0, 'triangle', 0.07);
            playTone(554.37, 0.12, 0.1, 'triangle', 0.07);
            playTone(659.25, 0.14, 0.2, 'triangle', 0.07);
            playTone(880, 0.3, 0.3, 'triangle', 0.09);
            break;
        }
      } catch {
        // Ignore Web Audio errors on restricted devices
      }
    },
    [enabled],
  );

  return { play };
}
