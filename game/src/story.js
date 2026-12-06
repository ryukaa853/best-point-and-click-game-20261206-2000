// The story: what happens when Mira clicks a hotspot, with or without an
// item in hand. Every branch is a line of dialogue plus a small change to
// the flags, so the puzzles chain in one order and the cottage remembers
// what Mira has done. Bram's talk advances through his stages and never
// repeats an earlier one.
import { giveItem, setDialogue, takeItem } from './state.js';

/** The hotspot whose rect holds the stage point, or null. */
export function hotspotAt(hotspots, x, y) {
  for (const spot of hotspots) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
  }
  return null;
}

/**
 * Mira arrives at a hotspot empty-handed. Returns the sound to play:
 * 'pickup' when she gains something, 'success' when a puzzle step lands,
 * 'error' when the cottage refuses, 'click' for a plain look.
 */
export function describeHotspot(state, id) {
  const f = state.flags;
  switch (id) {
    case 'matches': {
      if (f.hasMatches) {
        setDialogue(state, 'Mira', 'The matchbox is empty now. One good strike left in the last match, I hope.');
        return 'click';
      }
      f.hasMatches = true;
      giveItem(state, 'matches');
      setDialogue(state, 'Mira', 'Matches. Dry, thank the tide — the damp never reaches the mantel.');
      return 'pickup';
    }
    case 'bucket': {
      if (f.hasKey) {
        setDialogue(state, 'Mira', 'Just seaweed and a very smug crab. He has claimed the bucket now.');
        return 'click';
      }
      f.hasKey = true;
      giveItem(state, 'key');
      setDialogue(state, 'Mira', 'Something glints in the bucket — a brass key, crusted with salt. The chest key, surely.');
      return 'pickup';
    }
    case 'chest': {
      if (!f.chestOpen && !f.hasKey) {
        setDialogue(state, 'Mira', 'Locked tight. The key must be hiding somewhere near the water.');
        return 'error';
      }
      if (!f.chestOpen) {
        f.chestOpen = true;
        f.hasOil = true;
        giveItem(state, 'oil');
        setDialogue(state, 'Mira', 'The key turns! Inside: a can of lamp oil, still full, wrapped in an old chart.');
        return 'success';
      }
      setDialogue(state, 'Mira', 'The chest is empty now, save for old charts and a smell of tar.');
      return 'click';
    }
    case 'lamp': {
      if (f.lampLit) {
        setDialogue(state, 'Mira', 'The lamp burns bright and steady. The light is up!');
        return 'click';
      }
      if (!f.lampOiled) {
        setDialogue(state, 'Mira', 'The lamp’s wick is dry as bone. It needs oil before any flame will take.');
        return 'error';
      }
      setDialogue(state, 'Mira', 'The wick is oiled and ready. It only needs a flame now.');
      return 'click';
    }
    case 'bram':
      return talkToBram(state);
    case 'bell': {
      if (f.won) return 'click';
      if (!f.lampLit) {
        setDialogue(state, 'Mira', 'The bell hangs silent. Light the lamp first — the ships need the light, not the noise.');
        return 'error';
      }
      return ringBell(state);
    }
    case 'window': {
      if (f.lampLit) {
        setDialogue(state, 'Mira', 'The beam sweeps the black water now. Somewhere out there, a ship will see it.');
      } else {
        setDialogue(state, 'Mira', 'Black water, white caps. Somewhere out there a ship is waiting for our light.');
      }
      return 'click';
    }
    case 'fireplace': {
      setDialogue(state, 'Mira', 'The embers breathe low and red. Enough warmth to keep the kettle singing, nothing more.');
      return 'click';
    }
    case 'door': {
      if (f.lampLit) {
        setDialogue(state, 'Mira', 'The stair to the lamp room stands open, and the light climbs it like a sunrise.');
      } else {
        setDialogue(state, 'Mira', 'The stair to the lamp room. No use climbing it while the lamp below is dark.');
      }
      return 'click';
    }
    default:
      return 'click';
  }
}

