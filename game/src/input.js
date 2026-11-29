// Keyboard and pointer input. Arrow keys choose a piece, Space turns it, a click turns
// the piece it lands on, and M quiets the hum. One-shot presses are queued as bit flags
// and taken once by the loop, so a press between two frames is never lost or counted twice.

import { BOARD, FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

const SELECT_LEFT = new Set(['ArrowLeft', 'KeyA']);
const SELECT_RIGHT = new Set(['ArrowRight', 'KeyD']);
const TURN = new Set(['Space', 'Enter', 'ArrowUp', 'KeyW']);
const MUTE = new Set(['KeyM']);

export function createInput(canvas, world) {
  let actions = 0;
  /** The piece a click or a key press just asked to turn, or -1 when there is none. */
  let turnRequest = -1;

  /** The board point, in field coordinates, under a pointer event. */
  function fieldPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const offsetX = (rect.width - FIELD.width * scale) / 2;
    const offsetY = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (SELECT_LEFT.has(event.code)) {
      world.state.selected = (world.state.selected + BOARD.wedges - 1) % BOARD.wedges;
    } else if (SELECT_RIGHT.has(event.code)) {
      world.state.selected = (world.state.selected + 1) % BOARD.wedges;
    } else if (TURN.has(event.code)) {
      if (!event.repeat) turnRequest = world.state.selected;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else {
      return;
    }
    event.preventDefault();
  });
  // A key released while the tab is hidden never sends keyup: nothing here is held, so
  // there is nothing to let go of.

  canvas.addEventListener('pointermove', (event) => {
    const point = fieldPoint(event);
    world.state.hover = world.wedgeAt(point.x, point.y);
  });
  canvas.addEventListener('pointerleave', () => {
    world.state.hover = -1;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = fieldPoint(event);
    const wedge = world.wedgeAt(point.x, point.y);
    if (wedge >= 0) {
      world.state.selected = wedge;
      turnRequest = wedge;
    } else {
      actions |= ACTION_CONFIRM;
    }
  });

  return {
    /** One-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The piece the player just asked to turn, or -1 when there is none. */
    takeTurnRequest() {
      const requested = turnRequest;
      turnRequest = -1;
      return requested;
    },
  };
}
