// Interface chrome: the frame, HUD (counter, timer, score, combo), buttons,
// title screen with level cards, and the pause / complete / time-up cards.

import { circle, ellipse, roundedRect, star } from './painters.js';
import { clamp, easeOutBack } from './rng.js';
import { LEVELS } from './scenes.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const LEFT_PANEL = { x: 34, y: 104 };
export const RIGHT_PANEL = { x: 662, y: 104 };
export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export const pointInRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#2b1f4d'); g.addColorStop(0.55, '#201739'); g.addColorStop(1, '#150f2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % VIEW_W, y = (i * 97) % VIEW_H;
    circle(ctx, x, y, 1.3, `rgba(255,240,200,${0.1 + 0.16 * Math.abs(Math.sin(t * 0.7 + i))})`);
  }
  ellipse(ctx, 150, 60, 340, 130, 'rgba(255,143,163,0.07)');
  ellipse(ctx, 1140, 660, 360, 150, 'rgba(127,196,216,0.07)');
}

export function drawPanelFrame(ctx, x, y, w, h, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.strokeStyle = '#f7efdd'; ctx.lineWidth = 13;
  roundedRect(ctx, x - 6, y - 6, w + 12, h + 12, 16); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(74,53,96,0.92)';
  roundedRect(ctx, x + 12, y + 10, label.length * 9.4 + 26, 27, 13); ctx.fill();
  ctx.fillStyle = '#ffe9a3';
  ctx.font = `800 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 12 + (label.length * 9.4 + 26) / 2, y + 24);
  ctx.textBaseline = 'alphabetic';
}

function drawButton(ctx, btn, hoverId, accent = '#ffd166') {
  const hover = btn.id === hoverId;
  ctx.save();
  if (hover) { ctx.shadowColor = 'rgba(255,209,102,0.55)'; ctx.shadowBlur = 16; }
  ctx.fillStyle = btn.primary ? accent : hover ? '#4a3a73' : '#372a5c';
  roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, btn.h / 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = btn.primary ? 'rgba(255,255,255,0.65)' : 'rgba(255,233,163,0.4)';
  ctx.lineWidth = 1.6;
  roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, btn.h / 2); ctx.stroke();
  ctx.fillStyle = btn.primary ? '#3a2a10' : '#f7efdd';
  ctx.font = `800 ${btn.fontSize ?? 17}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export function hudButtons(state) {
  return [
    { id: 'hint', x: 884, y: 30, w: 118, h: 44, label: `Hint  ✦ ${state.hintsLeft}`, primary: state.hintsLeft > 0 },
    { id: 'pause', x: 1014, y: 30, w: 88, h: 44, label: state.screen === 'paused' ? 'Resume' : 'Pause' },
    { id: 'restart', x: 1114, y: 30, w: 64, h: 44, label: '↻', fontSize: 24 },
    { id: 'menu', x: 1190, y: 30, w: 64, h: 44, label: '☰', fontSize: 21 },
  ];
}

export function drawHud(ctx, state, t) {
  ctx.fillStyle = 'rgba(24,17,48,0.88)';
  roundedRect(ctx, 20, 14, VIEW_W - 40, 76, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,163,0.28)'; ctx.lineWidth = 1.6;
  roundedRect(ctx, 20, 14, VIEW_W - 40, 76, 20); ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = `900 25px ${FONT}`;
  ctx.fillText('MIRROR TWINS', 42, 48);
  ctx.fillStyle = '#cdbfe8';
  ctx.font = `700 16px ${FONT}`;
  ctx.fillText(`Level ${state.levelIndex + 1} · ${state.level.scene.name}`, 43, 72);

  // The counter: the heart of the game, impossible to miss.
  const left = state.total - state.found;
  ctx.fillStyle = '#f7efdd';
  roundedRect(ctx, 306, 26, 344, 52, 26); ctx.fill();
  const dotGap = Math.min(23, 138 / Math.max(1, state.total - 1));
  const dotR = state.total > 9 ? 7 : 9;
  for (let i = 0; i < state.total; i++) {
    const cx = 332 + i * dotGap;
    if (i < state.found) {
      circle(ctx, cx, 52, dotR, '#57b26a');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 4, 52); ctx.lineTo(cx - 1, 55.5); ctx.lineTo(cx + 4.5, 48);
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx, 52, dotR, 0, Math.PI * 2);
      ctx.strokeStyle = '#b9a8d8'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = '#8a76b8'; ctx.font = `800 12px ${FONT}`; ctx.textAlign = 'center';
      ctx.fillText('?', cx, 56);
    }
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#3a2a5e';
  ctx.font = `900 21px ${FONT}`;
  ctx.fillText(`${state.found} of ${state.total} found`, 636, 60);
  ctx.textAlign = 'left';

  // Timer with a draining bar; it pulses red under thirty seconds.
  const urgent = state.timeLeft <= 30 && state.screen === 'playing';
  const pulse = urgent ? 1 + 0.06 * Math.sin(t * 9) : 1;
  ctx.save();
  ctx.translate(712, 52); ctx.scale(pulse, pulse); ctx.translate(-712, -52);
  ctx.fillStyle = urgent ? '#ff5468' : '#f7efdd';
  ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(formatTime(state.timeLeft), 712, 58);
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundedRect(ctx, 664, 68, 96, 7, 3.5); ctx.fill();
  ctx.fillStyle = urgent ? '#ff5468' : '#7fc4d8';
  roundedRect(ctx, 664, 68, 96 * clamp(state.timeLeft / state.level.seconds, 0, 1), 7, 3.5); ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#cdbfe8'; ctx.font = `700 13px ${FONT}`;
  ctx.fillText('SCORE', 782, 40);
  ctx.fillStyle = '#fff3c4'; ctx.font = `900 24px ${FONT}`;
  ctx.fillText(String(state.score), 782, 66);
  if (state.combo >= 2) {
    ctx.fillStyle = '#ff8fa3'; ctx.font = `900 17px ${FONT}`;
    ctx.fillText(`combo ×${state.combo}`, 782, 84);
  }
  for (const btn of hudButtons(state)) drawButton(ctx, btn, state.hoverId);
  void left;
}

