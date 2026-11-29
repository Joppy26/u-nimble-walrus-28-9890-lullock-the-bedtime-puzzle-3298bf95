// The puzzle's state: eight wedge pieces, how far each has turned, how dark and quiet
// the room has grown, and the closing breathing cue. Everything the renderer paints and
// everything the screenshots stage comes from here, and it all advances in fixed steps,
// so the same seed and the same steps always give the same session.

import { BOARD, BREATH, DIM, STEP } from './config.js';
import { createNightPicture } from './picture.js';

export const EVENT_SETTLE = 1;
export const EVENT_COMPLETE = 2;

/** A turn eased in and out, so no piece ever snaps or jumps. */
function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/** The world: the picture, the pieces, the dimming and the breathing cue. */
export function createWorld(random) {
  const picture = createNightPicture(random);
  const state = {
    picture,
    /** One entry per wedge: where it is turning from, where it is turning to, and how far along. */
    wedges: [],
    /** How far the whole dial has drifted from where it began, in degrees. */
    boardAngle: 0,
    /** Darkness now, eased toward its target so it never jumps. */
    dim: 0,
    /** The piece the keyboard is pointing at, and the one the pointer is over. */
    selected: 0,
    hover: -1,
    /** title, play, breathing, or done (the good-night screen after the last breath). */
    phase: 'title',
    /** Seconds into the breathing cue. */
    breathTime: 0,
    /** Seconds since the session began. */
    time: 0,
  };

  /** A fresh scramble: every piece starts turned away from rest, by a seeded amount. */
  function reset() {
    state.wedges = [];
    for (let index = 0; index < BOARD.wedges; index += 1) {
      // A turn of 45 to 315 degrees: no piece starts at rest, so there is a puzzle to solve.
      const turn = 45 + Math.floor(random() * 7) * 45;
      state.wedges.push({ from: turn, to: turn, angle: turn, progress: 1, settled: false });
    }
    state.boardAngle = 0;
    state.dim = 0;
    state.selected = 0;
    state.hover = -1;
    state.phase = 'title';
    state.breathTime = 0;
    state.time = 0;
  }

  function settledCount() {
    let count = 0;
    for (const wedge of state.wedges) if (wedge.settled) count += 1;
    return count;
  }

  /** How dark the room should be: it follows the settled pieces on a smooth curve, so
   * the dimming gathers gently and deepens toward the end, then deepens for breathing. */
  function dimTarget() {
    if (state.phase === 'breathing' || state.phase === 'done') return DIM.breathing;
    const p = settledCount() / BOARD.wedges;
    const eased = p * p * (3 - 2 * p);
    return eased * DIM.settledMax;
  }

  /** How loud the hum should be: it fades as the picture settles. */
  function soundLevel() {
    return 1 - state.dim / DIM.breathing;
  }

  /** Turn one piece a gentle 45 degrees clockwise. A piece already turning waits its turn. */
  function turnWedge(index) {
    const wedge = state.wedges[index];
    if (!wedge || wedge.progress < 1) return false;
    wedge.from = wedge.angle;
    wedge.to = wedge.angle + BOARD.turnDegrees;
    wedge.progress = 0;
    wedge.settled = false;
    return true;
  }

  /** Turn a piece until it rests: the shortest way home, used by the screenshot scenes. */
  function restWedge(index) {
    const wedge = state.wedges[index];
    if (!wedge || wedge.progress < 1) return false;
    const remainder = ((wedge.angle % 360) + 360) % 360;
    // A piece already at rest turns one slow full circle, so the scene still shows a turn.
    const forward = remainder === 0 ? 360 : 360 - remainder;
    wedge.from = wedge.angle;
    wedge.to = wedge.angle + forward;
    wedge.progress = 0;
    wedge.settled = false;
    return true;
  }

  /** Which wedge a point on the board falls in, or -1 when it is off the board. */
  function wedgeAt(x, y) {
    const dx = x - BOARD.cx;
    const dy = y - BOARD.cy;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < BOARD.hubRadius || distance > BOARD.radius) return -1;
    const angle = ((((Math.atan2(dy, dx) * 180) / Math.PI - state.boardAngle + 450) % 360) + 360) % 360;
    return Math.floor(angle / (360 / BOARD.wedges)) % BOARD.wedges;
  }

  /** Advance the world one fixed step. Returns EVENT_SETTLE and EVENT_COMPLETE bits. */
  function step(dt) {
    let events = 0;
    state.time += dt;
    state.boardAngle = (state.boardAngle + BOARD.driftDegreesPerSecond * dt) % 360;

    for (const wedge of state.wedges) {
      if (wedge.progress >= 1) continue;
      wedge.progress = Math.min(1, wedge.progress + dt / BOARD.turnSeconds);
      wedge.angle = wedge.from + (wedge.to - wedge.from) * easeInOut(wedge.progress);
      if (wedge.progress >= 1) {
        wedge.angle = wedge.to;
        if (((wedge.to % 360) + 360) % 360 === 0) {
          wedge.settled = true;
          events |= EVENT_SETTLE;
        }
      }
    }

    // The darkness chases its target slowly, so the dimming is a smooth build, never a step.
    const target = dimTarget();
    const rate = DIM.approachPerSecond * dt;
    state.dim += Math.max(-rate, Math.min(rate, target - state.dim));

    if (state.phase === 'play' && settledCount() === BOARD.wedges) {
      state.phase = 'breathing';
      state.breathTime = 0;
      events |= EVENT_COMPLETE;
    }
    if (state.phase === 'breathing') {
      state.breathTime += dt;
      if (state.breathTime >= BREATH.cycles * (BREATH.inSeconds + BREATH.outSeconds)) {
        state.phase = 'done';
      }
    }
    return events;
  }

  /** Where the breathing cue is: which breath, in or out, and how far through it. */
  function breath() {
    const cycleSeconds = BREATH.inSeconds + BREATH.outSeconds;
    const cycle = Math.floor(state.breathTime / cycleSeconds);
    const within = state.breathTime - cycle * cycleSeconds;
    if (within < BREATH.inSeconds) {
      return { cycle, phase: 'in', ratio: easeInOut(within / BREATH.inSeconds) };
    }
    return { cycle, phase: 'out', ratio: easeInOut((within - BREATH.inSeconds) / BREATH.outSeconds) };
  }

  reset();

  return {
    state,
    reset,
    settledCount,
    soundLevel,
    turnWedge,
    restWedge,
    wedgeAt,
    step,
    breath,
  };
}

/** Step a world forward a fixed number of seconds, in fixed steps, for a screenshot scene. */
export function stepSeconds(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) world.step(STEP);
}
