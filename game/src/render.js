// Panel rendering: one scene, drawn twice from two element lists, clipped
// to its frame, with found markers mirrored onto both pictures.

import { PANEL_W, PANEL_H } from './scenes.js';
import { drawElement, circle, roundedRect, strokeLine } from './painters.js';
import { drawFoundMarker } from './effects.js';
import { LEFT_PANEL, RIGHT_PANEL, drawPanelFrame, FONT } from './ui.js';

export function drawPanel(ctx, scene, elements, origin, t, differences, opts = {}) {
  ctx.save();
  ctx.beginPath();
  roundedRect(ctx, origin.x, origin.y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(origin.x, origin.y);
  scene.drawBackground(ctx, t);
  for (const element of elements) drawElement(ctx, element, t);
  if (opts.reveal) {
    for (const diff of differences) {
      if (diff.found) continue;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,84,104,0.95)';
      ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const diff of differences) {
    if (diff.found) drawFoundMarker(ctx, diff.x, diff.y, diff.r, t, opts.now - diff.foundAt);
  }
  ctx.restore();
}

export function drawTwinPanels(ctx, state, t) {
  const opts = { reveal: state.screen === 'gameover', now: state.now };
  drawPanel(ctx, state.level.scene, state.left, LEFT_PANEL, t, state.differences, opts);
  drawPanel(ctx, state.level.scene, state.right, RIGHT_PANEL, t, state.differences, opts);
  drawPanelFrame(ctx, LEFT_PANEL.x, LEFT_PANEL.y, PANEL_W, PANEL_H, 'ORIGINAL');
  drawPanelFrame(ctx, RIGHT_PANEL.x, RIGHT_PANEL.y, PANEL_W, PANEL_H, 'THE TWIN');
  // centre badge between the twins
  const cx = VIEW_CENTRE_X, cy = LEFT_PANEL.y + PANEL_H / 2;
  circle(ctx, cx, cy, 21, '#ffd166');
  ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2);
  ctx.lineWidth = 3; ctx.strokeStyle = '#f7efdd'; ctx.stroke();
  ctx.fillStyle = '#3a2a10';
  ctx.font = `900 17px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('≠', cx, cy + 1);
  ctx.textBaseline = 'alphabetic';
}
const VIEW_CENTRE_X = 640;

// A faint ghost ring mirrors the cursor into the other panel, so the eye can
// compare the exact same spot in both pictures without flicking back.
export function drawMirrorCursor(ctx, state) {
  if (state.screen !== 'playing' || !state.mouse.inside) return;
  const { panel, lx, ly } = state.mouse;
  const other = panel === 'left' ? RIGHT_PANEL : LEFT_PANEL;
  const mine = panel === 'left' ? LEFT_PANEL : RIGHT_PANEL;
  for (const [origin, alpha] of [[mine, 0.5], [other, 0.85]]) {
    ctx.beginPath();
    ctx.arc(origin.x + lx, origin.y + ly, 17, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(origin.x + lx, origin.y + ly, 17, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(43,30,70,${alpha * 0.6})`;
    ctx.lineWidth = 4.6;
    ctx.globalCompositeOperation = 'destination-over';
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  strokeLine(ctx, other.x + lx + 12, other.y + ly + 12, other.x + lx + 23, other.y + ly + 23,
    'rgba(255,255,255,0.9)', 4);
}

// Title-screen preview: the park twins in miniature, two differences already
// ringed, so the game explains itself before a single click.
export function drawTitlePreview(ctx, preview, t) {
  const w = 238, h = Math.round(w * PANEL_H / PANEL_W);
  const y = 132, leftX = VIEW_CENTRE_X - w - 24, rightX = VIEW_CENTRE_X + 24;
  for (const [originX, elements, label] of [
    [leftX, preview.left, 'ORIGINAL'],
    [rightX, preview.right, 'THE TWIN'],
  ]) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#f7efdd';
    roundedRect(ctx, originX - 5, y - 5, w + 10, h + 10, 13); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); roundedRect(ctx, originX, y, w, h, 9); ctx.clip();
    ctx.translate(originX, y);
    ctx.scale(w / PANEL_W, h / PANEL_H);
    preview.scene.drawBackground(ctx, t);
    for (const element of elements) drawElement(ctx, element, t);
    for (const diff of preview.differences) {
      if (diff.found) drawFoundMarker(ctx, diff.x, diff.y, diff.r, t, 99);
    }
    ctx.restore();
    ctx.fillStyle = '#cdbfe8';
    ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText(label, originX + w / 2, y + h + 24);
  }
  circle(ctx, VIEW_CENTRE_X, y + h / 2, 19, '#ffd166');
  ctx.fillStyle = '#3a2a10';
  ctx.font = `900 16px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('≠', VIEW_CENTRE_X, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  // counter chip under the preview
  const found = preview.differences.filter((d) => d.found).length;
  ctx.fillStyle = '#f7efdd';
  roundedRect(ctx, VIEW_CENTRE_X - 104, y + h + 34, 208, 34, 17); ctx.fill();
  ctx.fillStyle = '#3a2a5e';
  ctx.font = `900 17px ${FONT}`;
  ctx.fillText(`${found} of ${preview.differences.length} found · ${preview.differences.length - found} to go`,
    VIEW_CENTRE_X, y + h + 57);
}