export function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(24,17,48,0.85)';
  roundedRect(ctx, 20, 638, VIEW_W - 40, 68, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,163,0.22)'; ctx.lineWidth = 1.5;
  roundedRect(ctx, 20, 638, VIEW_W - 40, 68, 18); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a3'; ctx.font = `800 20px ${FONT}`;
  ctx.fillText(state.message, 44, 680);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a794cc'; ctx.font = `600 15.5px ${FONT}`;
  ctx.fillText('Click either picture  ·  H hint  ·  P pause  ·  R restart  ·  M sound', VIEW_W - 44, 680);
}

export function levelCardRects() {
  return LEVELS.map((_, i) => ({ id: `level-${i}`, x: 64 + i * 234, y: 418, w: 216, h: 158 }));
}

export function drawTitle(ctx, state, t, drawPreview) {
  ctx.textAlign = 'center';
  ctx.font = `900 64px ${FONT}`;
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(20,12,45,0.8)';
  ctx.strokeText('MIRROR TWINS', VIEW_W / 2, 84);
  const grad = ctx.createLinearGradient(380, 0, 900, 0);
  grad.addColorStop(0, '#ffd166'); grad.addColorStop(0.5, '#ff8fa3'); grad.addColorStop(1, '#7fc4d8');
  ctx.fillStyle = grad;
  ctx.fillText('MIRROR TWINS', VIEW_W / 2, 84);
  ctx.fillStyle = '#e8ddff'; ctx.font = `700 21px ${FONT}`;
  ctx.fillText('Spot the difference — two pictures, a handful of little lies.', VIEW_W / 2, 118);

  drawPreview(ctx, t);

  const cards = levelCardRects();
  cards.forEach((card, i) => {
    const def = LEVELS[i];
    const locked = i > state.unlocked;
    const hover = state.hoverId === card.id && !locked;
    ctx.save();
    if (hover) { ctx.shadowColor = 'rgba(255,209,102,0.6)'; ctx.shadowBlur = 20; ctx.translate(0, -4); }
    ctx.fillStyle = locked ? 'rgba(40,32,70,0.75)' : '#372a5c';
    roundedRect(ctx, card.x, card.y, card.w, card.h, 18); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = hover ? '#ffd166' : 'rgba(255,233,163,0.3)'; ctx.lineWidth = hover ? 2.6 : 1.6;
    roundedRect(ctx, card.x, card.y, card.w, card.h, 18); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = locked ? '#8a76b8' : '#ffd166';
    ctx.font = `900 15px ${FONT}`;
    ctx.fillText(`LEVEL ${i + 1}`, card.x + card.w / 2, card.y + 30);
    ctx.fillStyle = locked ? '#a794cc' : '#f7efdd';
    ctx.font = `900 23px ${FONT}`;
    ctx.fillText(['Sunset Park', 'Cozy Kitchen', 'Harbor Dawn', 'Night Market', 'Grand Library'][i],
      card.x + card.w / 2, card.y + 60);
    ctx.font = `700 16px ${FONT}`; ctx.fillStyle = '#cdbfe8';
    ctx.fillText(`${def.differences} differences · ${formatTime(def.seconds)}`, card.x + card.w / 2, card.y + 88);
    for (let s = 0; s < 3; s++) {
      const earned = (state.starsByLevel[i] ?? 0) > s;
      star(ctx, card.x + card.w / 2 + (s - 1) * 34, card.y + 116, 13,
        earned ? '#ffd166' : 'rgba(160,140,200,0.35)');
    }
    ctx.font = `600 13.5px ${FONT}`; ctx.fillStyle = '#a794cc';
    ctx.fillText(locked ? 'Finish the level before to unlock' : def.blurb, card.x + card.w / 2, card.y + 144);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8ddff'; ctx.font = `700 18px ${FONT}`;
  ctx.fillText('Click a level card (or press 1–5).  Find every difference before the clock runs out!', VIEW_W / 2, 622);
  ctx.fillStyle = '#a794cc'; ctx.font = `600 15.5px ${FONT}`;
  ctx.fillText('A wrong click costs 5 seconds  ·  Quick finds build a combo  ·  H = hint, P = pause, R = restart', VIEW_W / 2, 652);
  if (state.totalScore > 0) {
    ctx.fillStyle = '#ffd166'; ctx.font = `800 17px ${FONT}`;
    ctx.fillText(`Total score this visit: ${state.totalScore}`, VIEW_W / 2, 684);
  }
}

export function overlayButtons(screen) {
  const cy = 512;
  if (screen === 'complete') return [
    { id: 'next', x: 452, y: cy, w: 168, h: 52, label: 'Next level ▸', primary: true },
    { id: 'replay', x: 636, y: cy, w: 120, h: 52, label: 'Replay' },
    { id: 'menu', x: 772, y: cy, w: 110, h: 52, label: 'Menu' },
  ];
  if (screen === 'gameover') return [
    { id: 'replay', x: 500, y: cy, w: 150, h: 52, label: 'Try again', primary: true },
    { id: 'menu', x: 666, y: cy, w: 110, h: 52, label: 'Menu' },
  ];
  return [ // paused
    { id: 'resume', x: 470, y: cy, w: 150, h: 52, label: 'Resume', primary: true },
    { id: 'restart', x: 636, y: cy, w: 120, h: 52, label: 'Restart' },
    { id: 'menu', x: 772, y: cy, w: 110, h: 52, label: 'Menu' },
  ];
}

export function drawOverlay(ctx, state, t) {
  ctx.fillStyle = 'rgba(14,9,32,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const card = { x: 390, y: 168, w: 500, h: 420 };
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#2e2154';
  roundedRect(ctx, card.x, card.y, card.w, card.h, 26); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 2.2;
  roundedRect(ctx, card.x, card.y, card.w, card.h, 26); ctx.stroke();
  ctx.textAlign = 'center';

  if (state.screen === 'complete') {
    ctx.fillStyle = '#ffd166'; ctx.font = `900 42px ${FONT}`;
    ctx.fillText('Level complete!', VIEW_W / 2, card.y + 66);
    for (let s = 0; s < 3; s++) {
      const age = state.overlayAge - 0.25 - s * 0.28;
      const scale = age <= 0 ? 0 : easeOutBack(Math.min(1, age / 0.45));
      if (scale > 0) star(ctx, VIEW_W / 2 + (s - 1) * 92, card.y + 140, 40 * scale,
        s < state.earnedStars ? '#ffd166' : 'rgba(160,140,200,0.35)');
    }
    ctx.fillStyle = '#e8ddff'; ctx.font = `700 21px ${FONT}`;
    ctx.fillText(`All ${state.total} differences found with ${formatTime(state.timeLeft)} to spare`, VIEW_W / 2, card.y + 216);
    ctx.fillStyle = '#cdbfe8'; ctx.font = `600 18px ${FONT}`;
    ctx.fillText(`Finds ${state.findPoints}   ·   Time bonus ${state.timeBonus}   ·   Best combo ×${state.bestCombo}`, VIEW_W / 2, card.y + 254);
    ctx.fillStyle = '#fff3c4'; ctx.font = `900 34px ${FONT}`;
    ctx.fillText(`Score ${state.score}`, VIEW_W / 2, card.y + 306);
  } else if (state.screen === 'gameover') {
    ctx.fillStyle = '#ff8fa3'; ctx.font = `900 42px ${FONT}`;
    ctx.fillText("Time's up!", VIEW_W / 2, card.y + 66);
    ctx.fillStyle = '#e8ddff'; ctx.font = `700 22px ${FONT}`;
    ctx.fillText(`You found ${state.found} of ${state.total} — ${state.total - state.found} got away.`, VIEW_W / 2, card.y + 130);
    ctx.fillStyle = '#cdbfe8'; ctx.font = `600 18px ${FONT}`;
    ctx.fillText('The dashed rings show where they were hiding.', VIEW_W / 2, card.y + 168);
    ctx.fillStyle = '#fff3c4'; ctx.font = `900 34px ${FONT}`;
    ctx.fillText(`Score ${state.score}`, VIEW_W / 2, card.y + 246);
    ctx.fillStyle = '#a794cc'; ctx.font = `600 16px ${FONT}`;
    ctx.fillText('Tip: scan in a grid — sky, middle, ground — on both panels.', VIEW_W / 2, card.y + 296);
  } else {
    ctx.fillStyle = '#f7efdd'; ctx.font = `900 42px ${FONT}`;
    ctx.fillText('Paused', VIEW_W / 2, card.y + 80);
    ctx.fillStyle = '#cdbfe8'; ctx.font = `600 19px ${FONT}`;
    ctx.fillText(`${state.found} of ${state.total} found · ${formatTime(state.timeLeft)} left on the clock`, VIEW_W / 2, card.y + 140);
    ctx.fillText('The twins are holding very still for you.', VIEW_W / 2, card.y + 196);
  }
  for (const btn of overlayButtons(state.screen)) drawButton(ctx, btn, state.hoverId);
  void t;
}