/**
 * Mira uses the item she holds on a hotspot. The chain is oil, then flame,
 * then the bell; everything else answers with a reason, never a shrug.
 */
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'lamp' && itemId === 'oil') {
    if (f.lampOiled) {
      setDialogue(state, 'Mira', 'The lamp is oiled already. No sense drowning the wick.');
      return 'error';
    }
    f.lampOiled = true;
    takeItem(state, 'oil');
    setDialogue(state, 'Mira', 'Oil glugs into the lamp. The wick drinks it up, dark and ready.');
    return 'success';
  }
  if (hotspotId === 'lamp' && itemId === 'matches') {
    if (f.lampLit) {
      setDialogue(state, 'Mira', 'It burns already. Best not to wave matches at a lit lamp.');
      return 'error';
    }
    if (!f.lampOiled) {
      setDialogue(state, 'Mira', 'The match flares — and dies. The wick is dry. It needs oil first.');
      return 'error';
    }
    f.lampLit = true;
    f.bramAwake = true;
    state.bramStage = 1;
    setDialogue(state, 'Bram', 'Wha—? The lamp! You lit it, Mira? Ha! The old girl still burns!');
    return 'success';
  }
  if (hotspotId === 'chest' && itemId === 'key') {
    return describeHotspot(state, 'chest');
  }
  if (hotspotId === 'bram' && itemId === 'tea') {
    if (!f.bramAwake) {
      setDialogue(state, 'Mira', 'Bram snores on. Tea alone will not wake him — only the lamp’s light will.');
      return 'error';
    }
    setDialogue(state, 'Bram', 'Ah. That’s the stuff. Warm hands, warm heart. Now ring the bell, lass.');
    return 'success';
  }
  if (hotspotId === 'bram' && itemId === 'watch') {
    setDialogue(state, 'Mira', 'His watch stopped at low tide, years ago. He keeps it anyway. So do I.');
    return 'click';
  }
  setDialogue(state, 'Mira', 'That does nothing here. The cottage keeps its own logic.');
  return 'error';
}

/**
 * Bram's talk, stage by stage. He only wakes when the lamp is lit, and each
 * stage is said once: asleep, then the waking, then the bell, then the end.
 */
export function talkToBram(state) {
  const f = state.flags;
  if (!f.bramAwake) {
    setDialogue(state, 'Bram', 'Zzz... mmm... tell the tide... to wait... Zzz...');
    return 'click';
  }
  if (state.bramStage === 1) {
    state.bramStage = 2;
    setDialogue(state, 'Bram', 'Ring the signal bell, lass. Three rings, so the harbour knows the light is back.');
    return 'click';
  }
  if (state.bramStage === 2) {
    setDialogue(state, 'Bram', 'The bell, Mira. The ships are counting on it — and so is my nap.');
    return 'click';
  }
  setDialogue(state, 'Bram', 'The light is lit, the bell is rung. Tidepool Light keeps its promise tonight.');
  return 'click';
}

/** The bell rings, the win screen rises, and the story is done. */
export function ringBell(state) {
  const f = state.flags;
  f.bellRung = true;
  f.won = true;
  if (state.bramStage < 3) state.bramStage = 3;
  setDialogue(state, 'Bram', 'There she rings! The harbour hears us, Mira. The light is home.');
  return 'bell';
}

/** Bram's current talk, for the screenshots' dialogue line. */
export function bramLine(state) {
  if (!state.flags.bramAwake) return 'Zzz... mmm... tell the tide... to wait... Zzz...';
  if (state.bramStage === 1) return 'Wha—? The lamp! You lit it, Mira? Ha! The old girl still burns!';
  if (state.bramStage === 2) return 'Ring the signal bell, lass. Three rings, so the harbour knows the light is back.';
  return 'The light is lit, the bell is rung. Tidepool Light keeps its promise tonight.';
}
