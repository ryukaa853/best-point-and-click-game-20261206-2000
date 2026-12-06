// The painter: everything the player sees is drawn here on one canvas, in
// flat painted shapes with soft gradients — no images, no fonts to load, so
// the scene is the same on every machine. Animation comes only from the
// frame counter, so a staged screenshot always paints the same frame.
import {
  DIALOGUE_HEIGHT,
  DIALOGUE_TOP,
  FLOOR_Y,
  INVENTORY_HEIGHT,
  INVENTORY_TOP,
  MUTE_BUTTON,
  PALETTE,
  RESTART_BUTTON,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WALK_BOB,
} from './config.js';
import { ITEMS } from './state.js';

const TITLE = 'THE LAST LAMP OF TIDEPOOL LIGHT';

/** Split a line into rows that fit the width, for the dialogue bar. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines.slice(0, 2);
}

/** A round-cornered path, stroked or filled by the caller. */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A soft round-cornered rectangle, filled. */
function roundRect(ctx, x, y, w, h, r) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
}

function drawWall(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PALETTE.plaster);
  g.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, 560);
  // Stone courses, faint, so the wall reads as old cottage stone.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 60; y < 480; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  for (let y = 60; y < 480; y += 60) {
    for (let x = ((y / 60) % 2 === 0 ? 40 : 110); x < VIEW_WIDTH; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 60);
      ctx.stroke();
    }
  }
  // The floor: warm planks with a dark grain line each.
  const floor = ctx.createLinearGradient(0, 480, 0, 560);
  floor.addColorStop(0, PALETTE.floorLight);
  floor.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 480, VIEW_WIDTH, 80);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1;
  for (let y = 500; y < 560; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  // When the lamp burns, the whole room warms up.
  if (state.flags.lampLit) {
    const warm = ctx.createRadialGradient(632, 400, 40, 632, 400, 620);
    warm.addColorStop(0, 'rgba(255,214,138,0.28)');
    warm.addColorStop(1, 'rgba(255,214,138,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, VIEW_WIDTH, 560);
  }
}

function drawWindow(ctx, state) {
  const x = 1000;
  const y = 84;
  const w = 216;
  const h = 240;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#0a1c2e');
  sea.addColorStop(1, PALETTE.seaNight);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // The moon, and the lighthouse on its rock, dark against the sea.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x + 170, y + 42, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#101c26';
  ctx.beginPath();
  ctx.moveTo(x + 28, y + h);
  ctx.lineTo(x + 28, y + 150);
  ctx.lineTo(x + 52, y + 150);
  ctx.lineTo(x + 52, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#101c26';
  ctx.fillRect(x + 34, y + 118, 12, 34);
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 118);
  ctx.lineTo(x + 50, y + 118);
  ctx.lineTo(x + 40, y + 104);
  ctx.closePath();
  ctx.fill();
  // Waves, sliding with the frame counter.
  ctx.strokeStyle = PALETTE.seaWave;
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row += 1) {
    const wy = y + 190 + row * 16;
    ctx.beginPath();
    for (let wx = 0; wx <= w; wx += 8) {
      const wave = Math.sin(wx * 0.05 + state.frame * 0.05 + row * 1.7) * 4;
      if (wx === 0) ctx.moveTo(x + wx, wy + wave);
      else ctx.lineTo(x + wx, wy + wave);
    }
    ctx.stroke();
  }
  // The beam, once the lamp is lit, sweeps the water.
  if (state.flags.lampLit) {
    const angle = Math.sin(state.frame * 0.02) * 0.5 - 0.2;
    ctx.save();
    ctx.translate(x + 40, y + 112);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -190, 0);
    beam.addColorStop(0, 'rgba(255,230,160,0.85)');
    beam.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-190, -46);
    ctx.lineTo(-190, 34);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function drawFireplace(ctx, state) {
  // The mantel shelf, with the matchbox on it until Mira takes it.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(40, 206, 240, 16);
  if (!state.flags.hasMatches) {
    ctx.fillStyle = '#a33327';
    ctx.fillRect(155, 176, 70, 30);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(163, 184, 54, 14);
    ctx.fillStyle = '#7a1f16';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText('MATCHES', 167, 195);
  }
  // The stone arch and the dark mouth, with embers breathing inside.
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(48, 250, 220, 300);
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(78, 550);
  ctx.lineTo(78, 340);
  ctx.quadraticCurveTo(158, 270, 238, 340);
  ctx.lineTo(238, 550);
  ctx.closePath();
  ctx.fill();
  const flicker = 0.7 + 0.3 * Math.sin(state.frame * 0.13);
  const glow = ctx.createRadialGradient(158, 500, 8, 158, 500, 110);
  glow.addColorStop(0, `rgba(255,122,42,${0.75 * flicker})`);
  glow.addColorStop(1, 'rgba(255,122,42,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(158, 500, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.ellipse(138, 520, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(178, 524, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(70, 540, 176, 10);
}

function drawBucket(ctx, state) {
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(300, 490);
  ctx.lineTo(376, 490);
  ctx.lineTo(368, 550);
  ctx.lineTo(308, 550);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(302, 512);
  ctx.lineTo(374, 512);
  ctx.stroke();
  ctx.fillStyle = '#2a4a5a';
  ctx.beginPath();
  ctx.ellipse(338, 492, 36, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // The brass key glints in the water until Mira fishes it out.
  if (!state.flags.hasKey) {
    const glint = 0.5 + 0.5 * Math.sin(state.frame * 0.15);
    ctx.fillStyle = `rgba(217,164,65,${0.5 + 0.5 * glint})`;
    ctx.beginPath();
    ctx.arc(338, 488, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTableAndLamp(ctx, state) {
  // The table: a broad top, two legs, and a book left open on it.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(480, 440, 300, 16);
  ctx.fillRect(500, 456, 18, 92);
  ctx.fillRect(742, 456, 18, 92);
  ctx.fillStyle = '#8a6a9a';
  ctx.fillRect(500, 424, 64, 16);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(504, 426, 26, 12);
  ctx.fillRect(534, 426, 26, 12);
  // The oil lamp: brass foot, glass chimney, and a flame when it burns.
  const lx = 632;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 26, 428, 52, 12);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(lx, 420, 30, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,235,240,0.55)';
  ctx.beginPath();
  ctx.moveTo(lx - 14, 420);
  ctx.lineTo(lx - 10, 366);
  ctx.lineTo(lx + 10, 366);
  ctx.lineTo(lx + 14, 420);
  ctx.closePath();
  ctx.fill();
  if (state.flags.lampLit) {
    const flame = 16 + 4 * Math.sin(state.frame * 0.2);
    const glow = ctx.createRadialGradient(lx, 380, 6, lx, 380, 130);
    glow.addColorStop(0, 'rgba(255,217,138,0.85)');
    glow.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, 380, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a2a';
    ctx.beginPath();
    ctx.moveTo(lx, 352 - flame);
    ctx.quadraticCurveTo(lx + 10, 372, lx, 384);
    ctx.quadraticCurveTo(lx - 10, 372, lx, 352 - flame);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(lx, 362 - flame * 0.6);
    ctx.quadraticCurveTo(lx + 5, 374, lx, 380);
    ctx.quadraticCurveTo(lx - 5, 374, lx, 362 - flame * 0.6);
    ctx.fill();
  } else if (state.flags.lampOiled) {
    ctx.fillStyle = PALETTE.titleGold;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('oiled', lx - 16, 350);
  }
}

function drawChest(ctx, state) {
  const x = 812;
  const y = 452;
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y, 156, 100, 8);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, y + 34, 156, 8);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x + 22, y, 10, 100);
  ctx.fillRect(x + 124, y, 10, 100);
  if (state.flags.chestOpen) {
    // The lid stands open, and the dark inside shows where the oil was.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 156, y);
    ctx.lineTo(x + 156, y - 52);
    ctx.lineTo(x, y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#120c06';
    ctx.fillRect(x + 8, y + 4, 140, 26);
  } else {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 78, y + 30, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(x + 78, y + 30, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBell(ctx, state) {
  const x = 900;
  const y = 118;
  const swing = state.flags.won ? Math.sin(state.frame * 0.3) * 0.18 : Math.sin(state.frame * 0.02) * 0.02;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 0);
  ctx.stroke();
  const brass = ctx.createLinearGradient(-20, 0, 20, 0);
  brass.addColorStop(0, PALETTE.brassDark);
  brass.addColorStop(0.5, PALETTE.brass);
  brass.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(-22, 62);
  ctx.quadraticCurveTo(-24, 18, 0, 12);
  ctx.quadraticCurveTo(24, 18, 22, 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(0, 66, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, state) {
  const x = 1004;
  const y = 396;
  // The armchair: deep red, worn, facing the fire.
  ctx.fillStyle = '#7a2a20';
  roundRect(ctx, x, y + 40, 176, 116, 18);
  ctx.fillStyle = '#8f3527';
  roundRect(ctx, x + 8, y, 160, 90, 16);
  ctx.fillStyle = '#7a2a20';
  ctx.fillRect(x, y + 60, 26, 70);
  ctx.fillRect(x + 150, y + 60, 26, 70);
  // Bram: a round old keeper in a blue coat, white beard, flat cap.
  ctx.fillStyle = '#2a3a5a';
  ctx.beginPath();
  ctx.ellipse(x + 88, y + 92, 52, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(x + 88, y + 44, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 52);
  ctx.quadraticCurveTo(x + 88, y + 96, x + 110, y + 52);
  ctx.quadraticCurveTo(x + 88, y + 66, x + 66, y + 52);
  ctx.fill();
  ctx.fillStyle = '#2a3a5a';
  ctx.beginPath();
  ctx.ellipse(x + 88, y + 22, 28, 10, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x + 58, y + 18, 60, 8);
  if (state.flags.bramAwake) {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(x + 79, y + 42, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 97, y + 42, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 88, y + 56, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    // Asleep: closed eyes and a drifting Z.
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 74, y + 42);
    ctx.lineTo(x + 84, y + 42);
    ctx.moveTo(x + 92, y + 42);
    ctx.lineTo(x + 102, y + 42);
    ctx.stroke();
    const drift = Math.sin(state.frame * 0.05) * 3;
    ctx.fillStyle = '#9a8a9a';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('Z', x + 128, y + 6 + drift);
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('z', x + 142, y - 8 - drift);
  }
}

function drawDoor(ctx) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1216, 300, 64, 250);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(1224, 312, 48, 226);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1232, 430, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawTitleSign(ctx) {
  ctx.fillStyle = 'rgba(20,12,6,0.72)';
  roundRect(ctx, 300, 12, 560, 44, 10);
  ctx.fillStyle = PALETTE.titleGold;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, 580, 33);
  ctx.textAlign = 'left';
}

function drawMira(ctx, state) {
  const bob = state.miraWalking ? Math.abs(Math.sin(state.frame * 0.35)) * WALK_BOB : 0;
  const x = state.miraX;
  const feet = FLOOR_Y - bob;
  const dir = state.miraFacing;
  // Her cloak: deep teal, cut to a walking triangle; a red scarf at her neck.
  ctx.fillStyle = '#1f5a52';
  ctx.beginPath();
  ctx.moveTo(x - 16, feet);
  ctx.lineTo(x - 10, feet - 58);
  ctx.quadraticCurveTo(x, feet - 66, x + 10, feet - 58);
  ctx.lineTo(x + 16, feet);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.fillRect(x - 11, feet - 60, 22, 7);
  // Her head: hood up, face turned the way she walks.
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(x + dir * 2, feet - 72, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f5a52';
  ctx.beginPath();
  ctx.arc(x + dir * 2, feet - 74, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(x + dir * 6, feet - 72, 2, 0, Math.PI * 2);
  ctx.fill();
  // The little lantern in her hand, always faintly warm.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + dir * 14, feet - 34, 10, 14);
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.fillRect(x + dir * 14 + 2, feet - 31, 6, 8);
  const glow = ctx.createRadialGradient(x + dir * 19, feet - 27, 2, x + dir * 19, feet - 27, 34);
  glow.addColorStop(0, 'rgba(255,217,138,0.35)');
  glow.addColorStop(1, 'rgba(255,217,138,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x + dir * 19, feet - 27, 34, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotGlow(ctx, state) {
  const spot = state.hover;
  if (!spot) return;
  const pulse = 0.55 + 0.35 * Math.sin(state.frame * 0.18);
  const r = spot.rect;
  ctx.save();
  ctx.strokeStyle = `rgba(242,193,78,${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -state.frame * 0.6;
  roundRectPath(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10);
  ctx.stroke();
  ctx.restore();
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = PALETTE.dialogueBar;
  ctx.fillRect(0, DIALOGUE_TOP, VIEW_WIDTH, DIALOGUE_HEIGHT);
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 16, DIALOGUE_TOP + 8, VIEW_WIDTH - 32, DIALOGUE_HEIGHT - 16, 8);
  ctx.fillStyle = '#7a1f16';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`${state.speaker}:`, 32, DIALOGUE_TOP + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '18px Georgia, serif';
  const lines = wrapText(ctx, state.dialogue, VIEW_WIDTH - 190);
  lines.forEach((line, i) => {
    ctx.fillText(line, 32, DIALOGUE_TOP + 49 + i * 20);
  });
}

/** One inventory slot's little painted icon, by item id. */
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'tea') {
    ctx.fillStyle = '#7a2a20';
    ctx.beginPath();
    ctx.arc(0, 2, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a2a20';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(14, 2, 8, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,200,200,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -12);
    ctx.quadraticCurveTo(-8, -18, -4, -24);
    ctx.moveTo(4, -12);
    ctx.quadraticCurveTo(8, -18, 4, -24);
    ctx.stroke();
  } else if (id === 'watch') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.arc(0, 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -6);
    ctx.moveTo(0, 2);
    ctx.lineTo(6, 4);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#a33327';
    ctx.fillRect(-14, -8, 28, 18);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(-14, -2, 28, 6);
    ctx.fillStyle = '#e8c9a0';
    for (let i = -1; i <= 1; i += 1) {
      ctx.fillRect(i * 8 - 1, -16, 3, 10);
      ctx.fillStyle = '#a33327';
      ctx.fillRect(i * 8 - 2, -20, 5, 5);
      ctx.fillStyle = '#e8c9a0';
    }
  } else if (id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-9, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(15, 0);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 7);
    ctx.moveTo(15, 0);
    ctx.lineTo(15, 7);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#5a6a7a';
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(-12, -8);
    ctx.lineTo(8, -8);
    ctx.lineTo(14, -16);
    ctx.lineTo(18, -14);
    ctx.lineTo(12, -4);
    ctx.lineTo(12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-4, -14, 14, 6);
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.inventoryBar;
  ctx.fillRect(0, INVENTORY_TOP, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.titleGold;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('POCKET', 24, INVENTORY_TOP + 46);
  const slotSize = 48;
  const gap = 12;
  const startX = 120;
  state.inventory.forEach((id, i) => {
    const x = startX + i * (slotSize + gap);
    const y = INVENTORY_TOP + 8;
    ctx.fillStyle = PALETTE.slot;
    roundRect(ctx, x, y, slotSize, slotSize, 8);
    if (state.selectedItem === id) {
      ctx.strokeStyle = PALETTE.slotSelected;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.rect(x - 2, y - 2, slotSize + 4, slotSize + 4);
      ctx.stroke();
    }
    drawItemIcon(ctx, id, x + slotSize / 2, y + slotSize / 2);
    ctx.fillStyle = '#c9b896';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + slotSize / 2, y + slotSize + 13);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#8a7a68';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Click an item, then click where to use it.', 560, INVENTORY_TOP + 46);
}

function drawTooltip(ctx, state) {
  let label = null;
  if (state.hover) label = state.hover.label;
  else if (state.hoverItem) label = ITEMS[state.hoverItem].name;
  if (!label) return;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  let x = state.mouse.x + 14;
  let y = state.mouse.y - 34;
  if (x + w > VIEW_WIDTH - 8) x = state.mouse.x - w - 14;
  if (y < 8) y = state.mouse.y + 18;
  ctx.fillStyle = 'rgba(20,12,6,0.9)';
  roundRect(ctx, x, y, w, 30, 6);
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(label, x + 10, y + 20);
}

function drawMuteButton(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,6,0.72)';
  roundRect(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 8);
  ctx.fillStyle = PALETTE.parchment;
  ctx.beginPath();
  ctx.moveTo(MUTE_BUTTON.x + 10, MUTE_BUTTON.y + 18);
  ctx.lineTo(MUTE_BUTTON.x + 18, MUTE_BUTTON.y + 18);
  ctx.lineTo(MUTE_BUTTON.x + 24, MUTE_BUTTON.y + 12);
  ctx.lineTo(MUTE_BUTTON.x + 24, MUTE_BUTTON.y + 32);
  ctx.lineTo(MUTE_BUTTON.x + 18, MUTE_BUTTON.y + 26);
  ctx.lineTo(MUTE_BUTTON.x + 10, MUTE_BUTTON.y + 26);
  ctx.closePath();
  ctx.fill();
  if (state.muted) {
    ctx.strokeStyle = '#e05a4a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(MUTE_BUTTON.x + 28, MUTE_BUTTON.y + 14);
    ctx.lineTo(MUTE_BUTTON.x + 38, MUTE_BUTTON.y + 30);
    ctx.moveTo(MUTE_BUTTON.x + 38, MUTE_BUTTON.y + 14);
    ctx.lineTo(MUTE_BUTTON.x + 28, MUTE_BUTTON.y + 30);
    ctx.stroke();
  } else {
    ctx.strokeStyle = PALETTE.parchment;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(MUTE_BUTTON.x + 28, MUTE_BUTTON.y + 22, 6, -0.9, 0.9);
    ctx.arc(MUTE_BUTTON.x + 28, MUTE_BUTTON.y + 22, 11, -0.9, 0.9);
    ctx.stroke();
  }
}

function drawWinOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(8,14,24,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 560);
  const sweep = Math.sin(state.frame * 0.02) * 120;
  ctx.save();
  ctx.translate(640 + sweep, 120);
  ctx.rotate(0.5);
  const beam = ctx.createLinearGradient(0, 0, 0, 420);
  beam.addColorStop(0, 'rgba(255,230,160,0.5)');
  beam.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(120, 420);
  ctx.lineTo(-120, 420);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = PALETTE.titleGold;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The End', 640, 260);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The Tidepool Light burns again. The ships are safe tonight.', 640, 310);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('Mira lit the lamp, woke the keeper, and rang the bell.', 640, 344);
  ctx.fillStyle = state.restartHovered ? PALETTE.brass : PALETTE.brassDark;
  roundRect(ctx, RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.w, RESTART_BUTTON.h, 10);
  ctx.fillStyle = '#241a12';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Play again', 640, RESTART_BUTTON.y + 36);
  ctx.textAlign = 'left';
}

/** Paint the whole stage for this frame. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawWall(ctx, state);
  drawWindow(ctx, state);
  drawFireplace(ctx, state);
  drawBucket(ctx, state);
  drawTableAndLamp(ctx, state);
  drawChest(ctx, state);
  drawBell(ctx, state);
  drawBram(ctx, state);
  drawDoor(ctx);
  drawTitleSign(ctx);
  drawMira(ctx, state);
  drawHotspotGlow(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawMuteButton(ctx, state);
  drawTooltip(ctx, state);
  if (state.flags.won) drawWinOverlay(ctx, state);
}
