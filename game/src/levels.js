// Twin Pantry — level data and pure picking logic (no DOM, unit-testable in Node).
// Each difference is a data record: where it sits inside a panel, how big the
// click target is, and what changed. render.js reads the same records to draw
// the altered twin, so the picture and the hit-test can never drift apart.

export const PANEL = { w: 596, h: 500, leftX: 24, rightX: 660, y: 106 };

const D = (id, x, y, r, label) => ({ id, x, y, r, label });

// The eleven changes shared by the three rooms. Positions are panel-local.
const DIFFS = [
  D('curtain', 62, 96, 46, 'Curtain colour'),
  D('sun', 128, 74, 40, 'Sun in the window'),
  D('clock', 512, 72, 44, 'Clock time'),
  D('jarlabel', 268, 158, 44, 'Jar label'),
  D('box', 512, 170, 48, 'Storage box colour'),
  D('spoon', 150, 252, 42, 'Hanging spoon'),
  D('can', 252, 298, 42, 'Red can'),
  D('bottle', 356, 252, 44, 'Bottle cork'),
  D('plant', 512, 282, 48, 'Plant pot'),
  D('mug', 218, 392, 44, 'Mug colour'),
  D('apples', 372, 388, 52, 'Apples in the bowl'),
];

export const LEVELS = [
  {
    name: 'Level 1 · Pantry Shelf', sign: 'PANTRY', time: 120,
    wall: '#f3e2c2', wallLow: '#e7cfa4', tile: '#e9d3ac', wood: '#9a5b33', woodDark: '#74401f',
    accent: '#1f7a72', accent2: '#e4572e', curtain: '#1f7a72', curtainAlt: '#e4572e',
    labels: ['RICE', 'TEA', 'FLOUR', 'SUGAR'], jarAlt: 'OATS',
    box: '#2e7fb8', boxAlt: '#7b4fa6', mug: '#2e7fb8', mugAlt: '#f2b01e',
    pot: '#c65b39', potAlt: '#1f7a72', diffs: DIFFS,
  },
  {
    name: 'Level 2 · Tea Corner', sign: 'TEA CORNER', time: 115,
    wall: '#dcefe0', wallLow: '#bcdcc4', tile: '#cfe8d4', wood: '#7c4a2d', woodDark: '#5b341d',
    accent: '#b84a6e', accent2: '#e08a2e', curtain: '#b84a6e', curtainAlt: '#2e7fb8',
    labels: ['MINT', 'JASMINE', 'HONEY', 'GINGER'], jarAlt: 'COCOA',
    box: '#e08a2e', boxAlt: '#1f7a72', mug: '#b84a6e', mugAlt: '#2e9e6b',
    pot: '#2e7fb8', potAlt: '#e4572e', diffs: DIFFS,
  },
  {
    name: 'Level 3 · Market Crate', sign: 'MARKET', time: 110,
    wall: '#f7dfba', wallLow: '#eec98f', tile: '#f0d29e', wood: '#8a5a2b', woodDark: '#65401a',
    accent: '#2e7d32', accent2: '#d84315', curtain: '#2e7d32', curtainAlt: '#f2b01e',
    labels: ['BEANS', 'PASTA', 'SPICE', 'DATES'], jarAlt: 'NUTS',
    box: '#d84315', boxAlt: '#2e7fb8', mug: '#2e7d32', mugAlt: '#d81b60',
    pot: '#7b4fa6', potAlt: '#f2b01e', diffs: DIFFS,
  },
];

/** Nearest unfound difference within its radius of a panel-local point, or null. */
export function pickDifference(level, found, x, y) {
  let best = null, bestDist = Infinity;
  for (const d of level.diffs) {
    if (found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

/** Apply one guess to a mutable state object; returns 'found' | 'wrong' | 'done'. */
export function applyGuess(state, x, y) {
  if (state.phase !== 'playing') return 'done';
  const hit = pickDifference(LEVELS[state.level], state.found, x, y);
  if (hit) {
    state.found.add(hit.id);
    state.score += 150;
    state.lastFound = hit.id;
    if (state.found.size >= LEVELS[state.level].diffs.length) {
      state.score += Math.max(0, Math.round(state.timeLeft)) * 5;
      state.phase = state.level >= LEVELS.length - 1 ? 'finished' : 'won';
    }
    return 'found';
  }
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 40);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  return 'wrong';
}

/** Spend a hint: returns the first unfound difference, or null if none left. */
export function applyHint(state) {
  if (state.phase !== 'playing' || state.hints <= 0) return null;
  const next = LEVELS[state.level].diffs.find((d) => !state.found.has(d.id));
  if (!next) return null;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 75);
  state.hintId = next.id;
  return next;
}

export function freshState(level = 0, score = 0) {
  return {
    level, score, phase: 'playing', found: new Set(),
    timeLeft: LEVELS[level].time, hints: 3, mistakes: 0,
    hintId: null, lastFound: null,
  };
}
