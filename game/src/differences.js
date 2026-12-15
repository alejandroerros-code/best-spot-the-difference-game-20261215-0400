// Difference forge: picks well-spread elements and mutates the right-hand
// twin — vanish, recolour, resize, shift, flip, an extra guest, or (on the
// hard levels) a quiet change to an element's accent colour only.

import { makeRng, seedFromText, clamp } from './rng.js';

const FLIPPABLE = new Set(['bird', 'cat', 'flag', 'signpost', 'mug', 'teapot', 'duck']);
const EXTRA_DONORS = new Set(['flower', 'mushroom', 'bird', 'balloon', 'duck', 'cat', 'buoy']);

function mutationKindsFor(element, levelIndex) {
  const kinds = [];
  if (element.alt) kinds.push('recolor', 'recolor');
  if (levelIndex >= 2 && element.alt2) kinds.push('accent');
  if (levelIndex >= 3) kinds.push('accent');
  kinds.push('resize', 'shift');
  if (FLIPPABLE.has(element.kind)) kinds.push('flip');
  // Vanishing is the easiest spot, so it fades out as levels harden.
  if (levelIndex <= 1) kinds.push('vanish', 'vanish');
  else if (levelIndex === 2) kinds.push('vanish');
  else if (element.s <= 62) kinds.push('vanish');
  if (element.kind === 'shelfbooks') return ['accent', 'shift', 'resize', 'vanish'];
  if (element.kind === 'building' && levelIndex >= 2) return ['recolor', 'accent'];
  return kinds;
}

function cloneElements(elements) {
  return elements.map((e) => ({ ...e }));
}

export function buildTwinPanels(scene, differenceCount, levelIndex) {
  const rng = makeRng(seedFromText(scene.id) ^ (differenceCount * 2654435761));
  const left = cloneElements(scene.elements);
  const right = cloneElements(scene.elements);
  const byId = new Map(right.map((e) => [e.id, e]));

  // Greedy spread: differences should reward scanning the whole picture.
  const minGap = levelIndex <= 1 ? 108 : levelIndex === 2 ? 94 : 80;
  const candidates = rng.shuffle(scene.elements.filter((e) => e.mutable));
  const chosen = [];
  for (const cand of candidates) {
    if (chosen.length >= differenceCount - 1) break; // one slot kept for an "extra"
    if (chosen.every((c) => Math.hypot(c.x - cand.x, c.y - cand.y) >= minGap)) chosen.push(cand);
  }
  for (const cand of candidates) {
    if (chosen.length >= differenceCount - 1) break;
    if (!chosen.includes(cand)) chosen.push(cand);
  }

  const differences = [];
  const typeDeck = rng.shuffle(['recolor', 'vanish', 'resize', 'shift', 'flip', 'accent', 'recolor', 'shift']);
  chosen.forEach((source, i) => {
    const target = byId.get(source.id);
    const allowed = mutationKindsFor(source, levelIndex);
    let type = typeDeck[i % typeDeck.length];
    if (!allowed.includes(type)) type = rng.pick(allowed);
    const diff = {
      id: `diff-${i}`, elementId: source.id, label: source.label, type,
      x: source.x, y: source.y,
      r: clamp(source.s * 0.54, 32, 64),
      found: false, foundAt: 0,
    };
    applyMutation(target, type, rng, levelIndex, diff);
    if (type === 'vanish') right.splice(right.indexOf(target), 1);
    differences.push(diff);
  });

  addExtraGuest(scene, right, differences, rng);
  return { left, right, differences };
}

function applyMutation(target, type, rng, levelIndex, diff) {
  const subtle = levelIndex >= 3;
  switch (type) {
    case 'vanish':
      break; // removed by the caller
    case 'recolor':
      if (target.alt) target.color = target.alt;
      if (target.alt2) target.color2 = target.alt2;
      break;
    case 'accent':
      // Only the accent changes: apples, dots, trims, book spines.
      target.color2 = target.alt2 ?? target.alt ?? '#ffffff';
      if (target.kind === 'shelfbooks') { target.color = '#3f8f8a'; target.color2 = '#ff8fa3'; }
      if (target.kind === 'tree' || target.kind === 'bush') target.color2 = '#ffffff';
      break;
    case 'resize': {
      const factor = rng.chance(0.5)
        ? (subtle ? 1.24 : 1.38)
        : (subtle ? 0.78 : 0.66);
      target.s = Math.round(target.s * factor);
      diff.r = clamp(Math.max(target.s, diff.r * 1.6) * 0.54, 34, 68);
      break;
    }
    case 'shift': {
      const angle = rng.range(0, Math.PI * 2);
      const dist = subtle ? rng.range(22, 30) : rng.range(30, 44);
      target.x = clamp(target.x + Math.cos(angle) * dist, 34, 550);
      target.y = clamp(target.y + Math.sin(angle) * dist * 0.7, 34, 492);
      diff.x = (diff.x + target.x) / 2;
      diff.y = (diff.y + target.y) / 2;
      diff.r = clamp(diff.r + dist * 0.55, 40, 76);
      break;
    }
    case 'flip':
      target.flip = !target.flip;
      break;
  }
}

// One difference is always an uninvited guest: a small element that exists
// only in the right-hand picture, tucked somewhere it plausibly belongs.
function addExtraGuest(scene, right, differences, rng) {
  const donors = scene.elements.filter((e) => EXTRA_DONORS.has(e.kind));
  const donor = rng.pick(donors.length ? donors : scene.elements);
  let spot = null;
  for (let attempt = 0; attempt < 80 && !spot; attempt++) {
    const x = rng.range(48, 536);
    const y = clamp(donor.y + rng.range(-70, 70), 44, 488);
    const clearOfDiffs = differences.every((d) => Math.hypot(d.x - x, d.y - y) > 96);
    const clearOfThings = scene.elements.every((e) => Math.hypot(e.x - x, e.y - y) > 62);
    if (clearOfDiffs && clearOfThings) spot = { x, y };
  }
  if (!spot) spot = { x: 292, y: clamp(donor.y, 60, 470) };
  const guest = {
    ...donor,
    id: 'extra-guest',
    x: spot.x, y: spot.y,
    s: Math.round(donor.s * rng.range(0.85, 1.05)),
    color: donor.alt ?? donor.color,
    color2: donor.alt2 ?? donor.color2,
    seed: donor.seed + 424243,
  };
  right.push(guest);
  differences.push({
    id: 'diff-extra', elementId: guest.id, label: `extra ${donor.label}`,
    type: 'extra', x: spot.x, y: spot.y,
    r: clamp(guest.s * 0.56, 32, 58), found: false, foundAt: 0,
  });
}

export function describeDifference(diff) {
  switch (diff.type) {
    case 'vanish': return `The ${diff.label} vanished!`;
    case 'recolor': return `The ${diff.label} changed colour!`;
    case 'accent': return `The ${diff.label}'s accent changed!`;
    case 'resize': return `The ${diff.label} changed size!`;
    case 'shift': return `The ${diff.label} moved!`;
    case 'flip': return `The ${diff.label} turned around!`;
    case 'extra': return `An ${diff.label} appeared!`;
    default: return 'Found one!';
  }
}

export function findDifferenceAt(differences, x, y) {
  let best = null, bestDist = Infinity;
  for (const diff of differences) {
    if (diff.found) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= Math.max(diff.r, 38) && dist < bestDist) { best = diff; bestDist = dist; }
  }
  return best;
}
