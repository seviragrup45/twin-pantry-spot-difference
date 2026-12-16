// Twin Pantry — input, timer and game flow. Rendering lives in render.js,
// level data and picking rules in levels.js.
import { LEVELS, PANEL, applyGuess, applyHint, freshState } from './levels.js';
import { BUTTONS, draw } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = 1280; canvas.height = 720;

let state = freshState(0, 0);
state.message = 'Click a difference in either picture!';
state.cursor = { side: 0, x: 298, y: 250 };
state.wrong = null; state.shakeUntil = 0; state.hintUntil = 0;
state.particles = []; state.floaters = [];
let totalMistakes = 0;

// Sparkle burst on both panels + a floating "+150" where the find happened.
function celebrate(d, side) {
  const colors = ['#ffd83d', '#ff5722', '#7ee787', '#00e5ff', '#ffffff'];
  for (const ox of [PANEL.leftX, PANEL.rightX]) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
      const sp = 55 + Math.random() * 95;
      state.particles.push({
        x: ox + d.x, y: PANEL.y + d.y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 45,
        size: 6 + Math.random() * 8, rot: Math.random() * 3,
        color: colors[i % colors.length], life: 0.85,
      });
    }
  }
  state.floaters.push({
    x: (side ? PANEL.rightX : PANEL.leftX) + d.x, y: PANEL.y + d.y - 52,
    label: '+150', life: 1.15,
  });
}
const shot = new URLSearchParams(location.search).get('shot');
let frozen = false;
let clock = 0; // seconds, advanced by rAF (frozen for screenshots)

// Screenshot states: the same game, pre-played to a readable moment.
function setupShot(name) {
  frozen = true; clock = 2.4;
  const find = (...ids) => ids.forEach((id) => state.found.add(id));
  if (name === 'play') {
    find('curtain', 'clock', 'jarlabel', 'can', 'mug');
    state.score = 750; state.timeLeft = 84;
    state.message = 'Nice! 5 found — keep looking…';
    state.cursor = { side: 1, x: 372, y: 388 };
    // Frozen mid-celebration around the mug find, so the cover shows the feedback.
    const cols = ['#ffd83d', '#ff5722', '#7ee787', '#00e5ff'];
    state.particles = [];
    for (const ox of [PANEL.leftX, PANEL.rightX]) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        state.particles.push({
          x: ox + 218 + Math.cos(a) * (34 + (i % 3) * 13),
          y: PANEL.y + 392 + Math.sin(a) * (30 + (i % 3) * 11),
          vx: 0, vy: 0, size: 7 + (i % 3) * 3, rot: a, color: cols[i % 4], life: 0.9,
        });
      }
    }
    state.floaters = [{ x: PANEL.rightX + 218, y: PANEL.y + 350, label: '+150', life: 1 }];
  } else if (name === 'level2') {
    state = { ...freshState(1, 1650), message: 'Tea Corner: the twin changed again!', cursor: { side: 0, x: 150, y: 252 }, wrong: null, shakeUntil: 0, hintUntil: 0 };
    find('sun', 'box', 'bottle', 'plant');
    state.score = 2250; state.timeLeft = 96;
  } else if (name === 'hint') {
    find('curtain', 'spoon', 'apples');
    state.score = 375; state.timeLeft = 101; state.hints = 2;
    state.hintId = 'clock'; state.hintUntil = clock + 99;
    state.message = 'Hint: look inside the pulsing ring!';
    state.cursor = { side: 0, x: 512, y: 72 };
  } else if (name === 'win') {
    state = { ...freshState(2, 0), message: '', cursor: null, wrong: null, shakeUntil: 0, hintUntil: 0 };
    LEVELS[2].diffs.forEach((d) => state.found.add(d.id));
    state.phase = 'finished'; state.score = 5480; state.mistakes = 4; state.hints = 2; state.timeLeft = 63;
  }
}
if (shot) setupShot(shot);

let audio = null;
function click(freq, dur = 0.06) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.08, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}

function announce() {
  const left = LEVELS[state.level].diffs.length - state.found.size;
  status.textContent = `${LEVELS[state.level].name}. ${left} differences left. Score ${state.score}.`;
}

