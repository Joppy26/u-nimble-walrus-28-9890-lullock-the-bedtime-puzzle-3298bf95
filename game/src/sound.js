// The sound of the room: a soft low hum that starts when the session begins and fades
// as the picture settles, with a quiet chime each time a piece comes to rest. It is made
// with the Web Audio API alone, so the game loads no sound file and makes no request.
// Nothing here throws: where audio is unavailable the game simply stays silent.

import { SOUND } from './config.js';

export function createSound() {
  let context = null;
  let master = null;
  let muted = false;
  let level = 1;

  /** Start the hum, on the player's first gesture: browsers allow sound only after one. */
  function ensure() {
    if (context || typeof window.AudioContext === 'undefined') return;
    try {
      context = new window.AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      // Two low sines, a fifth apart, through a low filter: a warm, steady hum.
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.connect(master);
      for (const frequency of [96, 144.5]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.connect(filter);
        voice.start();
      }
      // A slow swell, rising and falling over about twenty seconds, like slow breathing.
      const swell = context.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 0.05;
      const swellGain = context.createGain();
      swellGain.gain.value = 0.25;
      swell.connect(swellGain);
      swellGain.connect(master.gain);
      swell.start();
    } catch {
      context = null;
      master = null;
    }
  }

  /** Set how quiet the room has grown: 1 is the opening hum, 0 is silence. */
  function setLevel(next) {
    level = Math.max(0, Math.min(1, next));
    if (!context || !master) return;
    try {
      const gain = muted ? 0 : SOUND.settledGain + (SOUND.startGain - SOUND.settledGain) * level;
      master.gain.setTargetAtTime(gain, context.currentTime, 0.8);
    } catch {
      // A gain that will not move is not worth stopping the game over.
    }
  }

  /** One soft chime when a piece comes to rest. */
  function chime() {
    if (!context || !master || muted) return;
    try {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = 528;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.05, context.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.4);
      voice.connect(gain);
      gain.connect(master);
      voice.start();
      voice.stop(context.currentTime + 1.5);
    } catch {
      // Silence is always an acceptable fallback.
    }
  }

  function toggleMute() {
    muted = !muted;
    setLevel(level);
    return muted;
  }

  return { ensure, setLevel, chime, toggleMute, isMuted: () => muted };
}
