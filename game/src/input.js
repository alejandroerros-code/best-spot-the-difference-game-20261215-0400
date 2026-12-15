// Input: pointer position in the game's 1280×720 logical space (the canvas
// is letterboxed to the window), which panel it is over, and keyboard verbs.

import { VIEW_W, VIEW_H, LEFT_PANEL, RIGHT_PANEL } from './ui.js';
import { PANEL_W, PANEL_H } from './scenes.js';

export function fitCanvasToWindow(canvas) {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  return scale;
}

export function pointerPosition(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_W / rect.width),
    y: (event.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

// Which twin is under the pointer, and where inside it (panel-local coords,
// the same space differences live in).
export function panelAt(x, y) {
  for (const [panel, origin] of [['left', LEFT_PANEL], ['right', RIGHT_PANEL]]) {
    const lx = x - origin.x, ly = y - origin.y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      return { panel, lx, ly, inside: true };
    }
  }
  return { panel: null, lx: 0, ly: 0, inside: false };
}

const KEY_VERBS = {
  h: 'hint', p: 'pause', escape: 'pause', r: 'restart', m: 'sound',
  enter: 'confirm', ' ': 'confirm',
};

export function keyboardVerb(event) {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '5') return `level-${Number(key) - 1}`;
  return KEY_VERBS[key] ?? null;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    handlers.onMove(pointerPosition(canvas, event));
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.onPress(pointerPosition(canvas, event));
  });
  canvas.addEventListener('pointerleave', () => handlers.onLeave());
  window.addEventListener('keydown', (event) => {
    const verb = keyboardVerb(event);
    if (verb) {
      if (verb === 'confirm' || verb === 'pause') event.preventDefault();
      handlers.onVerb(verb);
    }
  });
  window.addEventListener('resize', () => fitCanvasToWindow(canvas));
}
