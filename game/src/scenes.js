// Scene definitions: five hand-placed, seed-jittered illustrations built
// from named elements. Each element carries the colours a difference may
// swap it to, so the right-hand panel is always a fair twin of the left.

import { makeRng, seedFromText } from './rng.js';
import { circle, ellipse, polygon, roundedRect, star, strokeLine } from './painters.js';

export const PANEL_W = 584;
export const PANEL_H = 520;

function elementFactory(sceneSeed) {
  let n = 0;
  return (kind, x, y, s, color, color2, opts = {}) => ({
    id: `${kind}-${n}`,
    kind, x, y, s, color, color2,
    alt: opts.alt ?? null,
    alt2: opts.alt2 ?? null,
    flip: opts.flip ?? false,
    label: opts.label ?? kind,
    mutable: opts.mutable ?? true,
    seed: sceneSeed + (n++) * 7919,
  });
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, c] of stops) g.addColorStop(at, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
function speckle(ctx, seed, count, y0, y1, color, rMax = 2.4) {
  const rng = makeRng(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    ctx.arc(rng.range(4, PANEL_W - 4), rng.range(y0, y1), rng.range(0.8, rMax), 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- Level 1: Sunset Park -------------------------------------------------

function buildSunsetPark() {
  const el = elementFactory(seedFromText('sunset-park'));
  const elements = [
    el('cloud', 105, 62, 95, 'rgba(255,214,190,0.95)', 'rgba(240,150,140,0.55)', { label: 'peach cloud' }),
    el('cloud', 330, 44, 78, 'rgba(255,226,205,0.95)', 'rgba(240,160,150,0.5)', { label: 'small cloud' }),
    el('cloud', 495, 88, 88, 'rgba(255,205,185,0.92)', 'rgba(235,140,140,0.5)', { label: 'evening cloud' }),
    el('bird', 205, 105, 34, '#4a3560', '#4a3560', { label: 'bird' }),
    el('bird', 262, 82, 26, '#4a3560', '#4a3560', { label: 'bird' }),
    el('bird', 425, 128, 30, '#553d6b', '#553d6b', { flip: true, label: 'bird' }),
    el('kite', 452, 168, 62, '#ff6b81', '#ffd166', { alt: '#4ecdc4', alt2: '#ff6b81', label: 'kite' }),
    el('balloon', 68, 168, 52, '#ff8fa3', '#c94f6d', { alt: '#5aa9e6', alt2: '#2f6fb2', label: 'balloon' }),
    el('building', 58, 268, 78, '#8a5a7d', '#5d3a5e', { alt: '#6b7fa8', label: 'town house' }),
    el('building', 150, 282, 64, '#a86a72', '#6e4258', { alt: '#7d9b76', label: 'town house' }),
    el('building', 512, 272, 72, '#7d5a86', '#4e3560', { alt: '#b5835a', label: 'town house' }),
    el('pine', 222, 292, 92, '#2f6b4f', '#3c8563', { alt: '#7a5fa8', alt2: '#5d4785', label: 'pine tree' }),
    el('pine', 432, 300, 80, '#356f52', '#458a68', { alt: '#2f6b4f', label: 'pine tree' }),
    el('tree', 96, 352, 128, '#4c9153', '#ff6b6b', { alt: '#e08a3c', alt2: '#ffd166', label: 'apple tree' }),
    el('tree', 300, 330, 142, '#5da05a', '#ffb84d', { alt: '#c95d7b', alt2: '#ffe9a3', label: 'big tree' }),
    el('tree', 492, 356, 118, '#47854e', '#ff8fa3', { alt: '#d97b4f', alt2: '#fff3c4', label: 'blossom tree' }),
    el('lamp', 196, 392, 104, '#ffe9a3', '#33304d', { alt: '#bfe8ff', label: 'park lamp' }),
    el('lamp', 402, 398, 96, '#ffe9a3', '#33304d', { alt: '#ffc4d6', label: 'park lamp' }),
    el('bench', 238, 452, 96, '#a86a44', '#ff6b81', { alt: '#4a7fb5', label: 'bench' }),
    el('bench', 452, 466, 84, '#96603c', '#ffd166', { alt: '#6a9a5b', label: 'bench' }),
    el('bush', 44, 452, 74, '#3c7d4a', '#ff8fa3', { alt: '#2f6b4f', alt2: '#ffd166', label: 'flowering bush' }),
    el('bush', 352, 470, 66, '#47854e', '#ffd166', { alt: '#5da05a', alt2: '#ff8fa3', label: 'bush' }),
    el('signpost', 140, 438, 74, '#c96f4a', '#4a7fb5', { alt: '#6a9a5b', alt2: '#d9a441', label: 'signpost' }),
    el('cat', 318, 452, 56, '#3a3554', '#ff8fa3', { alt: '#e08a3c', flip: true, label: 'park cat' }),
    el('mushroom', 66, 500, 42, '#e4572e', '#fff3c4', { alt: '#7a5fa8', label: 'mushroom' }),
    el('mushroom', 530, 498, 36, '#c94f6d', '#ffffff', { alt: '#3f8f8a', label: 'mushroom' }),
    el('duck', 478, 432, 52, '#f7d154', '#e8a93c', { alt: '#f4ead8', alt2: '#c9b896', label: 'pond duck' }),
    el('flower', 116, 492, 40, '#ff8fa3', '#ffd166', { alt: '#b388eb', label: 'tulip' }),
    el('flower', 176, 504, 34, '#ffd166', '#e4572e', { alt: '#ff6b81', label: 'daisy' }),
    el('flower', 282, 498, 38, '#b388eb', '#fff3c4', { alt: '#ff8fa3', label: 'iris' }),
    el('flower', 392, 504, 32, '#ff6b81', '#ffffff', { alt: '#ffd166', alt2: '#e4572e', label: 'rose' }),
    el('flower', 540, 462, 30, '#ffffff', '#ffd166', { alt: '#ff8fa3', label: 'daisy' }),
  ];
  return {
    id: 'sunset-park', name: 'Sunset Park', elements,
    drawBackground(ctx, t) {
      skyGradient(ctx, [[0, '#7a4a8c'], [0.34, '#e06a7d'], [0.58, '#ffb26b'], [0.72, '#ffd98a']]);
      const sun = ctx.createRadialGradient(292, 300, 8, 292, 300, 150);
      sun.addColorStop(0, 'rgba(255,240,190,0.95)'); sun.addColorStop(0.35, 'rgba(255,200,110,0.55)');
      sun.addColorStop(1, 'rgba(255,180,90,0)');
      circle(ctx, 292, 300, 150, sun);
      circle(ctx, 292, 302, 44, '#fff0be');
      ctx.fillStyle = 'rgba(90,52,96,0.55)';
      polygon(ctx, [[0, 330], [130, 292], [270, 326], [420, 296], [584, 332], [584, 380], [0, 380]], 'rgba(90,52,96,0.5)');
      const grass = ctx.createLinearGradient(0, 350, 0, PANEL_H);
      grass.addColorStop(0, '#6fae5e'); grass.addColorStop(1, '#3f7d44');
      ctx.fillStyle = grass; ctx.fillRect(0, 356, PANEL_W, PANEL_H - 356);
      polygon(ctx, [[238, 520], [318, 520], [302, 392], [272, 392]], '#e8cf9f');
      polygon(ctx, [[252, 520], [304, 520], [296, 392], [278, 392]], '#dcc08a');
      ellipse(ctx, 492, 440, 86, 30, '#7fc4d8');
      ellipse(ctx, 492, 436, 78, 24, '#9ad4e4');
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(462 + i * 22, 438 + (i % 2) * 9, 13 + Math.sin(t * 1.6 + i) * 2, 3.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      speckle(ctx, 41, 130, 372, 516, 'rgba(255,255,220,0.35)', 2);
      speckle(ctx, 42, 90, 372, 516, 'rgba(30,80,40,0.4)', 2.6);
    },
  };
}

// ---- Level 2: Cozy Kitchen ------------------------------------------------

function buildCozyKitchen() {
  const el = elementFactory(seedFromText('cozy-kitchen'));
  const elements = [
    el('clock', 84, 84, 76, '#e4572e', '#8a5a3b', { alt: '#3f8f8a', label: 'wall clock' }),
    el('picture', 488, 86, 84, '#a8d8ea', '#4c9153', { alt: '#f6c177', alt2: '#b5524c', label: 'landscape picture' }),
    el('picture', 392, 72, 58, '#f6c177', '#c96f4a', { alt: '#a8d8ea', alt2: '#4a7fb5', label: 'small picture' }),
    el('lantern', 292, 78, 58, '#ffb84d', '#8a5a3b', { alt: '#ff8fa3', label: 'pendant light' }),
    el('jar', 66, 196, 62, '#e4572e', '#ffd166', { alt: '#6a9a5b', label: 'jam jar' }),
    el('jar', 128, 190, 72, '#d9a441', '#fff3c4', { alt: '#b5524c', label: 'pasta jar' }),
    el('jar', 192, 198, 58, '#7a5fa8', '#ffb8d1', { alt: '#3f8f8a', label: 'plum jar' }),
    el('plant', 252, 196, 66, '#4c9153', '#6fae5e', { alt: '#3f8f8a', alt2: '#7fc4d8', label: 'herb pot' }),
    el('shelfbooks', 452, 206, 92, '#b5524c', '#d9a441', { label: 'cookbooks' }),
    el('mug', 352, 196, 52, '#e4572e', '#fff3c4', { alt: '#4a7fb5', label: 'red mug' }),
    el('mug', 404, 200, 46, '#3f8f8a', '#ffd166', { alt: '#c95d7b', flip: true, label: 'teal mug' }),
    el('teapot', 96, 330, 92, '#c94f6d', '#ffd166', { alt: '#4a7fb5', alt2: '#fff3c4', label: 'teapot' }),
    el('fruitbowl', 216, 348, 96, '#4a7fb5', '#7fb2dd', { alt: '#c96f4a', alt2: '#e8a37c', label: 'fruit bowl' }),
    el('jar', 322, 334, 66, '#ffb84d', '#e4572e', { alt: '#8fd07a', label: 'honey jar' }),
    el('candle', 398, 330, 62, '#f7efdd', '#e8d9b8', { alt: '#ffb8d1', alt2: '#ff8fa3', label: 'candle' }),
    el('bookstack', 486, 336, 84, '#6a9a5b', '#d9a441', { alt: '#b5524c', label: 'recipe books' }),
    el('plant', 540, 300, 74, '#5da05a', '#8fd07a', { alt: '#c95d7b', alt2: '#ffb8d1', label: 'window plant' }),
    el('chair', 130, 452, 104, '#a86a44', '#e8cf9f', { alt: '#7a5fa8', alt2: '#c9b8e8', label: 'kitchen chair' }),
    el('chair', 452, 452, 104, '#96603c', '#f0dcae', { alt: '#3f8f8a', alt2: '#bfe8e2', label: 'kitchen chair' }),
    el('cat', 292, 470, 66, '#e08a3c', '#ff8fa3', { alt: '#3a3554', label: 'kitchen cat' }),
    el('mushroom', 368, 492, 36, '#e4572e', '#ffffff', { alt: '#4a7fb5', label: 'stool mushroom' }),
    el('flower', 210, 486, 44, '#ff8fa3', '#ffd166', { alt: '#b388eb', label: 'table flower' }),
    el('balloon', 540, 140, 44, '#ffd166', '#d9a441', { alt: '#ff6b81', alt2: '#c94f6d', label: 'party balloon' }),
  ];
  return {
    id: 'cozy-kitchen', name: 'Cozy Kitchen', elements,
    drawBackground(ctx, t) {
      skyGradient(ctx, [[0, '#f6dfc0'], [0.62, '#f0cfa8'], [1, '#e0b184']]);
      ctx.strokeStyle = 'rgba(190,140,90,0.35)'; ctx.lineWidth = 1.5;
      for (let y = 258; y < 386; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
      for (let x = 20; x < PANEL_W; x += 52) { ctx.beginPath(); ctx.moveTo(x, 258); ctx.lineTo(x, 386); ctx.stroke(); }
      // window with evening sky and curtains
      ctx.fillStyle = '#8a5a3b'; roundedRect(ctx, 228, 34, 128, 150, 8); ctx.fill();
      const win = ctx.createLinearGradient(0, 40, 0, 178);
      win.addColorStop(0, '#7a5fa8'); win.addColorStop(1, '#ffb26b');
      ctx.fillStyle = win; ctx.fillRect(238, 44, 108, 130);
      circle(ctx, 322, 76, 15, '#fff0be');
      polygon(ctx, [[238, 174], [282, 128], [316, 174]], 'rgba(60,44,90,0.7)');
      polygon(ctx, [[292, 174], [330, 138], [346, 174]], 'rgba(60,44,90,0.85)');
      ctx.fillStyle = '#8a5a3b';
      ctx.fillRect(288, 44, 8, 130); ctx.fillRect(238, 104, 108, 7);
      ctx.fillStyle = '#c94f6d';
      polygon(ctx, [[228, 34], [262, 34], [252, 150], [228, 168]], '#c94f6d');
      polygon(ctx, [[356, 34], [322, 34], [332, 150], [356, 168]], '#c94f6d');
      ctx.fillStyle = '#a83e58'; ctx.fillRect(224, 28, 136, 10);
      // shelves
      ctx.fillStyle = '#8a5a3b';
      roundedRect(ctx, 30, 230, 280, 12, 4); ctx.fill();
      roundedRect(ctx, 330, 230, 224, 12, 4); ctx.fill();
      // counter and cabinets
      ctx.fillStyle = '#7a9a7d'; ctx.fillRect(0, 392, PANEL_W, 66);
      ctx.fillStyle = '#a86a44'; roundedRect(ctx, -6, 378, PANEL_W + 12, 20, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(40,70,45,0.6)'; ctx.lineWidth = 3;
      for (let x = 96; x < PANEL_W; x += 116) { ctx.strokeRect(x - 84, 404, 100, 44); }
      ctx.fillStyle = '#ffd98a';
      for (let x = 62; x < PANEL_W; x += 116) circle(ctx, x, 426, 4.5, '#ffd98a');
      // floor and rug
      ctx.fillStyle = '#b5835a'; ctx.fillRect(0, 458, PANEL_W, 62);
      ctx.strokeStyle = 'rgba(120,78,44,0.55)'; ctx.lineWidth = 2;
      for (let x = 30; x < PANEL_W; x += 72) { ctx.beginPath(); ctx.moveTo(x, 458); ctx.lineTo(x - 14, 520); ctx.stroke(); }
      ellipse(ctx, 292, 492, 168, 26, '#c94f6d');
      ellipse(ctx, 292, 492, 140, 20, '#e08a9b');
      ellipse(ctx, 292, 492, 104, 14, '#f2c4ce');
    },
  };
}

// ---- Level 3: Harbor Dawn -------------------------------------------------

function buildHarborDawn() {
  const el = elementFactory(seedFromText('harbor-dawn'));
  const elements = [
    el('cloud', 110, 58, 92, 'rgba(255,224,205,0.95)', 'rgba(240,160,150,0.5)', { label: 'dawn cloud' }),
    el('cloud', 330, 40, 72, 'rgba(255,236,220,0.95)', 'rgba(240,170,160,0.45)', { label: 'dawn cloud' }),
    el('cloud', 500, 76, 80, 'rgba(255,214,195,0.92)', 'rgba(235,150,150,0.5)', { label: 'dawn cloud' }),
    el('bird', 196, 96, 32, '#46355e', '#46355e', { label: 'gull' }),
    el('bird', 248, 74, 24, '#46355e', '#46355e', { label: 'gull' }),
    el('bird', 408, 112, 28, '#553d6b', '#553d6b', { flip: true, label: 'gull' }),
    el('lighthouse', 516, 268, 150, '#e4572e', '#33304d', { alt: '#4a7fb5', label: 'lighthouse' }),
    el('boat', 128, 308, 118, '#c94f6d', '#ffd166', { alt: '#3f8f8a', alt2: '#fff3c4', label: 'sailboat' }),
    el('boat', 316, 338, 96, '#4a7fb5', '#f4ead8', { alt: '#e08a3c', alt2: '#ffe9a3', label: 'sailboat' }),
    el('boat', 448, 296, 66, '#6a9a5b', '#ffb8d1', { alt: '#7a5fa8', alt2: '#ffd166', label: 'small boat' }),
    el('buoy', 226, 386, 54, '#e4572e', '#ffd166', { alt: '#3f8f8a', alt2: '#ffffff', label: 'buoy' }),
    el('buoy', 392, 398, 44, '#d9a441', '#e4572e', { alt: '#c94f6d', alt2: '#fff3c4', label: 'buoy' }),
    el('duck', 84, 396, 50, '#f4ead8', '#c9b896', { alt: '#f7d154', alt2: '#e8a93c', label: 'harbor duck' }),
    el('flag', 64, 452, 86, '#e4572e', '#fff3c4', { alt: '#4a7fb5', label: 'dock flag' }),
    el('lamp', 168, 452, 100, '#ffe9a3', '#33304d', { alt: '#bfe8ff', label: 'dock lamp' }),
    el('crate', 248, 468, 66, '#b5835a', '#8a5a3b', { alt: '#7a9a7d', alt2: '#4c6b4f', label: 'crate' }),
    el('barrel', 316, 462, 72, '#a86a44', '#c98d5f', { alt: '#5a7d9a', alt2: '#7fa3bd', label: 'barrel' }),
    el('crate', 384, 476, 52, '#c98d5f', '#96603c', { alt: '#b5524c', alt2: '#7d3532', label: 'small crate' }),
    el('cat', 452, 472, 58, '#3a3554', '#ffd166', { alt: '#e08a3c', flip: true, label: 'dock cat' }),
    el('signpost', 532, 452, 78, '#3f8f8a', '#e4572e', { alt: '#d9a441', alt2: '#4a7fb5', flip: true, label: 'harbor sign' }),
    el('balloon', 36, 150, 46, '#5aa9e6', '#2f6fb2', { alt: '#ff8fa3', alt2: '#c94f6d', label: 'balloon' }),
    el('flower', 118, 502, 34, '#ff8fa3', '#ffd166', { alt: '#ffffff', label: 'dock flower' }),
    el('mushroom', 500, 502, 34, '#3f8f8a', '#ffffff', { alt: '#e4572e', label: 'dock mushroom' }),
  ];
  return {
    id: 'harbor-dawn', name: 'Harbor Dawn', elements,
    drawBackground(ctx, t) {
      skyGradient(ctx, [[0, '#5d6fb8'], [0.3, '#c97b9a'], [0.52, '#ffb26b'], [0.62, '#ffd98a']]);
      const sun = ctx.createRadialGradient(292, 262, 6, 292, 262, 170);
      sun.addColorStop(0, 'rgba(255,244,200,0.95)'); sun.addColorStop(0.3, 'rgba(255,205,115,0.5)');
      sun.addColorStop(1, 'rgba(255,180,90,0)');
      circle(ctx, 292, 262, 170, sun);
      circle(ctx, 292, 264, 40, '#fff3c4');
      polygon(ctx, [[0, 268], [110, 214], [220, 268]], 'rgba(70,58,110,0.75)');
      polygon(ctx, [[150, 268], [268, 202], [380, 268]], 'rgba(84,66,122,0.65)');
      polygon(ctx, [[420, 268], [520, 222], [584, 268]], 'rgba(70,58,110,0.8)');
      const sea = ctx.createLinearGradient(0, 262, 0, 440);
      sea.addColorStop(0, '#e8a37c'); sea.addColorStop(0.25, '#7fb2c9'); sea.addColorStop(1, '#3d7ea6');
      ctx.fillStyle = sea; ctx.fillRect(0, 262, PANEL_W, 178);
      ctx.fillStyle = 'rgba(255,220,150,0.5)';
      for (let i = 0; i < 9; i++) {
        const w = 26 + i * 9, y = 274 + i * 17;
        roundedRect(ctx, 292 - w / 2 + Math.sin(t * 1.3 + i * 1.7) * 7, y, w, 4.5, 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      const rng = makeRng(97);
      for (let i = 0; i < 26; i++) {
        const x = rng.range(8, 540), y = rng.range(282, 428), w = rng.range(16, 42);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + w / 2, y - 4 + Math.sin(t * 1.8 + i) * 1.6, x + w, y);
        ctx.stroke();
      }
      // rocks under the lighthouse
      polygon(ctx, [[452, 392], [496, 352], [548, 356], [584, 392], [584, 440], [452, 440]], '#5d5470');
      polygon(ctx, [[470, 392], [512, 362], [556, 392]], '#6e6484');
      // dock
      ctx.fillStyle = '#8a5a3b'; ctx.fillRect(0, 436, PANEL_W, 84);
      ctx.fillStyle = '#a86a44'; ctx.fillRect(0, 436, PANEL_W, 12);
      ctx.strokeStyle = 'rgba(90,58,40,0.7)'; ctx.lineWidth = 2.5;
      for (let x = 44; x < PANEL_W; x += 58) { ctx.beginPath(); ctx.moveTo(x, 448); ctx.lineTo(x - 8, 520); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, 478); ctx.lineTo(PANEL_W, 478); ctx.stroke();
      ctx.fillStyle = '#6b4530';
      for (const x of [26, 206, 386, 552]) { roundedRect(ctx, x, 424, 14, 40, 4); ctx.fill(); }
      speckle(ctx, 55, 60, 452, 516, 'rgba(60,38,24,0.35)', 2.2);
    },
  };
}

// ---- Level 4: Night Market ------------------------------------------------

function buildNightMarket() {
  const el = elementFactory(seedFromText('night-market'));
  const elements = [
    el('lantern', 70, 118, 62, '#ff8fa3', '#c94f6d', { alt: '#ffd166', alt2: '#d9a441', label: 'pink lantern' }),
    el('lantern', 172, 92, 54, '#ffd166', '#d9a441', { alt: '#8fd07a', alt2: '#4c9153', label: 'gold lantern' }),
    el('lantern', 292, 116, 68, '#ff6b6b', '#a83e3e', { alt: '#b388eb', alt2: '#7a5fa8', label: 'red lantern' }),
    el('lantern', 412, 92, 54, '#7fc4d8', '#3d7ea6', { alt: '#ffb84d', alt2: '#c97b2e', label: 'blue lantern' }),
    el('lantern', 514, 120, 62, '#ffb84d', '#c97b2e', { alt: '#ff8fa3', alt2: '#c94f6d', label: 'amber lantern' }),
    el('lantern', 232, 168, 46, '#b388eb', '#7a5fa8', { alt: '#ff6b6b', alt2: '#a83e3e', label: 'violet lantern' }),
    el('lantern', 356, 166, 46, '#8fd07a', '#4c9153', { alt: '#ffd166', alt2: '#d9a441', label: 'green lantern' }),
    el('stall', 104, 392, 150, '#c94f6d', '#ffb84d', { alt: '#3f8f8a', label: 'fruit stall' }),
    el('stall', 292, 406, 164, '#4a7fb5', '#ff8fa3', { alt: '#d9a441', label: 'sweet stall' }),
    el('stall', 480, 392, 150, '#6a9a5b', '#ffd166', { alt: '#b5524c', label: 'herb stall' }),
    el('crate', 36, 486, 54, '#b5835a', '#8a5a3b', { alt: '#7a5fa8', alt2: '#55407a', label: 'crate' }),
    el('barrel', 196, 480, 64, '#a86a44', '#c98d5f', { alt: '#3f8f8a', alt2: '#2c6b66', label: 'barrel' }),
    el('crate', 398, 488, 50, '#c98d5f', '#96603c', { alt: '#b5524c', alt2: '#7d3532', label: 'crate' }),
    el('plant', 548, 478, 62, '#5da05a', '#8fd07a', { alt: '#ff8fa3', alt2: '#ffb8d1', label: 'market plant' }),
    el('cat', 292, 492, 52, '#f0e6d2', '#ff8fa3', { alt: '#3a3554', label: 'market cat' }),
    el('flag', 540, 300, 78, '#ffd166', '#c94f6d', { alt: '#4ecdc4', flip: true, label: 'market flag' }),
    el('flag', 44, 300, 78, '#4ecdc4', '#fff3c4', { alt: '#ff6b81', label: 'market flag' }),
    el('bird', 130, 196, 26, '#2c2447', '#2c2447', { label: 'night bird' }),
    el('bird', 462, 200, 24, '#2c2447', '#2c2447', { flip: true, label: 'night bird' }),
    el('balloon', 292, 238, 48, '#b388eb', '#7a5fa8', { alt: '#ffd166', alt2: '#d9a441', label: 'balloon' }),
    el('mushroom', 140, 500, 34, '#b388eb', '#ffffff', { alt: '#ff6b6b', label: 'mushroom' }),
    el('flower', 452, 502, 32, '#ffd166', '#e4572e', { alt: '#ff8fa3', label: 'marigold' }),
  ];
  return {
    id: 'night-market', name: 'Night Market', elements,
    drawBackground(ctx, t) {
      skyGradient(ctx, [[0, '#1d1a3d'], [0.45, '#35295e'], [0.75, '#5d3a6e'], [1, '#7a4a6e']]);
      const rng = makeRng(1234);
      for (let i = 0; i < 90; i++) {
        const x = rng.range(4, 580), y = rng.range(4, 240);
        circle(ctx, x, y, rng.range(0.7, 1.9), `rgba(255,244,214,${0.35 + 0.5 * Math.abs(Math.sin(t * 0.8 + i))})`);
      }
      circle(ctx, 522, 52, 26, '#f7efdd');
      circle(ctx, 512, 44, 22, '#241f47');
      // rooftops
      const roofs = [[-10, 250, 120, 190], [96, 222, 110, 218], [196, 258, 128, 182], [316, 230, 104, 210], [412, 256, 120, 184], [522, 238, 90, 202]];
      const wrng = makeRng(777);
      for (const [x, y, w, h] of roofs) {
        ctx.fillStyle = '#2c2447'; ctx.fillRect(x, y, w, h);
        polygon(ctx, [[x - 6, y], [x + w + 6, y], [x + w / 2, y - 34]], '#241d3d');
        for (let wy = y + 22; wy < y + h - 18; wy += 34)
          for (let wx = x + 14; wx < x + w - 16; wx += 30)
            if (wrng.chance(0.55)) { ctx.fillStyle = 'rgba(255,205,110,0.9)'; ctx.fillRect(wx, wy, 13, 17); }
      }
      // string lights
      for (const [y0, sag] of [[64, 44], [128, 38]]) {
        ctx.strokeStyle = 'rgba(15,12,35,0.8)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-6, y0);
        ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 6, y0 - 8); ctx.stroke();
        for (let i = 0; i <= 14; i++) {
          const k = i / 14;
          const x = -6 + k * (PANEL_W + 12);
          const y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * (y0 + sag * 2) + k * k * (y0 - 8);
          const cols = ['#ffd166', '#ff8fa3', '#7fc4d8', '#8fd07a'];
          circle(ctx, x, y + 7, 9, 'rgba(255,205,110,0.22)');
          circle(ctx, x, y + 7, 4.2, cols[i % 4]);
        }
      }
      // cobbled ground
      ctx.fillStyle = '#4a3a5e'; ctx.fillRect(0, 446, PANEL_W, 74);
      ctx.fillStyle = 'rgba(255,190,120,0.14)'; ctx.fillRect(0, 446, PANEL_W, 8);
      const crng = makeRng(31);
      ctx.strokeStyle = 'rgba(28,20,48,0.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 42; i++) {
        ctx.beginPath();
        ctx.ellipse(crng.range(10, 574), crng.range(458, 514), crng.range(16, 30), crng.range(6, 10), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  };
}

// ---- Level 5: Grand Library -----------------------------------------------

function buildGrandLibrary() {
  const el = elementFactory(seedFromText('grand-library'));
  const elements = [];
  const shelfCols = [72, 178, 292, 406, 512];
  const shelfRows = [118, 214, 310];
  for (const y of shelfRows)
    for (const x of shelfCols)
      elements.push(el('shelfbooks', x, y, 92, '#b5524c', '#d9a441', { label: 'shelf of books' }));
  elements.push(
    el('clock', 292, 52, 62, '#d9a441', '#6b4530', { alt: '#b5524c', label: 'library clock' }),
    el('lantern', 96, 56, 50, '#ffb84d', '#8a5a3b', { alt: '#ff8fa3', label: 'hanging lamp' }),
    el('lantern', 488, 56, 50, '#ffb84d', '#8a5a3b', { alt: '#7fc4d8', label: 'hanging lamp' }),
    el('globe', 84, 448, 104, '#4a7fb5', '#8fd07a', { alt: '#d9a441', alt2: '#b5524c', label: 'globe' }),
    el('armchair', 216, 446, 118, '#8a4a5e', '#a86a7d', { alt: '#3f6b6b', alt2: '#5a8a8a', label: 'reading chair' }),
    el('tablelamp', 318, 438, 84, '#ffd166', '#d9a441', { alt: '#ff8fa3', alt2: '#c94f6d', label: 'reading lamp' }),
    el('bookstack', 404, 452, 88, '#b5524c', '#4a7fb5', { alt: '#6a9a5b', label: 'book stack' }),
    el('candle', 472, 442, 66, '#f7efdd', '#e8d9b8', { alt: '#ffb8d1', alt2: '#ff8fa3', label: 'candle' }),
    el('cat', 524, 478, 56, '#3a3554', '#ffd166', { alt: '#f0e6d2', flip: true, label: 'library cat' }),
    el('plant', 150, 482, 58, '#4c9153', '#6fae5e', { alt: '#c95d7b', alt2: '#ffb8d1', label: 'fern' }),
    el('mug', 356, 486, 46, '#7a5fa8', '#ffd166', { alt: '#e4572e', label: 'tea mug' }),
    el('picture', 292, 366, 66, '#35295e', '#d9a441', { alt: '#7a2e35', alt2: '#f6c177', label: 'portrait' }),
  );
  return {
    id: 'grand-library', name: 'Grand Library', elements,
    drawBackground(ctx, t) {
      skyGradient(ctx, [[0, '#4a3350'], [0.7, '#5d3f4a'], [1, '#6e4a42']]);
      // tall arched windows behind the shelves
      for (const x of [128, 292, 456]) {
        ctx.fillStyle = '#2c2447';
        ctx.beginPath();
        ctx.moveTo(x - 44, 360); ctx.lineTo(x - 44, 110);
        ctx.quadraticCurveTo(x, 40, x + 44, 110); ctx.lineTo(x + 44, 360);
        ctx.closePath(); ctx.fill();
        const g = ctx.createLinearGradient(0, 60, 0, 360);
        g.addColorStop(0, '#4a5a9e'); g.addColorStop(1, '#c97b9a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x - 36, 360); ctx.lineTo(x - 36, 112);
        ctx.quadraticCurveTo(x, 52, x + 36, 112); ctx.lineTo(x + 36, 360);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(44,36,71,0.85)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x, 66); ctx.lineTo(x, 360); ctx.stroke();
        for (const y of [150, 224, 298]) { ctx.beginPath(); ctx.moveTo(x - 36, y); ctx.lineTo(x + 36, y); ctx.stroke(); }
      }
      circle(ctx, 330, 104, 17, '#f7efdd');
      circle(ctx, 322, 97, 14, '#5a639f');
      const srng = makeRng(2024);
      for (let i = 0; i < 40; i++)
        circle(ctx, srng.range(96, 492), srng.range(70, 300), srng.range(0.7, 1.6), 'rgba(255,244,214,0.8)');
      // bookcase frame
      ctx.fillStyle = 'rgba(74,48,32,0.92)';
      for (const y of [160, 256, 352]) ctx.fillRect(14, y, PANEL_W - 28, 10);
      for (const x of [14, 124, 238, 352, 466, 560]) ctx.fillRect(x, 66, 10, 296);
      ctx.fillRect(14, 60, PANEL_W - 28, 10);
      // floor, rug, side table
      ctx.fillStyle = '#7a5238'; ctx.fillRect(0, 386, PANEL_W, 134);
      ctx.strokeStyle = 'rgba(90,58,40,0.6)'; ctx.lineWidth = 2.5;
      for (let x = 40; x < PANEL_W; x += 66) { ctx.beginPath(); ctx.moveTo(x, 386); ctx.lineTo(x - 16, 520); ctx.stroke(); }
      ellipse(ctx, 292, 486, 216, 34, '#7a2e35');
      ellipse(ctx, 292, 486, 186, 27, '#96424a');
      ellipse(ctx, 292, 486, 140, 19, '#b5835a');
      ctx.fillStyle = '#5a3a28';
      roundedRect(ctx, 282, 470, 72, 10, 4); ctx.fill();
      ctx.fillRect(292, 480, 8, 34); ctx.fillRect(336, 480, 8, 34);
      // drifting dust motes in the lamplight
      const drng = makeRng(88);
      for (let i = 0; i < 26; i++) {
        const x = drng.range(20, 564), y = drng.range(80, 470);
        circle(ctx, x + Math.sin(t * 0.5 + i * 2.1) * 6, y + Math.cos(t * 0.4 + i) * 4, 1.6, 'rgba(255,230,170,0.4)');
      }
    },
  };
}

// ---- the five levels, gentle first, devious last ---------------------------

export const LEVELS = [
  { build: buildSunsetPark, differences: 5, seconds: 150, hints: 3, blurb: 'Golden-hour warm-up.' },
  { build: buildCozyKitchen, differences: 7, seconds: 180, hints: 3, blurb: 'Tea is poured…' },
  { build: buildHarborDawn, differences: 9, seconds: 210, hints: 3, blurb: 'Boats & a lighthouse.' },
  { build: buildNightMarket, differences: 11, seconds: 240, hints: 3, blurb: 'Lanterns hide lies.' },
  { build: buildGrandLibrary, differences: 13, seconds: 270, hints: 3, blurb: 'Secrets in the shelves.' },
];

export function buildLevel(index) {
  const def = LEVELS[index];
  const scene = def.build();
  return { ...def, index, scene };
}
