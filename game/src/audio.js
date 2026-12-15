// Procedural WebAudio sound: no audio files, every blip is synthesized.
// A soft pentatonic chime climbs with the combo, a miss thuds, a hint sparkles.

let ctx = null;
let master = null;
let ambientNodes = null;
export let soundOn = true;

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.18, vol = 0.25, delay = 0, slideTo = null } = {}) {
  if (!soundOn || !ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function playClick() { tone(660, { type: 'triangle', dur: 0.07, vol: 0.12 }); }

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
export function playFound(combo = 1) {
  const base = PENTA[Math.min(combo - 1, PENTA.length - 1)];
  tone(base, { type: 'sine', dur: 0.32, vol: 0.3 });
  tone(base * 1.5, { type: 'sine', dur: 0.38, vol: 0.2, delay: 0.06 });
  tone(base * 2, { type: 'triangle', dur: 0.3, vol: 0.12, delay: 0.12 });
}

export function playMiss() {
  tone(196, { type: 'sawtooth', dur: 0.22, vol: 0.1, slideTo: 130 });
  tone(98, { type: 'triangle', dur: 0.26, vol: 0.16 });
}

export function playHint() {
  [1567.98, 2093, 2637].forEach((f, i) =>
    tone(f, { type: 'sine', dur: 0.35, vol: 0.1, delay: i * 0.09 }));
}

export function playTick() { tone(1174.66, { type: 'square', dur: 0.05, vol: 0.05 }); }

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, { type: 'triangle', dur: 0.5, vol: 0.24, delay: i * 0.11 }));
  tone(261.63, { type: 'sine', dur: 0.9, vol: 0.18, delay: 0.1 });
}

export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) =>
    tone(f, { type: 'triangle', dur: 0.45, vol: 0.2, delay: i * 0.18 }));
}

// A barely-there warm pad under the hunt; toggled with M, off by default
// until the first click unlocks audio.
export function setAmbient(on) {
  if (!on) {
    if (ambientNodes) { ambientNodes.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6); }
    ambientNodes = null;
    return;
  }
  if (!ensureContext() || ambientNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 1.6);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 720;
  gain.connect(filter).connect(master);
  const oscs = [130.81, 196, 261.63, 329.63].map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i % 2 ? 'triangle' : 'sine';
    o.frequency.value = f;
    o.detune.value = (i - 1.5) * 4;
    o.connect(gain); o.start();
    return o;
  });
  ambientNodes = { gain, oscs };
}

export function toggleSound() {
  soundOn = !soundOn;
  if (!soundOn) setAmbient(false);
  return soundOn;
}
export function unlockAudio() { ensureContext(); }
