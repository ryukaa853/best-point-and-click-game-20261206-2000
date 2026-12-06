// Boot and the one loop: Mira walks toward her target in fixed steps, the
// painter draws what is there, and an action fires the moment she arrives.
// ?shot=start|play|end stages that scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot.
//
// ?seed=N is accepted and ignored: the cottage holds no dice, so every game
// plays the same and every screenshot of a scene is the same frame.
import { VIEW_HEIGHT, VIEW_WIDTH, WALK_SPEED } from './config.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';
import { clampWalkX, createGameState } from './state.js';
import { describeHotspot, useItemOn } from './story.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const sounds = createSoundBank();
const state = createGameState();

/** Size the canvas to the stage and keep its 1280x720 shape on any window. */
function fitCanvas() {
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

/** Play a story sound by its name, or nothing when it has none. */
function playSound(name) {
  if (name === 'pickup') sounds.pickup();
  else if (name === 'success') sounds.success();
  else if (name === 'error') sounds.error();
  else if (name === 'bell') sounds.bell();
  else sounds.click();
}

/** Mira has arrived: run the action she was walking toward. */
function runPendingAction() {
  const action = state.pendingAction;
  state.pendingAction = null;
  if (action === null) return;
  if (action.kind === 'hotspot') {
    if (state.selectedItem !== null) {
      const item = state.selectedItem;
      state.selectedItem = null;
      playSound(useItemOn(state, item, action.id));
    } else {
      playSound(describeHotspot(state, action.id));
    }
  }
  status.textContent = `${state.speaker}: ${state.dialogue}`;
}

/** One walk step: Mira closes on her target, facing the way she goes. */
function stepWalk(seconds) {
  if (!state.miraWalking) return;
  const distance = state.miraTargetX - state.miraX;
  const step = WALK_SPEED * seconds;
  if (Math.abs(distance) <= step) {
    state.miraX = state.miraTargetX;
    state.miraWalking = false;
    runPendingAction();
    return;
  }
  state.miraFacing = distance > 0 ? 1 : -1;
  state.miraX += Math.sign(distance) * step;
}

/** A shot scene: paint it twice, then tell the screenshotter it is ready. */
function runShot(name) {
  const staged = stageShot(name);
  Object.assign(state, staged);
  let painted = 0;
  function paint() {
    drawGame(ctx, state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** The live game: input, walking, painting, one frame at a time. */
function runGame() {
  createInput(canvas, state, {
    onUnlockAudio() {
      sounds.unlock();
    },
    onMute() {
      state.muted = !state.muted;
      sounds.setMuted(state.muted);
      sounds.click();
    },
    onRestart() {
      const fresh = createGameState();
      fresh.muted = state.muted;
      Object.assign(state, fresh);
      status.textContent = `${state.speaker}: ${state.dialogue}`;
      sounds.success();
    },
    onSelect(item) {
      if (item === null) {
        state.selectedItem = null;
        return;
      }
      state.selectedItem = state.selectedItem === item ? null : item;
      sounds.click();
    },
    onHotspot(spot) {
      state.miraTargetX = clampWalkX(spot.walkX);
      state.miraFacing = state.miraTargetX >= state.miraX ? 1 : -1;
      state.miraWalking = true;
      state.pendingAction = { kind: 'hotspot', id: spot.id };
      sounds.click();
    },
    onFloor(x) {
      state.selectedItem = null;
      state.miraTargetX = clampWalkX(x);
      state.miraFacing = state.miraTargetX >= state.miraX ? 1 : -1;
      state.miraWalking = true;
      state.pendingAction = null;
    },
  });

  let last = performance.now();
  let lastStepSound = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const seconds = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    state.frame += 1;
    stepWalk(seconds);
    if (state.miraWalking && state.frame - lastStepSound > 14) {
      lastStepSound = state.frame;
      sounds.step();
    }
    drawGame(ctx, state);
  }

  status.textContent = `${state.speaker}: ${state.dialogue}`;
  requestAnimationFrame(frame);
}

// The playtest's handle on the live game, so a script can drive it and read it.
window.__tidepool = {
  state,
  describeHotspot: (id) => describeHotspot(state, id),
  useItemOn: (item, id) => useItemOn(state, item, id),
};

if (shot) runShot(shot);
else runGame();
