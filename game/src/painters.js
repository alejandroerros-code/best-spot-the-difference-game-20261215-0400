// Element painters: every named thing in a scene (a tree, a lamp, a boat, a
// stack of books...) is drawn here from its kind, size and two colours.
// Both panels use the same painters, so a difference is only ever a changed
// element — never a different drawing style.

import { makeRng } from './rng.js';

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function polygon(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
export function strokeLine(ctx, x1, y1, x2, y2, color, width, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = cap; ctx.stroke();
}
export function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.46 : r;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function softShadow(ctx, x, y, rx) { ellipse(ctx, x, y, rx, rx * 0.22, 'rgba(20,12,40,0.22)'); }

// ---- nature & sky ---------------------------------------------------------

function paintTree(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.52, s * 0.42);
  ctx.fillStyle = '#6b4530';
  roundedRect(ctx, e.x - s * 0.055, e.y + s * 0.05, s * 0.11, s * 0.48, s * 0.04); ctx.fill();
  strokeLine(ctx, e.x, e.y + s * 0.16, e.x - s * 0.2, e.y - s * 0.08, '#6b4530', s * 0.06);
  strokeLine(ctx, e.x, e.y + s * 0.12, e.x + s * 0.22, e.y - s * 0.12, '#6b4530', s * 0.06);
  const blobs = [[0, -0.22, 0.34], [-0.26, -0.05, 0.26], [0.26, -0.05, 0.27], [-0.12, -0.38, 0.24], [0.14, -0.36, 0.23]];
  for (const [dx, dy, r] of blobs) circle(ctx, e.x + dx * s, e.y + dy * s, r * s, e.color);
  const rng = makeRng(e.seed);
  for (let i = 0; i < 9; i++) {
    const a = rng.range(0, Math.PI * 2), d = rng.range(0.05, 0.34) * s;
    circle(ctx, e.x + Math.cos(a) * d, e.y - s * 0.18 + Math.sin(a) * d * 0.8, s * 0.035, e.color2);
  }
  circle(ctx, e.x - s * 0.13, e.y - s * 0.34, s * 0.16, 'rgba(255,255,255,0.14)');
}
function paintPine(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.52, s * 0.34);
  ctx.fillStyle = '#5a3a28';
  roundedRect(ctx, e.x - s * 0.045, e.y + s * 0.3, s * 0.09, s * 0.24, 3); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const w = s * (0.42 - i * 0.1), top = e.y - s * (0.52 - i * 0.26), bot = top + s * 0.42;
    polygon(ctx, [[e.x - w, bot], [e.x + w, bot], [e.x, top]], i === 1 ? e.color2 : e.color);
  }
}
function paintBush(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.3, s * 0.5);
  for (const [dx, r] of [[-0.3, 0.3], [0, 0.38], [0.3, 0.3], [-0.14, 0.32], [0.16, 0.33]])
    circle(ctx, e.x + dx * s, e.y + (0.12 - r * 0.4) * s, r * s, e.color);
  const rng = makeRng(e.seed);
  for (let i = 0; i < 7; i++)
    circle(ctx, e.x + rng.range(-0.42, 0.42) * s, e.y + rng.range(-0.22, 0.12) * s, s * 0.055, e.color2);
}
function paintFlower(ctx, e) {
  const s = e.s;
  strokeLine(ctx, e.x, e.y + s * 0.5, e.x, e.y - s * 0.05, '#3f7d44', s * 0.07);
  ellipse(ctx, e.x - s * 0.16, e.y + s * 0.22, s * 0.17, s * 0.07, '#4c9153', -0.5);
  ellipse(ctx, e.x + s * 0.16, e.y + s * 0.3, s * 0.17, s * 0.07, '#3f7d44', 0.5);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, e.x + Math.cos(a) * s * 0.2, e.y - s * 0.18 + Math.sin(a) * s * 0.2, s * 0.17, s * 0.11, e.color, a);
  }
  circle(ctx, e.x, e.y - s * 0.18, s * 0.13, e.color2);
}
function paintCloud(ctx, e) {
  const s = e.s;
  ctx.fillStyle = e.color;
  for (const [dx, dy, rx, ry] of [[-0.3, 0.06, 0.3, 0.17], [0, -0.08, 0.36, 0.24], [0.32, 0.05, 0.28, 0.16], [0.05, 0.12, 0.42, 0.15]])
    ellipse(ctx, e.x + dx * s, e.y + dy * s, rx * s, ry * s, e.color);
  ellipse(ctx, e.x, e.y + s * 0.14, s * 0.4, s * 0.1, e.color2);
}
function paintBird(ctx, e) {
  const s = e.s, f = e.flip ? -1 : 1;
  ctx.strokeStyle = e.color; ctx.lineWidth = Math.max(2, s * 0.09); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(e.x - s * 0.42, e.y);
  ctx.quadraticCurveTo(e.x - s * 0.18, e.y - s * 0.3, e.x, e.y - s * 0.02);
  ctx.quadraticCurveTo(e.x + s * 0.18, e.y - s * 0.3, e.x + s * 0.42, e.y);
  ctx.stroke();
  circle(ctx, e.x + f * s * 0.05, e.y + s * 0.02, s * 0.09, e.color2);
}
function paintBalloon(ctx, e) {
  const s = e.s;
  ctx.beginPath();
  ctx.moveTo(e.x, e.y + s * 0.34);
  ctx.quadraticCurveTo(e.x - s * 0.05, e.y + s * 0.55, e.x + s * 0.04, e.y + s * 0.78);
  ctx.strokeStyle = 'rgba(40,30,60,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  ellipse(ctx, e.x, e.y - s * 0.08, s * 0.34, s * 0.42, e.color);
  ellipse(ctx, e.x - s * 0.13, e.y - s * 0.24, s * 0.1, s * 0.18, 'rgba(255,255,255,0.45)', -0.4);
  polygon(ctx, [[e.x - s * 0.08, e.y + s * 0.3], [e.x + s * 0.08, e.y + s * 0.3], [e.x, e.y + s * 0.42]], e.color2);
}
function paintKite(ctx, e) {
  const s = e.s;
  ctx.beginPath();
  ctx.moveTo(e.x, e.y + s * 0.5);
  ctx.quadraticCurveTo(e.x - s * 0.3, e.y + s * 0.85, e.x - s * 0.05, e.y + s * 1.15);
  ctx.strokeStyle = 'rgba(40,30,60,0.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  polygon(ctx, [[e.x, e.y - s * 0.5], [e.x + s * 0.34, e.y], [e.x, e.y + s * 0.5], [e.x - s * 0.34, e.y]], e.color);
  polygon(ctx, [[e.x, e.y - s * 0.5], [e.x + s * 0.34, e.y], [e.x, e.y]], e.color2);
  polygon(ctx, [[e.x, e.y + s * 0.5], [e.x - s * 0.34, e.y], [e.x, e.y]], e.color2);
  for (let i = 0; i < 3; i++)
    polygon(ctx, [[e.x - s * (0.12 + i * 0.06), e.y + s * (0.62 + i * 0.2)], [e.x + s * 0.02, e.y + s * (0.7 + i * 0.2)], [e.x - s * 0.04, e.y + s * (0.8 + i * 0.2)]], i % 2 ? e.color : e.color2);
}
function paintCat(ctx, e) {
  const s = e.s, f = e.flip ? -1 : 1;
  softShadow(ctx, e.x, e.y + s * 0.42, s * 0.42);
  ctx.strokeStyle = e.color; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(e.x - f * s * 0.3, e.y + s * 0.3);
  ctx.quadraticCurveTo(e.x - f * s * 0.55, e.y - s * 0.1, e.x - f * s * 0.38, e.y - s * 0.34);
  ctx.stroke();
  ellipse(ctx, e.x, e.y + s * 0.16, s * 0.34, s * 0.27, e.color);
  circle(ctx, e.x + f * s * 0.2, e.y - s * 0.18, s * 0.24, e.color);
  polygon(ctx, [[e.x + f * s * 0.02, e.y - s * 0.34], [e.x + f * s * 0.1, e.y - s * 0.58], [e.x + f * s * 0.24, e.y - s * 0.38]], e.color);
  polygon(ctx, [[e.x + f * s * 0.26, e.y - s * 0.4], [e.x + f * s * 0.42, e.y - s * 0.56], [e.x + f * s * 0.42, e.y - s * 0.3]], e.color);
  circle(ctx, e.x + f * s * 0.28, e.y - s * 0.2, s * 0.045, '#241a33');
  circle(ctx, e.x + f * s * 0.4, e.y - s * 0.1, s * 0.04, e.color2);
  ellipse(ctx, e.x + f * s * 0.18, e.y + s * 0.4, s * 0.16, s * 0.07, e.color);
  ellipse(ctx, e.x - f * s * 0.14, e.y + s * 0.4, s * 0.16, s * 0.07, e.color);
}

