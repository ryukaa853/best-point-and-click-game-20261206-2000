// The sound bank: every sound is a tiny synthesised blip from the Web Audio
// API, so the game ships no audio files and makes no network request. The
// context is built on the first click (browsers forbid sound before a
// gesture), and the mute button silences it without stopping the game.
export function createSoundBank() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;
        context = new AudioContext();
      } catch {
        return null;
      }
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  /** One oscillator note: a frequency, a length, a wave shape, a volume. */
  function tone(frequency, seconds, type, volume, when = 0) {
    const ctx = ensureContext();
    if (ctx === null || muted) return;
    const start = ctx.currentTime + when;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.05);
  }

  return {
    /** Call on the first pointer press, so later sounds are allowed. */
    unlock() {
      ensureContext();
    },
    setMuted(value) {
      muted = value;
    },
    isMuted() {
      return muted;
    },
    /** A plain click: one short square blip. */
    click() {
      tone(660, 0.07, 'square', 0.05);
    },
    /** Picking something up: two rising sine notes. */
    pickup() {
      tone(523, 0.12, 'sine', 0.09);
      tone(784, 0.18, 'sine', 0.09, 0.09);
    },
    /** A puzzle step landing: a rising three-note arpeggio. */
    success() {
      tone(523, 0.12, 'triangle', 0.09);
      tone(659, 0.12, 'triangle', 0.09, 0.1);
      tone(784, 0.22, 'triangle', 0.1, 0.2);
    },
    /** A refusal: one low buzz. */
    error() {
      tone(140, 0.18, 'sawtooth', 0.05);
    },
    /** The signal bell: three slow tolls, each a struck sine that rings out. */
    bell() {
      tone(392, 0.9, 'sine', 0.12);
      tone(392, 0.9, 'sine', 0.12, 0.55);
      tone(392, 1.4, 'sine', 0.14, 1.1);
      tone(784, 0.5, 'sine', 0.05, 1.1);
    },
    /** Footsteps while Mira walks: a soft tap, throttled by the caller. */
    step() {
      tone(220, 0.05, 'triangle', 0.02);
    },
  };
}
