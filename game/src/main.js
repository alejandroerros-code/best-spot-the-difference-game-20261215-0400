// Mirror Twins — a spot-the-difference game of five procedural scenes.
// This module owns the state machine: title, playing, paused, complete and
// time-up, plus scoring, combo timing, hints and the countdown clock.

import { LEVELS, buildLevel } from './scenes.js';
import { buildTwinPanels, findDifferenceAt, describeDifference } from './differences.js';
import { Effects } from './effects.js';
import {
  drawBackdrop, drawHud, drawBottomBar, drawTitle, drawOverlay,
  hudButtons, overlayButtons, levelCardRects, pointInRect,
  LEFT_PANEL, RIGHT_PANEL, formatTime,
} from './ui.js';
import { drawTwinPanels, drawMirrorCursor, drawTitlePreview } from './render.js';
import { attachInput, fitCanvasToWindow, panelAt } from './input.js';
import {
  playClick, playFound, playMiss, playHint, playTick, playWin, playLose,
  setAmbient, toggleSound, unlockAudio,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
fitCanvasToWindow(canvas);

const state = {
  screen: 'title',
  levelIndex: 0,
  level: null,
  left: [], right: [], differences: [],
  found: 0, total: 0,
  timeLeft: 0, score: 0, findPoints: 0, timeBonus: 0,
  combo: 0, bestCombo: 0, lastFindAt: -99,
  hintsLeft: 0, hintsUsed: 0, misses: 0,
  message: '', hoverId: null,
  mouse: { panel: null, lx: 0, ly: 0, inside: false },
  now: 0, overlayAge: 0, earnedStars: 0,
  unlocked: 0, starsByLevel: {}, totalScore: 0,
  lastTickSecond: -1, scoredThisLevel: false,
};
const effects = new Effects();

// The title preview is a real (miniature) pair of park twins.
const previewLevel = buildLevel(0);
const previewTwins = buildTwinPanels(previewLevel.scene, previewLevel.differences, 0);
previewTwins.differences[0].found = true;
previewTwins.differences[2].found = true;
const preview = { scene: previewLevel.scene, ...previewTwins };

function announce(text) { statusEl.textContent = text; }

function startLevel(index) {
  state.levelIndex = index;
  state.level = buildLevel(index);
  const twins = buildTwinPanels(state.level.scene, state.level.differences, index);
  state.left = twins.left;
  state.right = twins.right;
  state.differences = twins.differences;
  state.total = twins.differences.length;
  state.found = 0;
  state.timeLeft = state.level.seconds;
  state.score = 0; state.findPoints = 0; state.timeBonus = 0;
  state.combo = 0; state.bestCombo = 0; state.lastFindAt = -99;
  state.hintsLeft = state.level.hints; state.hintsUsed = 0; state.misses = 0;
  state.screen = 'playing';
  state.overlayAge = 0;
  state.lastTickSecond = -1;
  state.scoredThisLevel = false;
  state.message = `${state.level.scene.name}: find ${state.total} differences. Good hunting!`;
  announce(state.message);
}

function remaining() { return state.total - state.found; }

function registerFind(diff, panel) {
  diff.found = true;
  diff.foundAt = state.now;
  state.found++;
  state.combo = state.now - state.lastFindAt <= 7 ? state.combo + 1 : 1;
  state.lastFindAt = state.now;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const points = 100 + (state.combo - 1) * 40 + state.levelIndex * 15;
  state.findPoints += points;
  state.score += points;
  playFound(state.combo);
  for (const origin of [LEFT_PANEL, RIGHT_PANEL]) {
    effects.ring(origin.x + diff.x, origin.y + diff.y, diff.r);
    effects.burst(origin.x + diff.x, origin.y + diff.y, panel === 'both' ? 18 : 26);
  }
  const clicked = panel === 'right' ? RIGHT_PANEL : LEFT_PANEL;
  effects.floatText(clicked.x + diff.x, clicked.y + diff.y - diff.r - 8,
    `+${points}${state.combo >= 2 ? `  ×${state.combo}` : ''}`);
  state.message = remaining() === 0
    ? 'That was the last one!'
    : `${describeDifference(diff)}  ${remaining()} to go.`;
  announce(state.message);
  if (remaining() === 0) completeLevel();
}

function registerMiss(lx, ly, panel) {
  state.misses++;
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.score = Math.max(0, state.score - 25);
  playMiss();
  const origin = panel === 'right' ? RIGHT_PANEL : LEFT_PANEL;
  effects.miss(origin.x + lx, origin.y + ly);
  effects.floatText(origin.x + lx, origin.y + ly - 30, '−5s', '#ff8fa3');
  state.message = `Not there — 5 seconds gone. ${remaining()} still hiding.`;
  announce(state.message);
  if (state.timeLeft <= 0) gameOver();
}

function useHint() {
  if (state.screen !== 'playing') return;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left — trust your eyes!';
    playMiss();
    return;
  }
  const unfound = state.differences.filter((d) => !d.found);
  if (!unfound.length) return;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 50);
  playHint();
  for (const origin of [LEFT_PANEL, RIGHT_PANEL]) {
    effects.hint(origin.x + diff.x, origin.y + diff.y, diff.r + 14);
  }
  state.message = `A hint glimmers… (${state.hintsLeft} left)`;
  announce(state.message);
}

