// Everything the player sees: the night sky, the round puzzle, the dimming room, the
// quieting sound, and the closing breathing cue. The renderer paints only what the world
// holds, so a screenshot staged from the world is exactly what a player sees.

import { BOARD, BREATH, FIELD, FONT, PALETTE } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHING = 'breathing';
export const SCREEN_DONE = 'done';

const PICTURE_SIZE = 720;
const WEDGE_DEGREES = 360 / BOARD.wedges;

/** The faint stars behind the board, fixed in place, twinkling very slowly. */
function makeSkyStars() {
  const random = createRandom(7);
  const stars = [];
  for (let index = 0; index < 70; index += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      size: 0.6 + random() * 1.4,
      phase: random() * Math.PI * 2,
    });
  }
  return stars;
}

/** A small crescent, the mark of a piece at rest. */
function crescent(ctx, x, y, radius, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.pageBottom;
  ctx.beginPath();
  ctx.arc(x + radius * 0.5, y - radius * 0.25, radius * 0.82, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const skyStars = makeSkyStars();

  function fit() {
    const width = canvas.clientWidth || FIELD.width;
    const height = canvas.clientHeight || FIELD.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    // Scale the 1280x720 field to fit, centred, with no stretch.
    const viewScale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const offsetX = (canvas.width - FIELD.width * viewScale) / 2;
    const offsetY = (canvas.height - FIELD.height * viewScale) / 2;
    ctx.setTransform(viewScale, 0, 0, viewScale, offsetX, offsetY);
  }

  function drawSky(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.pageTop);
    gradient.addColorStop(1, PALETTE.pageBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    for (const star of skyStars) {
      const alpha = 0.25 + 0.25 * (1 + Math.sin(state.time * 0.25 + star.phase)) / 2;
      ctx.fillStyle = `rgba(223, 230, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function wedgePath(radius, index) {
    const start = ((index * WEDGE_DEGREES - 90) * Math.PI) / 180;
    const end = (((index + 1) * WEDGE_DEGREES - 90) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, start, end);
    ctx.closePath();
  }

  function drawBoard(state, screen) {
    const scale = (BOARD.radius * 2) / PICTURE_SIZE;
    ctx.save();
    ctx.translate(BOARD.cx, BOARD.cy);
    ctx.rotate((state.boardAngle * Math.PI) / 180);
    ctx.scale(scale, scale);
    // Each wedge: its own slice of the picture, turned by however far the player turned it.
    for (let index = 0; index < BOARD.wedges; index += 1) {
      const wedge = state.wedges[index];
      ctx.save();
      ctx.rotate((wedge.angle * Math.PI) / 180);
      wedgePath(PICTURE_SIZE / 2, index);
      ctx.clip();
      ctx.drawImage(state.picture, -PICTURE_SIZE / 2, -PICTURE_SIZE / 2);
      ctx.restore();
    }
    // The thin gaps between the pieces, and the rim that holds them.
    ctx.strokeStyle = PALETTE.gap;
    ctx.lineWidth = 5;
    for (let index = 0; index < BOARD.wedges; index += 1) {
      wedgePath(PICTURE_SIZE / 2, index);
      ctx.stroke();
    }
    ctx.strokeStyle = PALETTE.rim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, PICTURE_SIZE / 2, 0, Math.PI * 2);
    ctx.stroke();
    // A soft gold arc on every piece that has come to rest.
    ctx.strokeStyle = 'rgba(242, 212, 146, 0.85)';
    ctx.lineWidth = 7;
    for (let index = 0; index < BOARD.wedges; index += 1) {
      if (!state.wedges[index].settled) continue;
      const start = ((index * WEDGE_DEGREES - 90) * Math.PI) / 180;
      const end = (((index + 1) * WEDGE_DEGREES - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(0, 0, PICTURE_SIZE / 2 - 6, start, end);
      ctx.stroke();
    }
    // The piece the keyboard is pointing at, and the one under the pointer.
    const highlight = state.hover >= 0 ? state.hover : screen === SCREEN_PLAY ? state.selected : -1;
    if (highlight >= 0) {
      ctx.strokeStyle = 'rgba(233, 235, 247, 0.55)';
      ctx.lineWidth = 4;
      const start = ((highlight * WEDGE_DEGREES - 90) * Math.PI) / 180;
      const end = (((highlight + 1) * WEDGE_DEGREES - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(0, 0, PICTURE_SIZE / 2 - 14, start, end);
      ctx.stroke();
    }
    ctx.restore();

    // The hub at the middle: a small brass moon that never turns.
    ctx.fillStyle = PALETTE.hub;
    ctx.beginPath();
    ctx.arc(BOARD.cx, BOARD.cy, BOARD.hubRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(BOARD.cx, BOARD.cy, BOARD.hubRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.hubMark;
    ctx.beginPath();
    ctx.arc(BOARD.cx - 4, BOARD.cy - 2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hub;
    ctx.beginPath();
    ctx.arc(BOARD.cx + 5, BOARD.cy - 8, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  /** The darkness over the scene: it grows with the settled pieces, never in a jump. */
  function drawDim(state) {
    if (state.dim <= 0) return;
    ctx.fillStyle = `rgba(4, 6, 16, ${state.dim.toFixed(3)})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function text(message, x, y, size, colour, weight = 400) {
    ctx.fillStyle = colour;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(message, x, y);
  }

  function drawHud(state, screen, soundOn, soundLevel) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText('Lullock', 36, 34);
    // Pieces at rest: eight small crescents across the top right, filling in as they settle.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 16px ${FONT}`;
    ctx.fillText('pieces at rest', 1010, 34);
    for (let index = 0; index < BOARD.wedges; index += 1) {
      const x = 1140 + index * 17;
      crescent(ctx, x, 34, 6, state.wedges[index].settled ? PALETTE.gold : 'rgba(167, 174, 209, 0.35)');
    }
    // The sound, getting quieter: four bars that sink as the room quiets.
    const bars = soundOn ? Math.max(1, Math.round(soundLevel * 4)) : 0;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 16px ${FONT}`;
    ctx.fillText(soundOn ? 'sound' : 'sound off · M', 36, 688);
    for (let index = 0; index < 4; index += 1) {
      const height = 5 + index * 3;
      ctx.fillStyle = index < bars ? PALETTE.muted : 'rgba(167, 174, 209, 0.25)';
      ctx.fillRect(112 + index * 9, 688 - height / 2, 5, height);
    }
    // One gentle line at the bottom, saying where the session is.
    let hint = '';
    if (screen === SCREEN_PLAY) {
      const settled = state.wedges.filter((wedge) => wedge.settled).length;
      if (settled === 0) hint = 'Turn a piece to let it rest. Click it, or choose with ← → and press Space.';
      else if (settled === BOARD.wedges - 1) hint = 'One piece left. There is no hurry.';
      else hint = 'The room grows darker as the picture settles.';
    } else if (screen === SCREEN_BREATHING) hint = 'Follow the circle. Slow in, slower out.';
    if (hint) text(hint, FIELD.width / 2, 688, 19, PALETTE.muted);
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(7, 10, 29, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('Lullock', FIELD.width / 2, 118, 76, PALETTE.text, 300);
    text('a bedtime puzzle', FIELD.width / 2, 168, 24, PALETTE.gold);
    text('Turn each piece until the night picture rests.', FIELD.width / 2, 596, 22, PALETTE.text);
    text('Click a piece, or choose with ← → and turn it with Space.', FIELD.width / 2, 626, 19, PALETTE.muted);
    text('No score. No timer. No hurry.', FIELD.width / 2, 656, 19, PALETTE.muted);
    const pulse = 0.65 + 0.35 * Math.sin(state.time * 1.2);
    text('Click or press Space to begin', FIELD.width / 2, 700, 20, `rgba(233, 235, 247, ${pulse.toFixed(3)})`);
  }

  function drawBreathing(state, world) {
    ctx.fillStyle = 'rgba(4, 6, 16, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const breath = world.breath();
    // The circle grows as you breathe in and shrinks as you breathe out, with a faint
    // trailing halo a breath behind it, so the motion stays soft and unhurried.
    const radius = breath.phase === 'in' ? 92 + breath.ratio * 78 : 170 - breath.ratio * 78;
    const haloRatio = breath.phase === 'in' ? Math.max(0, breath.ratio - 0.25) : Math.min(1, breath.ratio + 0.25);
    const haloRadius = breath.phase === 'in' ? 92 + haloRatio * 78 : 170 - haloRatio * 78;
    ctx.strokeStyle = 'rgba(207, 214, 242, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, 330, haloRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(207, 214, 242, 0.07)';
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, 330, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.breatheRing;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(FIELD.width / 2, 330, radius, 0, Math.PI * 2);
    ctx.stroke();
    text(breath.phase === 'in' ? 'breathe in…' : 'breathe out…', FIELD.width / 2, 330, 40, PALETTE.text, 300);
    text(`breath ${Math.min(breath.cycle + 1, BREATH.cycles)} of ${BREATH.cycles}`, FIELD.width / 2, 470, 19, PALETTE.muted);
    text('The picture is at rest. Let the night take it from here.', FIELD.width / 2, 560, 20, PALETTE.text);
  }

  function drawDone() {
    ctx.fillStyle = 'rgba(4, 6, 16, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('Sleep well.', FIELD.width / 2, 300, 58, PALETTE.text, 300);
    text('The picture is at rest, the room is dark, the hum is quiet.', FIELD.width / 2, 372, 21, PALETTE.muted);
    text('Press Space to begin again.', FIELD.width / 2, 430, 20, PALETTE.text);
  }

  /** Paint one frame: sky, board, dimming, the quieting sound, and the screen over it. */
  function draw(state, screen, world, soundOn, soundLevel) {
    fit();
    drawSky(state);
    drawBoard(state, screen);
    drawDim(state);
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_BREATHING) drawBreathing(state, world);
    else if (screen === SCREEN_DONE) drawDone();
    drawHud(state, screen, soundOn, soundLevel);
  }

  return { draw };
}