function guess(side, x, y) {
  const before = state.mistakes;
  const result = applyGuess(state, x, y);
  if (result === 'found') {
    click(880); state.hintId = null;
    const d = LEVELS[state.level].diffs.find((v) => v.id === state.lastFound);
    celebrate(d, side);
    state.message = `Found it: ${d.label}! +150`;
    if (state.phase === 'won') state.message = 'Level clear! Press N for the next room.';
    if (state.phase === 'finished') state.message = 'You solved all three rooms!';
  } else if (result === 'wrong') {
    click(170, 0.09); totalMistakes += state.mistakes - before;
    state.wrong = { side, x, y, until: clock + 0.7 };
    state.shakeUntil = clock + 0.35;
    state.message = 'Not there! −40 points, −5 seconds.';
    if (state.timeLeft <= 0) state.phase = 'timeout';
  }
  announce();
}

function useHint() {
  const d = applyHint(state);
  if (d) {
    click(660); state.hintUntil = clock + 3.5;
    state.message = `Hint (−75): look inside the pulsing ring!`;
  } else state.message = state.hints <= 0 ? 'No hints left in this room.' : 'Nothing left to hint.';
  announce();
}

function restart() {
  const keepScore = state.phase === 'finished' ? 0 : state.score - state.found.size * 150;
  const level = state.phase === 'finished' ? 0 : state.level;
  state = { ...freshState(level, Math.max(0, keepScore)), message: 'Fresh eyes! Click a difference.', cursor: { side: 0, x: 298, y: 250 }, wrong: null, shakeUntil: 0, hintUntil: 0 };
  announce();
}

function next() {
  if (state.phase !== 'won') return;
  state = { ...freshState(state.level + 1, state.score), message: 'New room, new twin. Find 11 differences!', cursor: { side: 0, x: 298, y: 250 }, wrong: null, shakeUntil: 0, hintUntil: 0 };
  announce();
}

function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
}

canvas.addEventListener('pointerdown', (e) => {
  if (frozen) return;
  const p = toLogical(e);
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === 'hint') useHint(); else if (b.id === 'restart') restart(); else next();
      return;
    }
  }
  if (state.phase !== 'playing') { if (state.phase === 'won') next(); return; }
  for (const [side, ox] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    const x = p.x - ox, y = p.y - PANEL.y;
    if (x >= 0 && x <= PANEL.w && y >= 0 && y <= PANEL.h) {
      state.cursor = { side, x, y };
      guess(side, x, y);
      return;
    }
  }
});
canvas.addEventListener('pointermove', (e) => {
  const p = toLogical(e);
  const over = (p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h);
  canvas.style.cursor = over ? 'crosshair' : 'pointer';
});

window.addEventListener('keydown', (e) => {
  if (frozen) return;
  const k = e.key.toLowerCase();
  if (k === 'h') { useHint(); return; }
  if (k === 'r') { restart(); return; }
  if (k === 'n') { next(); return; }
  if (!state.cursor) state.cursor = { side: 0, x: 298, y: 250 };
  const step = e.shiftKey ? 6 : 20;
  const cur = state.cursor;
  if (e.key === 'ArrowLeft') { cur.x -= step; if (cur.x < 0) { if (cur.side === 1) { cur.side = 0; cur.x = PANEL.w - 10; } else cur.x = 0; } }
  else if (e.key === 'ArrowRight') { cur.x += step; if (cur.x > PANEL.w) { if (cur.side === 0) { cur.side = 1; cur.x = 10; } else cur.x = PANEL.w; } }
  else if (e.key === 'ArrowUp') cur.y = Math.max(0, cur.y - step);
  else if (e.key === 'ArrowDown') cur.y = Math.min(PANEL.h, cur.y + step);
  else if (e.key === 'Enter' || e.key === ' ') { guess(cur.side, cur.x, cur.y); }
  else return;
  e.preventDefault();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!frozen) {
    clock += dt;
    for (const p of state.particles || []) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; p.rot += dt * 4; p.life -= dt;
    }
    state.particles = (state.particles || []).filter((p) => p.life > 0);
    for (const f of state.floaters || []) { f.y -= 42 * dt; f.life -= dt; }
    state.floaters = (state.floaters || []).filter((f) => f.life > 0);
    if (state.phase === 'playing') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; state.phase = 'timeout'; state.message = 'Time up! Press R to try again.'; announce(); }
    }
  }
  draw(ctx, state, clock);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
