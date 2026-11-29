// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, so the frame is what a short session
// really looks like and the same seed always gives the same frame:
// start shows the bright opening, play the picture half settled and the room half dim,
// end the closing breathing cue at the middle of its first slow breath in.

import { BOARD, STEP } from './config.js';
import { stepSeconds } from './world.js';
import { SCREEN_BREATHING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SETTLED = 5;

/** Rest pieces in order until `count` of them are at rest, stepping between each turn. */
function restPieces(world, count) {
  let rested = 0;
  for (let index = 0; index < BOARD.wedges && rested < count; index += 1) {
    if (world.restWedge(index)) {
      rested += 1;
      // A turn takes 1.5 seconds; step a little past it so the piece is truly at rest.
      stepSeconds(world, 1.8);
    }
  }
  return rested;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    stepSeconds(world, START_SECONDS);
    return { screen: SCREEN_TITLE };
  }
  world.state.phase = 'play';
  const wanted = name === 'end' ? BOARD.wedges : PLAY_SETTLED;
  restPieces(world, wanted);
  stepSeconds(world, 2);
  if (name === 'end') {
    // The world is in breathing now; hold it at the middle of its first breath in, where
    // the circle is wide and the cue reads at a glance.
    world.state.breathTime = 2;
    return { screen: SCREEN_BREATHING };
  }
  return { screen: SCREEN_PLAY };
}