function completeLevel() {
  state.screen = 'complete';
  state.overlayAge = 0;
  state.timeBonus = Math.ceil(state.timeLeft) * 10;
  state.score += state.timeBonus;
  const timeShare = state.timeLeft / state.level.seconds;
  state.earnedStars = timeShare >= 0.28 && state.misses <= 2 ? 3
    : timeShare >= 0.1 || state.misses <= 4 ? 2 : 1;
  state.starsByLevel[state.levelIndex] =
    Math.max(state.starsByLevel[state.levelIndex] ?? 0, state.earnedStars);
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  if (!state.scoredThisLevel) {
    state.totalScore += state.score;
    state.scoredThisLevel = true;
  }
  playWin();
  for (let i = 0; i < 5; i++) {
    effects.burst(240 + i * 200, 240 + (i % 2) * 90, 34);
  }
  announce(`Level complete. Score ${state.score}.`);
}

function gameOver() {
  if (state.screen !== 'playing') return;
  state.screen = 'gameover';
  state.overlayAge = 0;
  state.timeLeft = 0;
  playLose();
  announce(`Time up. You found ${state.found} of ${state.total}.`);
}

function goToMenu() {
  state.screen = 'title';
  playClick();
}

function activeButtons() {
  if (state.screen === 'title') return levelCardRects();
  if (state.screen === 'playing') return hudButtons(state);
  return [...hudButtons(state), ...overlayButtons(state.screen)];
}

function pressButton(id) {
  unlockAudio();
  if (id.startsWith('level-')) {
    const index = Number(id.slice(6));
    if (index <= state.unlocked) { playClick(); setAmbient(true); startLevel(index); }
    else playMiss();
    return;
  }
  switch (id) {
    case 'hint': useHint(); break;
    case 'pause':
      if (state.screen === 'playing') { state.screen = 'paused'; state.overlayAge = 0; playClick(); }
      else if (state.screen === 'paused') { state.screen = 'playing'; playClick(); }
      break;
    case 'resume': state.screen = 'playing'; playClick(); break;
    case 'restart': case 'replay': playClick(); startLevel(state.levelIndex); break;
    case 'next': playClick(); startLevel(Math.min(LEVELS.length - 1, state.levelIndex + 1)); break;
    case 'menu': goToMenu(); break;
  }
}

function onPress({ x, y }) {
  unlockAudio();
  const btn = activeButtons().find((b) => pointInRect(x, y, b));
  if (btn) { pressButton(btn.id); return; }
  if (state.screen !== 'playing') return;
  const spot = panelAt(x, y);
  if (!spot.inside) return;
  setAmbient(true);
  const diff = findDifferenceAt(state.differences, spot.lx, spot.ly);
  if (diff) registerFind(diff, spot.panel);
  else registerMiss(spot.lx, spot.ly, spot.panel);
}

function onMove({ x, y }) {
  state.mouse = panelAt(x, y);
  const btn = activeButtons().find((b) => pointInRect(x, y, b));
  state.hoverId = btn ? btn.id : null;
  canvas.style.cursor = btn ? 'pointer' : state.mouse.inside && state.screen === 'playing' ? 'crosshair' : 'default';
}