// ---- street, harbour & market ---------------------------------------------

function paintLamp(ctx, e, t) {
  const s = e.s;
  const glow = ctx.createRadialGradient(e.x, e.y - s * 0.42, 2, e.x, e.y - s * 0.42, s * 0.55);
  glow.addColorStop(0, 'rgba(255,214,120,0.55)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  circle(ctx, e.x, e.y - s * 0.42, s * 0.55, glow);
  softShadow(ctx, e.x, e.y + s * 0.52, s * 0.2);
  ctx.fillStyle = '#33304d';
  roundedRect(ctx, e.x - s * 0.035, e.y - s * 0.34, s * 0.07, s * 0.86, 3); ctx.fill();
  roundedRect(ctx, e.x - s * 0.12, e.y + s * 0.44, s * 0.24, s * 0.08, 3); ctx.fill();
  const flicker = 0.92 + 0.08 * Math.sin(t * 3 + e.seed);
  circle(ctx, e.x, e.y - s * 0.42, s * 0.15 * flicker, e.color);
  circle(ctx, e.x - s * 0.05, e.y - s * 0.47, s * 0.05, 'rgba(255,255,255,0.85)');
  polygon(ctx, [[e.x - s * 0.2, e.y - s * 0.52], [e.x + s * 0.2, e.y - s * 0.52], [e.x, e.y - s * 0.68]], e.color2);
}
function paintBench(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.34, s * 0.52);
  ctx.fillStyle = e.color;
  for (let i = 0; i < 3; i++) { roundedRect(ctx, e.x - s * 0.5, e.y - s * (0.34 - i * 0.15), s, s * 0.1, s * 0.04); ctx.fill(); }
  roundedRect(ctx, e.x - s * 0.52, e.y + s * 0.08, s * 1.04, s * 0.11, s * 0.04); ctx.fill();
  ctx.fillStyle = '#3a3554';
  for (const dx of [-0.42, 0.42]) { roundedRect(ctx, e.x + dx * s - s * 0.04, e.y + s * 0.16, s * 0.08, s * 0.2, 2); ctx.fill(); }
  circle(ctx, e.x + s * 0.3, e.y - s * 0.02, s * 0.07, e.color2);
}
function paintBuilding(ctx, e) {
  const s = e.s, w = s * 0.78, h = s * 1.25;
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - w / 2, e.y - h / 2, w, h, 4); ctx.fill();
  polygon(ctx, [[e.x - w / 2 - 4, e.y - h / 2], [e.x + w / 2 + 4, e.y - h / 2], [e.x, e.y - h / 2 - s * 0.3]], e.color2);
  const rng = makeRng(e.seed);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
    const lit = rng.chance(0.62);
    ctx.fillStyle = lit ? '#ffd98a' : 'rgba(30,26,54,0.55)';
    roundedRect(ctx, e.x - w / 2 + 8 + col * (w - 16) / 3, e.y - h / 2 + 12 + row * (h - 40) / 4, (w - 16) / 3 - 7, (h - 40) / 4 - 9, 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(30,26,54,0.8)';
  roundedRect(ctx, e.x - s * 0.09, e.y + h / 2 - s * 0.3, s * 0.18, s * 0.3, 3); ctx.fill();
}
function paintBoat(ctx, e, t) {
  const s = e.s, bob = Math.sin(t * 1.4 + e.seed) * s * 0.02, y = e.y + bob;
  ellipse(ctx, e.x, y + s * 0.34, s * 0.55, s * 0.07, 'rgba(255,255,255,0.25)');
  strokeLine(ctx, e.x, y + s * 0.12, e.x, y - s * 0.62, '#5a3a28', s * 0.05);
  polygon(ctx, [[e.x + s * 0.04, y - s * 0.6], [e.x + s * 0.04, y - s * 0.02], [e.x + s * 0.44, y - s * 0.02]], e.color2);
  polygon(ctx, [[e.x - s * 0.04, y - s * 0.52], [e.x - s * 0.04, y - s * 0.02], [e.x - s * 0.34, y - s * 0.02]], '#f4ead8');
  polygon(ctx, [[e.x, y - s * 0.62], [e.x + s * 0.2, y - s * 0.55], [e.x, y - s * 0.47]], e.color);
  polygon(ctx, [[e.x - s * 0.55, y + s * 0.05], [e.x + s * 0.55, y + s * 0.05], [e.x + s * 0.38, y + s * 0.34], [e.x - s * 0.38, y + s * 0.34]], e.color);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundedRect(ctx, e.x - s * 0.55, y + s * 0.05, s * 1.1, s * 0.07, 3); ctx.fill();
  for (const dx of [-0.28, 0, 0.28]) circle(ctx, e.x + dx * s, y + s * 0.2, s * 0.055, '#2c2447');
}
function paintLighthouse(ctx, e, t) {
  const s = e.s;
  const beam = ctx.createLinearGradient(e.x, e.y - s * 0.52, e.x + s * 1.5, e.y - s * 0.2);
  beam.addColorStop(0, 'rgba(255,230,150,0.5)'); beam.addColorStop(1, 'rgba(255,230,150,0)');
  polygon(ctx, [[e.x + s * 0.08, e.y - s * 0.56], [e.x + s * 1.55, e.y - s * 0.34], [e.x + s * 1.55, e.y + s * 0.02], [e.x + s * 0.08, e.y - s * 0.44]], beam);
  for (let i = 0; i < 5; i++) {
    const wTop = s * (0.17 + i * 0.022), wBot = s * (0.19 + i * 0.022);
    const yTop = e.y - s * 0.4 + i * s * 0.19, yBot = yTop + s * 0.19;
    polygon(ctx, [[e.x - wTop, yTop], [e.x + wTop, yTop], [e.x + wBot, yBot], [e.x - wBot, yBot]], i % 2 ? '#f2ead9' : e.color);
  }
  ctx.fillStyle = '#33304d';
  roundedRect(ctx, e.x - s * 0.2, e.y - s * 0.48, s * 0.4, s * 0.09, 3); ctx.fill();
  circle(ctx, e.x, e.y - s * 0.55, s * 0.11, '#ffe9a3');
  polygon(ctx, [[e.x - s * 0.17, e.y - s * 0.62], [e.x + s * 0.17, e.y - s * 0.62], [e.x, e.y - s * 0.8]], e.color2);
  ctx.fillStyle = '#2c2447';
  roundedRect(ctx, e.x - s * 0.07, e.y + s * 0.28, s * 0.14, s * 0.26, 4); ctx.fill();
  circle(ctx, e.x, e.y - s * 0.05, s * 0.06, '#ffd98a');
}
function paintCrate(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.48, s * 0.46);
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.44, e.y - s * 0.44, s * 0.88, s * 0.88, 4); ctx.fill();
  ctx.strokeStyle = e.color2; ctx.lineWidth = s * 0.07;
  ctx.strokeRect(e.x - s * 0.4, e.y - s * 0.4, s * 0.8, s * 0.8);
  strokeLine(ctx, e.x - s * 0.4, e.y - s * 0.4, e.x + s * 0.4, e.y + s * 0.4, e.color2, s * 0.06);
  strokeLine(ctx, e.x + s * 0.4, e.y - s * 0.4, e.x - s * 0.4, e.y + s * 0.4, e.color2, s * 0.06);
}
function paintBarrel(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.5, s * 0.36);
  ctx.fillStyle = e.color;
  ctx.beginPath();
  ctx.moveTo(e.x - s * 0.3, e.y - s * 0.46);
  ctx.quadraticCurveTo(e.x - s * 0.44, e.y, e.x - s * 0.3, e.y + s * 0.46);
  ctx.lineTo(e.x + s * 0.3, e.y + s * 0.46);
  ctx.quadraticCurveTo(e.x + s * 0.44, e.y, e.x + s * 0.3, e.y - s * 0.46);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, e.x, e.y - s * 0.46, s * 0.3, s * 0.09, e.color2);
  for (const dy of [-0.24, 0.05, 0.32]) {
    ctx.beginPath(); ctx.ellipse(e.x, e.y + dy * s, s * 0.4, s * 0.1, 0, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = 'rgba(40,28,50,0.55)'; ctx.lineWidth = s * 0.055; ctx.stroke();
  }
}
function paintBuoy(ctx, e, t) {
  const s = e.s, y = e.y + Math.sin(t * 1.8 + e.seed) * s * 0.05;
  ellipse(ctx, e.x, y + s * 0.32, s * 0.42, s * 0.08, 'rgba(255,255,255,0.3)');
  polygon(ctx, [[e.x - s * 0.3, y + s * 0.3], [e.x + s * 0.3, y + s * 0.3], [e.x + s * 0.16, y - s * 0.18], [e.x - s * 0.16, y - s * 0.18]], e.color);
  ctx.fillStyle = '#f4ead8';
  roundedRect(ctx, e.x - s * 0.24, y + s * 0.02, s * 0.48, s * 0.12, 3); ctx.fill();
  strokeLine(ctx, e.x, y - s * 0.18, e.x, y - s * 0.42, '#33304d', s * 0.06);
  circle(ctx, e.x, y - s * 0.48, s * 0.1, e.color2);
}
function paintLantern(ctx, e, t) {
  const s = e.s, sway = Math.sin(t * 1.2 + e.seed) * s * 0.05, x = e.x + sway;
  strokeLine(ctx, e.x, e.y - s * 0.72, x, e.y - s * 0.4, 'rgba(20,16,40,0.7)', 2);
  const glow = ctx.createRadialGradient(x, e.y, 2, x, e.y, s * 0.75);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  circle(ctx, x, e.y, s * 0.75, glow);
  ellipse(ctx, x, e.y, s * 0.34, s * 0.42, e.color);
  ctx.strokeStyle = 'rgba(90,40,20,0.45)'; ctx.lineWidth = 1.6;
  for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) {
    ctx.beginPath(); ctx.ellipse(x, e.y, Math.abs(k) * s * 0.34 + 2, s * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = e.color2;
  roundedRect(ctx, x - s * 0.16, e.y - s * 0.5, s * 0.32, s * 0.1, 3); ctx.fill();
  roundedRect(ctx, x - s * 0.16, e.y + s * 0.4, s * 0.32, s * 0.1, 3); ctx.fill();
  strokeLine(ctx, x, e.y + s * 0.5, x, e.y + s * 0.72, e.color2, 3);
  circle(ctx, x, e.y + s * 0.76, s * 0.06, e.color2);
}
function paintStall(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.52, s * 0.58);
  ctx.fillStyle = '#7a5238';
  roundedRect(ctx, e.x - s * 0.52, e.y + s * 0.08, s * 1.04, s * 0.44, 4); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 4; i++) ctx.fillRect(e.x - s * 0.52 + i * s * 0.27, e.y + s * 0.1, 2, s * 0.4);
  for (const dx of [-0.48, 0.48]) strokeLine(ctx, e.x + dx * s, e.y + s * 0.1, e.x + dx * s, e.y - s * 0.34, '#5a3a28', s * 0.05);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f4ead8' : e.color;
    const x0 = e.x - s * 0.62 + i * s * 0.207;
    ctx.beginPath();
    ctx.moveTo(x0, e.y - s * 0.52); ctx.lineTo(x0 + s * 0.207, e.y - s * 0.52);
    ctx.lineTo(x0 + s * 0.24, e.y - s * 0.26);
    ctx.quadraticCurveTo(x0 + s * 0.1, e.y - s * 0.18, x0 - s * 0.03, e.y - s * 0.26);
    ctx.closePath(); ctx.fill();
  }
  const rng = makeRng(e.seed);
  for (let i = 0; i < 8; i++) {
    const gx = e.x - s * 0.42 + (i % 4) * s * 0.27, gy = e.y - s * 0.02 + Math.floor(i / 4) * s * 0.02;
    circle(ctx, gx, gy, s * 0.1, rng.pick([e.color2, '#ffb84d', '#8fd07a', '#ff8fa3']));
    circle(ctx, gx - s * 0.03, gy - s * 0.04, s * 0.03, 'rgba(255,255,255,0.6)');
  }
}
function paintFlag(ctx, e, t) {
  const s = e.s, wave = Math.sin(t * 2.4 + e.seed) * s * 0.06, f = e.flip ? -1 : 1;
  strokeLine(ctx, e.x, e.y + s * 0.55, e.x, e.y - s * 0.55, '#4a4266', s * 0.06);
  circle(ctx, e.x, e.y - s * 0.58, s * 0.07, '#ffd98a');
  ctx.beginPath();
  ctx.moveTo(e.x, e.y - s * 0.52);
  ctx.quadraticCurveTo(e.x + f * s * 0.3, e.y - s * 0.56 + wave, e.x + f * s * 0.58, e.y - s * 0.4 + wave);
  ctx.quadraticCurveTo(e.x + f * s * 0.3, e.y - s * 0.26 + wave, e.x, e.y - s * 0.2);
  ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
  star(ctx, e.x + f * s * 0.2, e.y - s * 0.36 + wave * 0.6, s * 0.1, e.color2);
}
function paintSignpost(ctx, e) {
  const s = e.s, f = e.flip ? -1 : 1;
  softShadow(ctx, e.x, e.y + s * 0.52, s * 0.24);
  ctx.fillStyle = '#6b4530';
  roundedRect(ctx, e.x - s * 0.05, e.y - s * 0.5, s * 0.1, s * 1.02, 3); ctx.fill();
  ctx.fillStyle = e.color;
  polygon(ctx, [[e.x - f * s * 0.08, e.y - s * 0.46], [e.x + f * s * 0.44, e.y - s * 0.46], [e.x + f * s * 0.58, e.y - s * 0.33], [e.x + f * s * 0.44, e.y - s * 0.2], [e.x - f * s * 0.08, e.y - s * 0.2]], e.color);
  polygon(ctx, [[e.x + f * s * 0.08, e.y - s * 0.1], [e.x - f * s * 0.4, e.y - s * 0.1], [e.x - f * s * 0.54, e.y + s * 0.03], [e.x - f * s * 0.4, e.y + s * 0.16], [e.x + f * s * 0.08, e.y + s * 0.16]], e.color2);
  circle(ctx, e.x, e.y - s * 0.54, s * 0.08, '#ffd98a');
}

