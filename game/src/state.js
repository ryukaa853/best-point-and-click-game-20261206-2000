// The game's state: who Mira is, where she stands, what she carries, what
// the cottage remembers. Nothing here reads the clock or rolls dice, so a
// staged scene always paints the same frame.
import { VIEW_WIDTH } from './config.js';

// Every thing Mira can carry, with the short name the inventory strip shows.
export const ITEMS = {
  tea: { name: 'Mug of tea', blurb: 'Still warm. Bram brewed it hours ago.' },
  watch: { name: 'Pocket watch', blurb: 'Bram’s watch. It stopped at low tide.' },
  matches: { name: 'Matchbox', blurb: 'Dry matches, thank the tide.' },
  key: { name: 'Brass key', blurb: 'Salt-crusted, but it turns.' },
  oil: { name: 'Lamp oil', blurb: 'A full can, smelling of the sea.' },
};

// The order the strip draws them in: the two she starts with first.
export const STARTING_ITEMS = ['tea', 'watch'];

export const OPENING_LINE = {
  speaker: 'Mira',
  text: 'The lamp is dark, the sea is black, and Bram snores through it all. Tonight I light the Tidepool Light myself.',
};

/** A fresh cottage: lamp dark, chest locked, Bram asleep, Mira by the table. */
export function createGameState() {
  return {
    frame: 0,
    miraX: 440,
    miraTargetX: 440,
    miraFacing: 1,
    miraWalking: false,
    pendingAction: null,
    inventory: [...STARTING_ITEMS],
    selectedItem: null,
    flags: {
      hasMatches: false,
      hasKey: false,
      chestOpen: false,
      hasOil: false,
      lampOiled: false,
      lampLit: false,
      bramAwake: false,
      bellRung: false,
      won: false,
    },
    bramStage: 0,
    speaker: OPENING_LINE.speaker,
    dialogue: OPENING_LINE.text,
    muted: false,
    hover: null,
    hoverItem: null,
    mouse: { x: 0, y: 0 },
    restartHovered: false,
  };
}

/** Say a line in the dialogue bar, naming who speaks it. */
export function setDialogue(state, speaker, text) {
  state.speaker = speaker;
  state.dialogue = text;
}

/** True when Mira already carries the item. */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Put an item in Mira's pocket, once, and remember its flag. */
export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

/** Take an item out of Mira's pocket (the oil can, spent into the lamp). */
export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** Mira's walk target, kept on the floor and inside the cottage walls. */
export function clampWalkX(x) {
  return Math.max(90, Math.min(VIEW_WIDTH - 90, x));
}