function onVerb(verb) {
  unlockAudio();
  if (verb.startsWith('level-')) {
    if (state.screen === 'title') pressButton(verb);
    return;
  }
  switch (verb) {
    case 'hint': useHint(); break;
    case 'pause': pressButton('pause'); break;
    case 'restart': if (state.screen !== 'title') pressButton('restart'); break;
    case 'sound': {
      const on = toggleSound();
      if (on) setAmbient(true);
      state.message = on ? 'Sound on.' : 'Sound off.';
      break;
    }
    case 'confirm':
      if (state.screen === 'title') pressButton(`level-${state.unlocked}`);
      else if (state.screen === 'complete') pressButton('next');
      else if (state.screen === 'gameover') pressButton('replay');
      else if (state.screen === 'paused') pressButton('resume');
      break;
  }
}

attachInput(canvas, {
  onPress, onMove, onVerb,
  onLeave: () => { state.mouse.inside = false; state.hoverId = null; },
});

function update(dt) {
  state.now += dt;
  effects.update(dt);
  if (state.screen === 'playing') {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) gameOver();
  }
  if (['complete', 'gameover', 'paused'].includes(state.screen)) state.overlayAge += dt;
}

function draw(t) {
  drawBackdrop(ctx, t);
  if (state.screen === 'title') {
    drawTitle(ctx, state, t, (c, tt) => drawTitlePreview(c, preview, tt));
  } else {
    drawTwinPanels(ctx, state, t);
    drawMirrorCursor(ctx, state);
    drawHud(ctx, state, t);
    drawBottomBar(ctx, state);
    if (state.screen !== 'playing') drawOverlay(ctx, state, t);
  }
  effects.draw(ctx);
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  update(dt);
  draw(timestamp / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot staging (?shot=cover|kitchen|menu|library|complete): the real
// game, posed mid-hunt so its own screenshots show a hunt in progress.
function stageShot(name) {
  const pose = (levelIndex, foundIdx, fields) => {
    state.unlocked = LEVELS.length - 1;
    startLevel(levelIndex);
    for (const i of foundIdx) {
      const diff = state.differences[i];
      if (diff) { diff.found = true; diff.foundAt = -10; state.found++; }
    }
    Object.assign(state, fields);
  };
  switch (name) {
    case 'cover':
      pose(2, [0, 2, 4, 6], {
        timeLeft: 107, score: 640, findPoints: 640, combo: 3, bestCombo: 3,
        hintsLeft: 2, hintsUsed: 1,
        message: 'The sailboat changed colour!  5 to go.',
      });
      break;
    case 'kitchen':
      pose(1, [0, 3, 5], {
        timeLeft: 96, score: 455, findPoints: 505, combo: 2, bestCombo: 2,
        hintsLeft: 2, hintsUsed: 1,
        message: 'A hint glimmers… (2 left)',
      });
      for (const origin of [LEFT_PANEL, RIGHT_PANEL]) {
        const diff = state.differences.find((d) => !d.found);
        effects.hint(origin.x + diff.x, origin.y + diff.y, diff.r + 14);
      }
      break;
    case 'library':
      pose(4, [0, 2, 5, 7, 10], {
        timeLeft: 142, score: 890, findPoints: 890, combo: 4, bestCombo: 4,
        hintsLeft: 1, hintsUsed: 2, misses: 1,
        message: "The shelf of books' accent changed!  8 to go.",
      });
      break;
    case 'complete':
      pose(0, [], { timeLeft: 63 });
      for (const diff of state.differences) { diff.found = true; diff.foundAt = -10; }
      state.found = state.total;
      state.findPoints = 560; state.score = 560; state.bestCombo = 3;
      completeLevel();
      state.overlayAge = 1.8;
      break;
    case 'menu':
      state.screen = 'title';
      state.unlocked = 4;
      state.starsByLevel = { 0: 3, 1: 2, 2: 3, 3: 1 };
      state.totalScore = 2840;
      break;
  }
}
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(shotName);

// A small handle for automated play-testing in a headless browser.
window.__mirrorTwins = { state, startLevel, pressButton, formatTime };