// ---- indoors: kitchen & library -------------------------------------------

function paintJar(ctx, e) {
  const s = e.s;
  ctx.fillStyle = 'rgba(220,238,245,0.85)';
  roundedRect(ctx, e.x - s * 0.3, e.y - s * 0.34, s * 0.6, s * 0.8, s * 0.12); ctx.fill();
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.26, e.y - s * 0.05, s * 0.52, s * 0.47, s * 0.09); ctx.fill();
  const rng = makeRng(e.seed);
  for (let i = 0; i < 6; i++) circle(ctx, e.x + rng.range(-0.18, 0.18) * s, e.y + rng.range(0.02, 0.34) * s, s * 0.07, e.color2);
  ctx.fillStyle = '#8a5a3b';
  roundedRect(ctx, e.x - s * 0.34, e.y - s * 0.5, s * 0.68, s * 0.18, s * 0.06); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  roundedRect(ctx, e.x - s * 0.22, e.y - s * 0.26, s * 0.1, s * 0.55, s * 0.05); ctx.fill();
}
function paintMug(ctx, e) {
  const s = e.s, f = e.flip ? -1 : 1;
  ctx.strokeStyle = e.color; ctx.lineWidth = s * 0.11;
  ctx.beginPath(); ctx.arc(e.x + f * s * 0.36, e.y, s * 0.2, -1.2, 1.2, f < 0); ctx.stroke();
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.32, e.y - s * 0.36, s * 0.64, s * 0.74, s * 0.1); ctx.fill();
  ellipse(ctx, e.x, e.y - s * 0.36, s * 0.32, s * 0.09, '#5a3a28');
  star(ctx, e.x, e.y + s * 0.02, s * 0.17, e.color2);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const dx of [-0.12, 0.12]) {
    ctx.beginPath();
    ctx.moveTo(e.x + dx * s, e.y - s * 0.52);
    ctx.quadraticCurveTo(e.x + dx * s - 4, e.y - s * 0.66, e.x + dx * s, e.y - s * 0.8);
    ctx.stroke();
  }
}
function paintTeapot(ctx, e) {
  const s = e.s, f = e.flip ? -1 : 1;
  softShadow(ctx, e.x, e.y + s * 0.44, s * 0.46);
  ctx.strokeStyle = e.color; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(e.x - f * s * 0.42, e.y - s * 0.02, s * 0.22, Math.PI * 0.6, Math.PI * 1.7, f < 0); ctx.stroke();
  polygon(ctx, [[e.x + f * s * 0.3, e.y - s * 0.18], [e.x + f * s * 0.62, e.y - s * 0.42], [e.x + f * s * 0.58, e.y - s * 0.2], [e.x + f * s * 0.36, e.y + s * 0.08]], e.color);
  ellipse(ctx, e.x, e.y + s * 0.08, s * 0.42, s * 0.36, e.color);
  ellipse(ctx, e.x - s * 0.14, e.y - s * 0.06, s * 0.13, s * 0.2, 'rgba(255,255,255,0.35)', -0.4);
  ctx.fillStyle = e.color2;
  roundedRect(ctx, e.x - s * 0.2, e.y - s * 0.36, s * 0.4, s * 0.12, s * 0.05); ctx.fill();
  circle(ctx, e.x, e.y - s * 0.42, s * 0.09, e.color2);
  for (const dx of [-0.2, 0, 0.2]) circle(ctx, e.x + dx * s, e.y + s * 0.14, s * 0.06, 'rgba(255,255,255,0.8)');
}
function paintClock(ctx, e, t) {
  const s = e.s;
  circle(ctx, e.x, e.y, s * 0.48, e.color2);
  circle(ctx, e.x, e.y, s * 0.42, '#f7efdd');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, e.x + Math.cos(a) * s * 0.34, e.y + Math.sin(a) * s * 0.34, i % 3 ? 2 : 3.4, '#4a4266');
  }
  const hourA = ((e.seed % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (((e.seed >> 4) % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  strokeLine(ctx, e.x, e.y, e.x + Math.cos(hourA) * s * 0.2, e.y + Math.sin(hourA) * s * 0.2, '#2c2447', s * 0.07);
  strokeLine(ctx, e.x, e.y, e.x + Math.cos(minA) * s * 0.3, e.y + Math.sin(minA) * s * 0.3, '#2c2447', s * 0.05);
  const secA = (t % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  strokeLine(ctx, e.x, e.y, e.x + Math.cos(secA) * s * 0.33, e.y + Math.sin(secA) * s * 0.33, e.color, 2);
  circle(ctx, e.x, e.y, s * 0.05, e.color);
}
function paintPicture(ctx, e) {
  const s = e.s, w = s * 1.05, h = s * 0.82;
  ctx.fillStyle = '#8a5a3b';
  roundedRect(ctx, e.x - w / 2, e.y - h / 2, w, h, 4); ctx.fill();
  ctx.fillStyle = e.color;
  ctx.fillRect(e.x - w / 2 + 6, e.y - h / 2 + 6, w - 12, h - 12);
  circle(ctx, e.x + w * 0.22, e.y - h * 0.18, s * 0.13, '#ffe9a3');
  polygon(ctx, [[e.x - w / 2 + 6, e.y + h / 2 - 6], [e.x - w * 0.12, e.y - h * 0.08], [e.x + w * 0.14, e.y + h / 2 - 6]], e.color2);
  polygon(ctx, [[e.x - w * 0.02, e.y + h / 2 - 6], [e.x + w * 0.26, e.y + h * 0.02], [e.x + w / 2 - 6, e.y + h / 2 - 6]], 'rgba(30,50,60,0.55)');
}
function paintPlantPot(ctx, e) {
  const s = e.s;
  const rng = makeRng(e.seed);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34 + rng.range(-0.06, 0.06);
    const len = s * rng.range(0.42, 0.62);
    ellipse(ctx, e.x + Math.cos(a) * len * 0.62, e.y - s * 0.05 + Math.sin(a) * len * 0.62, len * 0.42, s * 0.1, i % 2 ? e.color : e.color2, a);
  }
  polygon(ctx, [[e.x - s * 0.34, e.y + s * 0.02], [e.x + s * 0.34, e.y + s * 0.02], [e.x + s * 0.25, e.y + s * 0.48], [e.x - s * 0.25, e.y + s * 0.48]], '#c96f4a');
  ctx.fillStyle = '#a85638';
  roundedRect(ctx, e.x - s * 0.38, e.y - s * 0.08, s * 0.76, s * 0.14, 3); ctx.fill();
}
function paintFruitBowl(ctx, e) {
  const s = e.s;
  const fruits = [[-0.3, -0.12, '#ff8fa3'], [-0.1, -0.24, '#ffb84d'], [0.12, -0.26, '#ff6b6b'], [0.32, -0.12, '#8fd07a'], [0, -0.08, '#ffd166']];
  for (const [dx, dy, c] of fruits) {
    circle(ctx, e.x + dx * s, e.y + dy * s, s * 0.17, c);
    ellipse(ctx, e.x + dx * s + s * 0.05, e.y + dy * s - s * 0.17, s * 0.08, s * 0.04, '#4c9153', -0.6);
  }
  ctx.beginPath();
  ctx.moveTo(e.x - s * 0.55, e.y);
  ctx.quadraticCurveTo(e.x, e.y + s * 0.62, e.x + s * 0.55, e.y);
  ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
  ellipse(ctx, e.x, e.y, s * 0.55, s * 0.1, e.color2);
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.2, e.y + s * 0.34, s * 0.4, s * 0.09, 3); ctx.fill();
}
function paintBookStack(ctx, e) {
  const s = e.s, rng = makeRng(e.seed);
  const cols = [e.color, e.color2, '#4a7fb5', '#c96f4a', '#6a9a5b'];
  let y = e.y + s * 0.42;
  for (let i = 0; i < 4; i++) {
    const w = s * rng.range(0.78, 0.98), h = s * 0.2, x = e.x - w / 2 + rng.range(-0.05, 0.05) * s;
    ctx.fillStyle = cols[i % cols.length];
    roundedRect(ctx, x, y - h, w, h, 3); ctx.fill();
    ctx.fillStyle = 'rgba(247,239,221,0.92)';
    ctx.fillRect(x + w - s * 0.09, y - h + 3, s * 0.06, h - 6);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(x + s * 0.09, y - h + h * 0.32, w * 0.4, 3);
    y -= h + 2;
  }
}
function paintShelfBooks(ctx, e) {
  const s = e.s, rng = makeRng(e.seed);
  const cols = ['#b5524c', '#4a7fb5', '#6a9a5b', '#d9a441', '#7a5fa8', '#c96f4a', '#3f8f8a', e.color, e.color2];
  let x = e.x - s * 0.52;
  while (x < e.x + s * 0.44) {
    const w = s * rng.range(0.07, 0.13), h = s * rng.range(0.62, 0.92);
    ctx.save();
    ctx.translate(x + w / 2, e.y + s * 0.46);
    if (rng.chance(0.12)) ctx.rotate(rng.range(-0.16, 0.16));
    ctx.fillStyle = rng.pick(cols);
    roundedRect(ctx, -w / 2, -h, w, h, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,190,0.85)';
    ctx.fillRect(-w / 2 + 2, -h + s * 0.08, w - 4, 2.5);
    ctx.fillRect(-w / 2 + 2, -s * 0.12, w - 4, 2.5);
    ctx.restore();
    x += w + s * 0.018;
  }
  ctx.fillStyle = '#6b4530';
  roundedRect(ctx, e.x - s * 0.58, e.y + s * 0.46, s * 1.16, s * 0.09, 3); ctx.fill();
}
function paintGlobe(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.52, s * 0.36);
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = s * 0.06;
  ctx.beginPath(); ctx.arc(e.x, e.y - s * 0.08, s * 0.46, Math.PI * 0.15, Math.PI * 1.35); ctx.stroke();
  circle(ctx, e.x, e.y - s * 0.08, s * 0.4, e.color);
  ctx.save();
  ctx.beginPath(); ctx.arc(e.x, e.y - s * 0.08, s * 0.4, 0, Math.PI * 2); ctx.clip();
  const rng = makeRng(e.seed);
  for (let i = 0; i < 6; i++)
    ellipse(ctx, e.x + rng.range(-0.3, 0.3) * s, e.y - s * 0.08 + rng.range(-0.3, 0.3) * s, s * rng.range(0.1, 0.22), s * rng.range(0.07, 0.14), e.color2, rng.range(0, 3));
  ctx.restore();
  polygon(ctx, [[e.x - s * 0.3, e.y + s * 0.5], [e.x + s * 0.3, e.y + s * 0.5], [e.x + s * 0.12, e.y + s * 0.3], [e.x - s * 0.12, e.y + s * 0.3]], '#6b4530');
}
function paintArmchair(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.5, s * 0.52);
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.44, e.y - s * 0.52, s * 0.88, s * 0.78, s * 0.18); ctx.fill();
  ctx.fillStyle = e.color2;
  roundedRect(ctx, e.x - s * 0.34, e.y - s * 0.42, s * 0.68, s * 0.56, s * 0.14); ctx.fill();
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.56, e.y - s * 0.12, s * 0.24, s * 0.52, s * 0.1); ctx.fill();
  roundedRect(ctx, e.x + s * 0.32, e.y - s * 0.12, s * 0.24, s * 0.52, s * 0.1); ctx.fill();
  roundedRect(ctx, e.x - s * 0.4, e.y + s * 0.12, s * 0.8, s * 0.3, s * 0.1); ctx.fill();
  star(ctx, e.x, e.y - s * 0.14, s * 0.14, 'rgba(255,240,200,0.9)');
  ctx.fillStyle = '#4a3220';
  for (const dx of [-0.36, 0.36]) ctx.fillRect(e.x + dx * s - 3, e.y + s * 0.42, 6, s * 0.12);
}
function paintTableLamp(ctx, e, t) {
  const s = e.s;
  const glow = ctx.createRadialGradient(e.x, e.y - s * 0.3, 2, e.x, e.y - s * 0.3, s * 0.8);
  glow.addColorStop(0, 'rgba(255,214,120,0.5)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
  circle(ctx, e.x, e.y - s * 0.3, s * 0.8, glow);
  strokeLine(ctx, e.x, e.y + s * 0.34, e.x, e.y - s * 0.12, '#4a4266', s * 0.07);
  ellipse(ctx, e.x, e.y + s * 0.4, s * 0.3, s * 0.08, '#4a4266');
  polygon(ctx, [[e.x - s * 0.2, e.y - s * 0.52], [e.x + s * 0.2, e.y - s * 0.52], [e.x + s * 0.36, e.y - s * 0.08], [e.x - s * 0.36, e.y - s * 0.08]], e.color);
  ctx.fillStyle = e.color2;
  roundedRect(ctx, e.x - s * 0.36, e.y - s * 0.13, s * 0.72, s * 0.07, 3); ctx.fill();
}
function paintCandle(ctx, e, t) {
  const s = e.s, flick = Math.sin(t * 7 + e.seed) * s * 0.03;
  const glow = ctx.createRadialGradient(e.x, e.y - s * 0.42, 2, e.x, e.y - s * 0.42, s * 0.6);
  glow.addColorStop(0, 'rgba(255,190,90,0.55)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  circle(ctx, e.x, e.y - s * 0.42, s * 0.6, glow);
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.16, e.y - s * 0.22, s * 0.32, s * 0.68, s * 0.06); ctx.fill();
  ellipse(ctx, e.x, e.y - s * 0.22, s * 0.16, s * 0.05, e.color2);
  ellipse(ctx, e.x + flick, e.y - s * 0.42, s * 0.09, s * 0.18, '#ffb84d');
  ellipse(ctx, e.x + flick, e.y - s * 0.38, s * 0.045, s * 0.1, '#fff3c4');
  ellipse(ctx, e.x, e.y + s * 0.5, s * 0.3, s * 0.07, '#8a5a3b');
}
function paintChair(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.52, s * 0.4);
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.34, e.y - s * 0.54, s * 0.68, s * 0.62, s * 0.1); ctx.fill();
  ctx.fillStyle = e.color2;
  roundedRect(ctx, e.x - s * 0.25, e.y - s * 0.45, s * 0.5, s * 0.44, s * 0.08); ctx.fill();
  ctx.fillStyle = e.color;
  roundedRect(ctx, e.x - s * 0.42, e.y + s * 0.04, s * 0.84, s * 0.14, s * 0.05); ctx.fill();
  for (const dx of [-0.34, 0.34]) { roundedRect(ctx, e.x + dx * s - s * 0.04, e.y + s * 0.16, s * 0.08, s * 0.36, 2); ctx.fill(); }
}
function paintMushroom(ctx, e) {
  const s = e.s;
  softShadow(ctx, e.x, e.y + s * 0.46, s * 0.34);
  ctx.fillStyle = '#f2e4c8';
  roundedRect(ctx, e.x - s * 0.14, e.y - s * 0.05, s * 0.28, s * 0.5, s * 0.08); ctx.fill();
  ctx.beginPath();
  ctx.arc(e.x, e.y - s * 0.02, s * 0.46, Math.PI, 0);
  ctx.quadraticCurveTo(e.x, e.y + s * 0.14, e.x - s * 0.46, e.y - s * 0.02);
  ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
  for (const [dx, dy, r] of [[-0.22, -0.24, 0.09], [0.05, -0.36, 0.11], [0.28, -0.18, 0.08], [-0.02, -0.14, 0.07]])
    circle(ctx, e.x + dx * s, e.y + dy * s, r * s, e.color2);
}
function paintDuck(ctx, e, t) {
  const s = e.s, f = e.flip ? -1 : 1, y = e.y + Math.sin(t * 2 + e.seed) * s * 0.03;
  ellipse(ctx, e.x, y + s * 0.3, s * 0.5, s * 0.08, 'rgba(255,255,255,0.35)');
  ellipse(ctx, e.x, y + s * 0.08, s * 0.42, s * 0.3, e.color);
  polygon(ctx, [[e.x - f * s * 0.36, y], [e.x - f * s * 0.58, y - s * 0.24], [e.x - f * s * 0.2, y - s * 0.1]], e.color);
  circle(ctx, e.x + f * s * 0.34, y - s * 0.24, s * 0.24, e.color);
  polygon(ctx, [[e.x + f * s * 0.5, y - s * 0.3], [e.x + f * s * 0.78, y - s * 0.2], [e.x + f * s * 0.5, y - s * 0.12]], '#ff9f43');
  circle(ctx, e.x + f * s * 0.4, y - s * 0.3, s * 0.045, '#241a33');
  ellipse(ctx, e.x - f * s * 0.05, y + s * 0.08, s * 0.24, s * 0.15, e.color2, f * -0.3);
}

const PAINTERS = {
  tree: paintTree, pine: paintPine, bush: paintBush, flower: paintFlower,
  cloud: paintCloud, bird: paintBird, balloon: paintBalloon, kite: paintKite,
  cat: paintCat, lamp: paintLamp, bench: paintBench, building: paintBuilding,
  boat: paintBoat, lighthouse: paintLighthouse, crate: paintCrate,
  barrel: paintBarrel, buoy: paintBuoy, lantern: paintLantern, stall: paintStall,
  flag: paintFlag, signpost: paintSignpost, jar: paintJar, mug: paintMug,
  teapot: paintTeapot, clock: paintClock, picture: paintPicture,
  plant: paintPlantPot, fruitbowl: paintFruitBowl, bookstack: paintBookStack,
  shelfbooks: paintShelfBooks, globe: paintGlobe, armchair: paintArmchair,
  tablelamp: paintTableLamp, candle: paintCandle, chair: paintChair,
  mushroom: paintMushroom, duck: paintDuck,
};

export function drawElement(ctx, element, timeSeconds) {
  const painter = PAINTERS[element.kind];
  if (painter) painter(ctx, element, timeSeconds);
}
export const ELEMENT_KINDS = Object.keys(PAINTERS);
