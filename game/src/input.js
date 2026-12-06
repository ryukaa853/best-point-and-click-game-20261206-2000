// Input: the mouse, the keyboard and the cursor. A click on a hotspot sends
// Mira walking there first and the action fires when she arrives, so walking
// and using answer at once; a click on an inventory item selects it, and the
// next hotspot click uses it there. Hovering answers back with a glow, a
// tooltip and a pointer cursor.
import {
  DIALOGUE_TOP,
  HOTSPOTS,
  INVENTORY_TOP,
  MUTE_BUTTON,
  RESTART_BUTTON,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { clampWalkX } from './state.js';
import { hotspotAt } from './story.js';

/** The inventory slot rect for the item at index i. */
export function slotRect(index) {
  return { x: 120 + index * 60, y: INVENTORY_TOP + 8, w: 48, h: 48 };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/**
 * Wire the canvas up. `handlers` is what the loop calls back:
 * onHotspot(spot) when Mira should walk to a hotspot, onFloor(x) when she
 * should walk to open floor, onUse(itemId, spot) when a held item is used,
 * onSelect(itemId) when an inventory item is picked up or put down,
 * onMute() for the mute button, onRestart() for the win screen's button.
 * Returns a detach function for the listeners.
 */
export function createInput(canvas, state, handlers) {
  /** Canvas pixels to stage pixels: the canvas is scaled to fit the window. */
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  }

  function inventoryItemAt(point) {
    for (let i = 0; i < state.inventory.length; i += 1) {
      if (inside(point, slotRect(i))) return state.inventory[i];
    }
    return null;
  }

  function updateHover(point) {
    state.mouse = point;
    state.hover = null;
    state.hoverItem = null;
    state.restartHovered = false;
    if (state.flags.won) {
      state.restartHovered = inside(point, RESTART_BUTTON);
    } else if (point.y >= INVENTORY_TOP) {
      state.hoverItem = inventoryItemAt(point);
    } else if (point.y < DIALOGUE_TOP) {
      state.hover = hotspotAt(HOTSPOTS, point.x, point.y);
    }
    const active = state.hover !== null || state.hoverItem !== null || state.restartHovered
      || inside(point, MUTE_BUTTON);
    canvas.style.cursor = active ? 'pointer' : 'default';
  }

  function onPointerMove(event) {
    updateHover(toStage(event));
  }

  function onPointerDown(event) {
    const point = toStage(event);
    handlers.onUnlockAudio();
    if (inside(point, MUTE_BUTTON)) {
      handlers.onMute();
      return;
    }
    if (state.flags.won) {
      if (inside(point, RESTART_BUTTON)) handlers.onRestart();
      return;
    }
    const item = point.y >= INVENTORY_TOP ? inventoryItemAt(point) : null;
    if (item !== null) {
      handlers.onSelect(item);
      return;
    }
    if (point.y >= DIALOGUE_TOP) return;
    const spot = hotspotAt(HOTSPOTS, point.x, point.y);
    if (spot !== null) {
      handlers.onHotspot(spot);
      return;
    }
    if (point.y < 560) handlers.onFloor(clampWalkX(point.x));
  }

  function onKeyDown(event) {
    if (event.key === 'm' || event.key === 'M') handlers.onMute();
    if (event.key === 'Escape') handlers.onSelect(null);
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('keydown', onKeyDown);
  };
}
