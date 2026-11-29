// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The round night picture the puzzle is made of: eight wedge pieces around one hub. */
export const BOARD = {
  cx: 640,
  cy: 352,
  radius: 296,
  hubRadius: 44,
  wedges: 8,
  /** Degrees one click turns a piece. */
  turnDegrees: 45,
  /** Seconds one gentle turn takes. */
  turnSeconds: 1.5,
  /** Degrees per second the whole dial drifts while you play: slow, never hurried. */
  driftDegreesPerSecond: 0.6,
};

/** How dark the scene gets: 0 is the bright opening, 1 is the deep end of the session. */
export const DIM = {
  /** Darkness at a fully settled picture, before the breathing cue deepens it further. */
  settledMax: 0.58,
  /** Darkness during the breathing cue. */
  breathing: 0.82,
  /** How fast the darkness chases its target, per second: slow, never a jump. */
  approachPerSecond: 0.22,
};

/** The closing breathing cue: slow breaths in and out, three of them, then good night. */
export const BREATH = {
  inSeconds: 4,
  outSeconds: 6,
  cycles: 3,
};

/** The soft hum's volume: it starts low and fades as the picture settles. */
export const SOUND = {
  startGain: 0.14,
  settledGain: 0.03,
};

export const PALETTE = {
  pageTop: '#131a3e',
  pageBottom: '#070a1d',
  rim: '#8d97c4',
  rimDim: '#5d6691',
  gap: '#0b1026',
  hub: '#e8d9a8',
  hubMark: '#8a6f3c',
  text: '#e9ebf7',
  muted: '#a7aed1',
  faint: '#7c84ad',
  gold: '#f2d492',
  breatheRing: '#cfd6f2',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
