// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The session moves between four screens: title, play, the breathing cue, and the
// good-night screen after the last breath.
//
// ?seed=N fixes the scramble and the stars. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BOARD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_COMPLETE, EVENT_SETTLE } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATHING, SCREEN_DONE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world, true, world.soundLevel());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each rest.
  function announce(message) {
    status.textContent = message;
  }

  function beginSession() {
    world.state.phase = 'play';
    screen = SCREEN_PLAY;
    sound.ensure();
    announce('Playing. Turn each piece until the picture rests.');
  }

  function handleInput() {
    const actions = input.takeActions();
    const turn = input.takeTurnRequest();
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (screen === SCREEN_TITLE) {
      if (turn >= 0 || actions & ACTION_CONFIRM) beginSession();
    } else if (screen === SCREEN_DONE) {
      if (turn >= 0 || actions & ACTION_CONFIRM) {
        world.reset();
        beginSession();
      }
    } else if (screen === SCREEN_PLAY && turn >= 0) {
      world.turnWedge(turn);
    }
  }

  function step() {
    const events = world.step(STEP);
    if (events & EVENT_SETTLE) {
      sound.chime();
      const rested = world.settledCount();
      announce(`A piece rests. ${rested} of ${BOARD.wedges} at rest.`);
    }
    if (events & EVENT_COMPLETE) {
      screen = SCREEN_BREATHING;
      announce('The picture is at rest. Breathe in, slow and easy.');
    }
    if (world.state.phase === 'done' && screen === SCREEN_BREATHING) {
      screen = SCREEN_DONE;
      announce('Sleep well. Press Space to begin again.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleInput();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    sound.setLevel(world.soundLevel());
    renderer.draw(world.state, screen, world, !sound.isMuted(), world.soundLevel());
  }

  announce('Lullock. Press Space or click to begin.');
  // A read-only handle for testing and screenshots: the world and the screen it is on.
  window.__lullock = { world, get screen() { return screen; } };
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
