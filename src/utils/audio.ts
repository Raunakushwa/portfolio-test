/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Generates custom, clean synthesized chip sounds dynamically on-the-fly.
 * Bypasses the need for static audio files, ensuring instant loaded, lightweight results.
 */
export const playTerminalSound = (
  type: 'keypress' | 'enter' | 'error' | 'boot',
  enabled: boolean
) => {
  if (!enabled) return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'keypress':
        // Lightweight organic mechanical typewriter keyboard click
        osc.type = 'sine';
        osc.frequency.setValueAtTime(650, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.04);
        gainNode.gain.setValueAtTime(0.008, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        osc.start(now);
        osc.stop(now + 0.045);
        break;

      case 'enter':
        // Satisfying heavy return carriage chime sound keypress
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);
        gainNode.gain.setValueAtTime(0.015, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.11);
        break;

      case 'error':
        // Cybernetic alert notify chime (sawtooth oscillation bleep)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(90, now + 0.15);
        gainNode.gain.setValueAtTime(0.015, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
        break;

      case 'boot':
        // A high feedback nostalgic retro terminal dialing chirp on initiation
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(1000, now + 0.25);
        gainNode.gain.setValueAtTime(0.012, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
        break;

      default:
        break;
    }
  } catch (_err) {
    // Intercept permission constraints gracefully if the browser rejects initial play requests
  }
};
