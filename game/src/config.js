// Layout and palette for The Last Lamp of Tidepool Light.
// One painted cottage scene on a fixed 1280x720 stage: the wall and window
// above, the floor line where Mira walks, then the dialogue bar and the
// inventory strip along the bottom. Every hotspot rect below is the
// clickable shape the painter draws in render.js, so art and input agree.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_Y = 548;
export const DIALOGUE_TOP = 560;
export const DIALOGUE_HEIGHT = 80;
export const INVENTORY_TOP = 640;
export const INVENTORY_HEIGHT = 80;

export const PALETTE = {
  wallDark: '#2e2620',
  wallLight: '#4a3a2c',
  plaster: '#6b543a',
  floorDark: '#3a2a1a',
  floorLight: '#5a4026',
  wood: '#7a5230',
  woodDark: '#54371d',
  brass: '#d9a441',
  brassDark: '#9c6f1e',
  parchment: '#f2e3c2',
  parchmentDark: '#d9c69a',
  ink: '#2b1d12',
  seaNight: '#0d2436',
  seaWave: '#1d4a63',
  moon: '#f4ead0',
  ember: '#ff7a2a',
  lampGlow: '#ffd98a',
  dialogueBar: '#241a12',
  inventoryBar: '#1c130c',
  slot: '#3a2a1a',
  slotSelected: '#d9a441',
  titleGold: '#f2c14e',
};

// Hotspots, in the order the painter draws their glow rings. walkX is where
// Mira stops before acting; label is the tooltip and the cursor's answer.
export const HOTSPOTS = [
  { id: 'matches', label: 'Matchbox', rect: { x: 148, y: 168, w: 84, h: 40 }, walkX: 190 },
  { id: 'fireplace', label: 'Fireplace', rect: { x: 48, y: 250, w: 220, h: 300 }, walkX: 160 },
  { id: 'bucket', label: 'Tide-pool bucket', rect: { x: 296, y: 486, w: 84, h: 64 }, walkX: 338 },
  { id: 'lamp', label: 'Oil lamp', rect: { x: 576, y: 352, w: 112, h: 108 }, walkX: 632 },
  { id: 'chest', label: 'Sea chest', rect: { x: 812, y: 452, w: 156, h: 100 }, walkX: 890 },
  { id: 'bell', label: 'Signal bell', rect: { x: 872, y: 118, w: 56, h: 72 }, walkX: 900 },
  { id: 'bram', label: 'Old Bram', rect: { x: 1004, y: 396, w: 176, h: 156 }, walkX: 1092 },
  { id: 'window', label: 'Window', rect: { x: 1000, y: 84, w: 216, h: 240 }, walkX: 1108 },
  { id: 'door', label: 'Lighthouse door', rect: { x: 1216, y: 300, w: 64, h: 250 }, walkX: 1200 },
];

// The mute button, top right of the stage, and the win screen's restart.
export const MUTE_BUTTON = { x: 1224, y: 12, w: 44, h: 44 };
export const RESTART_BUTTON = { x: 540, y: 496, w: 200, h: 56 };

// How fast Mira walks, in stage pixels per second, and how high her step bob is.
export const WALK_SPEED = 300;
export const WALK_BOB = 3;
