// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh cottage, so the frame is what a real game looks
// like at that moment and the same seed always gives the same frame: the
// start of the story, a lamp half-lit in the middle of the chain, and the
// win screen after the bell has rung.
import { createGameState, setDialogue } from './state.js';
import { describeHotspot, ringBell, useItemOn } from './story.js';

/** The frame the staged scenes freeze on, so the flame and the sea hold still. */
const SHOT_FRAME = 90;

/**
 * Set `state` to the named scene (start, play or end; any other name is
 * start) and return the fresh state. The scenes are built by calling the
 * same story functions a player would, in the same order.
 */
export function stageShot(name) {
  const state = createGameState();
  state.frame = SHOT_FRAME;
  if (name === 'play') {
    state.miraX = 632;
    state.miraTargetX = 632;
    describeHotspot(state, 'matches');
    describeHotspot(state, 'bucket');
    describeHotspot(state, 'chest');
    useItemOn(state, 'oil', 'lamp');
    state.miraX = 632;
    state.miraTargetX = 632;
    setDialogue(state, 'Mira', 'The wick is oiled and ready. It only needs a flame now.');
    return state;
  }
  if (name === 'end') {
    describeHotspot(state, 'matches');
    describeHotspot(state, 'bucket');
    describeHotspot(state, 'chest');
    useItemOn(state, 'oil', 'lamp');
    useItemOn(state, 'matches', 'lamp');
    state.miraX = 760;
    state.miraTargetX = 760;
    ringBell(state);
    state.frame = SHOT_FRAME;
    return state;
  }
  state.miraX = 440;
  state.miraTargetX = 440;
  return state;
}

/** Unused by the game, kept for the playtest: the staged state's summary. */
export function shotSummary(state) {
  return {
    inventory: [...state.inventory],
    flags: { ...state.flags },
    dialogue: `${state.speaker}: ${state.dialogue}`,
  };
}
