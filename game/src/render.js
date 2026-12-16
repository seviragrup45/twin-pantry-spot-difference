// Twin Pantry — all drawing. One scene function draws both panels; `twin`
// (0 = left/original, 1 = right/altered) flips exactly the eleven data-defined
// differences from levels.js, so the two pictures stay near-identical.
import { LEVELS, PANEL } from './levels.js';

export const W = 1280, H = 720;
export const BUTTONS = [
  { id: 'hint', x: 852, y: 640, w: 132, h: 46, label: 'HINT  (H)' },
  { id: 'restart', x: 996, y: 640, w: 132, h: 46, label: 'RESTART  (R)' },
  { id: 'next', x: 1140, y: 640, w: 116, h: 46, label: 'NEXT  (N)' },
];

const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); };
function text(c, s, x, y, size, color, align = 'center', weight = 800) {
  c.fillStyle = color; c.font = `${weight} ${size}px system-ui, Arial, sans-serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function shadow(c, x, y, w) {
  c.fillStyle = 'rgba(80,45,15,.20)';
  c.beginPath(); c.ellipse(x, y, w, 7, 0, 0, Math.PI * 2); c.fill();
}

/* ---------- scene pieces (panel-local coords) ---------- */
function jar(c, L, x, y, label, fill) {
  shadow(c, x, y + 3, 30);
  c.fillStyle = 'rgba(255,252,240,.88)'; rr(c, x - 27, y - 62, 54, 62, 9); c.fill();
  c.fillStyle = fill; rr(c, x - 23, y - 34, 46, 30, 6); c.fill();
  c.strokeStyle = 'rgba(90,60,30,.45)'; c.lineWidth = 2; rr(c, x - 27, y - 62, 54, 62, 9); c.stroke();
  c.fillStyle = L.woodDark; rr(c, x - 29, y - 72, 58, 13, 5); c.fill();
  c.fillStyle = '#fff8e6'; rr(c, x - 24, y - 54, 48, 20, 4); c.fill();
  text(c, label, x, y - 43, label.length > 5 ? 11 : 13, '#5b341d');
  c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, x - 20, y - 58, 8, 50, 4); c.fill();
}
function can(c, x, y, body, stripe) {
  shadow(c, x, y + 3, 24);
  c.fillStyle = body; rr(c, x - 21, y - 52, 42, 52, 6); c.fill();
  c.fillStyle = stripe; c.fillRect(x - 21, y - 36, 42, 17);
  c.fillStyle = '#d9dde2'; c.beginPath(); c.ellipse(x, y - 52, 21, 6, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x - 15, y - 48, 7, 44);
}
function bottle(c, x, y, glass, withCork) {
  shadow(c, x, y + 3, 22);
  c.fillStyle = glass;
  c.beginPath();
  c.moveTo(x - 19, y); c.lineTo(x - 19, y - 44); c.quadraticCurveTo(x - 19, y - 58, x - 7, y - 64);
  c.lineTo(x - 7, y - 84); c.lineTo(x + 7, y - 84); c.lineTo(x + 7, y - 64);
  c.quadraticCurveTo(x + 19, y - 58, x + 19, y - 44); c.lineTo(x + 19, y); c.closePath(); c.fill();
  c.fillStyle = '#fff8e6'; rr(c, x - 14, y - 40, 28, 22, 3); c.fill();
  text(c, 'OIL', x, y - 29, 10, '#5b341d');
  if (withCork) {
    c.fillStyle = '#a0522d'; rr(c, x - 10, y - 102, 20, 20, 4); c.fill();
    c.fillStyle = '#e8b06a'; c.fillRect(x - 10, y - 94, 20, 5);
  }
  c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x - 13, y - 58, 6, 52);
}
function mug(c, x, y, color) {
  shadow(c, x, y + 3, 26);
  c.strokeStyle = color; c.lineWidth = 7;
  c.beginPath(); c.arc(x + 27, y - 24, 13, -1.1, 1.1); c.stroke();
  c.fillStyle = color; rr(c, x - 24, y - 48, 48, 48, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x, y - 48, 24, 6, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#6b3f22'; c.beginPath(); c.ellipse(x, y - 48, 19, 4, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)'; circ(c, x, y - 23, 9); c.fill();
  text(c, '★', x, y - 22, 13, color);
}
function plant(c, x, y, potColor, striped) {
  shadow(c, x, y + 3, 30);
  c.strokeStyle = '#2e7d32'; c.lineWidth = 5; c.lineCap = 'round';
  const leaves = [[-34, -78], [-16, -96], [4, -104], [24, -92], [38, -70], [-42, -52], [44, -46]];
  for (const [dx, dy] of leaves) {
    c.beginPath(); c.moveTo(x, y - 34); c.quadraticCurveTo(x + dx * .5, y - 62, x + dx, y + dy + 30); c.stroke();
    c.fillStyle = '#43a047';
    c.save(); c.translate(x + dx, y + dy + 28); c.rotate(dx / 40);
    c.beginPath(); c.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }
  c.fillStyle = potColor;
  c.beginPath(); c.moveTo(x - 30, y - 40); c.lineTo(x + 30, y - 40); c.lineTo(x + 22, y); c.lineTo(x - 22, y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 32, y - 48, 64, 10);
  if (striped) { c.fillStyle = '#fff3d6'; c.fillRect(x - 27, y - 26, 54, 7); c.fillRect(x - 24, y - 13, 48, 6); }
}
function teapot(c, x, y, L, knob) {
  shadow(c, x, y + 3, 44);
  c.fillStyle = L.accent;
  c.beginPath(); c.ellipse(x, y - 30, 46, 34, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(x + 38, y - 42); c.quadraticCurveTo(x + 72, y - 52, x + 66, y - 24);
  c.quadraticCurveTo(x + 54, y - 30, x + 42, y - 22); c.closePath(); c.fill();
  c.strokeStyle = L.accent; c.lineWidth = 8;
  c.beginPath(); c.arc(x - 46, y - 34, 17, 1.9, 4.4); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(x - 16, y - 44, 18, 10, -.5, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff3d6'; circ(c, x, y - 66, 9); c.fill();
  if (knob) { c.fillStyle = '#e4572e'; circ(c, x, y - 78, 8); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
  for (const dx of [-8, 8]) {
    c.beginPath(); c.moveTo(x + dx, y - 88);
    c.bezierCurveTo(x + dx - 7, y - 100, x + dx + 7, y - 108, x + dx, y - 120); c.stroke();
  }
}
function fruitBowl(c, x, y, count) {
  shadow(c, x, y + 4, 58);
  const spots = [[-36, -34, '#d84315'], [-12, -46, '#e4572e'], [14, -46, '#f2b01e'], [38, -32, '#c62828']];
  spots.slice(0, count).forEach(([dx, dy, col]) => {
    c.fillStyle = col; circ(c, x + dx, y + dy, 19); c.fill();
    c.strokeStyle = '#5b341d'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + dx, y + dy - 17); c.quadraticCurveTo(x + dx + 3, y + dy - 26, x + dx + 8, y + dy - 28); c.stroke();
    c.fillStyle = '#43a047'; c.beginPath(); c.ellipse(x + dx + 12, y + dy - 26, 9, 4.5, -.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; circ(c, x + dx - 6, y + dy - 7, 5); c.fill();
  });
  c.fillStyle = '#2e7fb8';
  c.beginPath(); c.moveTo(x - 62, y - 24); c.quadraticCurveTo(x, y + 22, x + 62, y - 24); c.closePath(); c.fill();
  c.fillStyle = '#fff3d6'; c.fillRect(x - 62, y - 28, 124, 7);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - 24, y - 8, 20, 6, -.3, 0, Math.PI * 2); c.fill();
}

function drawScene(c, L, twin, ox, oy) {
  c.save(); c.translate(ox, oy);
  c.beginPath(); rr(c, 0, 0, PANEL.w, PANEL.h, 18); c.clip();
  // wall + tiles
  const g = c.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, L.wall); g.addColorStop(1, L.wallLow);
  c.fillStyle = g; c.fillRect(0, 0, PANEL.w, PANEL.h);
  c.strokeStyle = L.tile; c.lineWidth = 2;
  for (let x = 0; x <= PANEL.w; x += 42) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 430); c.stroke(); }
  for (let y = 0; y <= 430; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(PANEL.w, y); c.stroke(); }
  // bunting
  const bunt = ['#e4572e', '#f2b01e', '#1f7a72', '#2e7fb8', '#b84a6e'];
  c.strokeStyle = 'rgba(90,60,30,.6)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(196, 14); c.quadraticCurveTo(320, 44, 452, 12); c.stroke();
  for (let i = 0; i < 7; i++) {
    const x = 214 + i * 36, y = 22 + Math.sin(i / 6 * Math.PI) * 13;
    c.fillStyle = bunt[i % bunt.length];
    c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.lineTo(x, y + 24); c.closePath(); c.fill();
  }
  // window (curtain + sun differences)
  c.fillStyle = '#8ec9e8'; rr(c, 34, 28, 150, 150, 10); c.fill();
  const sky = c.createLinearGradient(0, 28, 0, 178);
  sky.addColorStop(0, '#a8dcf5'); sky.addColorStop(1, '#e3f4e2');
  c.fillStyle = sky; rr(c, 40, 34, 138, 138, 8); c.fill();
  if (!twin) {
    c.fillStyle = '#ffd83d'; circ(c, 128, 74, 24); c.fill();
    c.strokeStyle = '#f2b01e'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.beginPath(); c.moveTo(128 + Math.cos(a) * 30, 74 + Math.sin(a) * 30);
      c.lineTo(128 + Math.cos(a) * 39, 74 + Math.sin(a) * 39); c.stroke();
    }
  } else {
    c.fillStyle = '#ffffff';
    for (const [cx, cy, r] of [[112, 78, 20], [134, 70, 24], [152, 80, 17]]) { circ(c, cx, cy, r); c.fill(); }
  }
  c.fillStyle = '#7fbf6a';
  c.beginPath(); c.ellipse(70, 176, 70, 26, 0, Math.PI, 0); c.fill();
  c.beginPath(); c.ellipse(156, 178, 62, 20, 0, Math.PI, 0); c.fill();
  c.strokeStyle = L.woodDark; c.lineWidth = 7; rr(c, 34, 28, 150, 150, 10); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(109, 30); c.lineTo(109, 176); c.moveTo(36, 103); c.lineTo(182, 103); c.stroke();
  const curtainCol = twin ? L.curtainAlt : L.curtain;
  c.fillStyle = curtainCol;
  c.beginPath(); c.moveTo(30, 22); c.lineTo(78, 22); c.quadraticCurveTo(62, 100, 76, 184); c.lineTo(38, 184);
  c.quadraticCurveTo(48, 100, 30, 22); c.fill();
  c.fillStyle = L.curtain;
  c.beginPath(); c.moveTo(188, 22); c.lineTo(142, 22); c.quadraticCurveTo(158, 100, 144, 184); c.lineTo(180, 184);
  c.quadraticCurveTo(172, 100, 188, 22); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  for (const x of [46, 58]) c.fillRect(x, 30, 5, 146);
  c.fillStyle = L.woodDark; rr(c, 24, 14, 170, 10, 5); c.fill();
  // sign
  c.fillStyle = L.wood; rr(c, 228, 52, 196, 40, 9); c.fill();
  c.strokeStyle = L.woodDark; c.lineWidth = 3; rr(c, 228, 52, 196, 40, 9); c.stroke();
  text(c, L.sign, 326, 73, 24, '#fff3d6');
  // clock (time difference)
  shadow(c, 512, 116, 36);
  c.fillStyle = '#fffdf4'; circ(c, 512, 72, 40); c.fill();
  c.strokeStyle = L.woodDark; c.lineWidth = 7; circ(c, 512, 72, 40); c.stroke();
  c.fillStyle = '#5b341d';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    circ(c, 512 + Math.sin(a) * 31, 72 - Math.cos(a) * 31, i % 3 ? 2.2 : 3.6); c.fill();
  }
  const hourA = (twin ? 7 : 3) * Math.PI / 6, minA = (twin ? 10 : 0) * Math.PI / 30;
  c.strokeStyle = '#33241a'; c.lineCap = 'round';
  c.lineWidth = 6; c.beginPath(); c.moveTo(512, 72);
  c.lineTo(512 + Math.sin(hourA) * 20, 72 - Math.cos(hourA) * 20); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(512, 72);
  c.lineTo(512 + Math.sin(minA) * 29, 72 - Math.cos(minA) * 29); c.stroke();
  c.fillStyle = '#e4572e'; circ(c, 512, 72, 5); c.fill();
  // shelves
  for (const sy of [206, 324]) {
    c.fillStyle = L.wood; rr(c, 28, sy, 540, 15, 5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(32, sy + 2, 532, 4);
    c.strokeStyle = 'rgba(60,35,15,.35)'; c.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(40 + i * 108, sy + 10); c.lineTo(120 + i * 108, sy + 10); c.stroke(); }
    c.fillStyle = L.woodDark;
    for (const bx of [58, 282, 506]) { c.beginPath(); c.moveTo(bx, sy + 15); c.lineTo(bx + 16, sy + 15); c.lineTo(bx, sy + 36); c.closePath(); c.fill(); }
  }
  // top shelf jars + box (label + box colour differences)
  const fills = ['#f5e9c9', '#a8c686', '#f7f3e8'];
  jar(c, L, 268, 206, twin ? L.jarAlt : L.labels[0], fills[0]);
  jar(c, L, 340, 206, L.labels[1], fills[1]);
  jar(c, L, 412, 206, L.labels[2], fills[2]);
  // storage box
  shadow(c, 510, 209, 46);
  c.fillStyle = twin ? L.boxAlt : L.box; rr(c, 466, 142, 92, 64, 8); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(466, 142, 92, 14);
  c.fillStyle = '#fff8e6'; rr(c, 488, 162, 48, 26, 4); c.fill();
  text(c, 'TEA', 512, 176, 14, '#5b341d');
  c.fillStyle = 'rgba(0,0,0,.2)'; rr(c, 492, 134, 40, 12, 5); c.fill();
  // small bowls on top shelf left
  for (const [bx, col] of [[66, '#e4572e'], [122, '#2e7fb8'], [178, '#f2b01e']]) {
    shadow(c, bx, 209, 26);
    c.fillStyle = col; c.beginPath(); c.moveTo(bx - 27, 178); c.quadraticCurveTo(bx, 216, bx + 27, 178); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(bx, 178, 27, 6, 0, 0, Math.PI * 2); c.fill();
  }
  // hanging utensils (spoon difference)
  c.strokeStyle = '#8a8f96'; c.lineWidth = 4; c.lineCap = 'round';
  const utensil = (x, kind) => {
    c.beginPath(); c.moveTo(x, 224); c.lineTo(x, 258); c.stroke();
    c.fillStyle = '#c7ccd2';
    if (kind === 'spoon') { c.beginPath(); c.ellipse(x, 274, 14, 20, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#eef1f4'; c.beginPath(); c.ellipse(x - 3, 270, 6, 11, 0, 0, Math.PI * 2); c.fill(); }
    else if (kind === 'fork') { for (const dx of [-7, 0, 7]) c.fillRect(x + dx - 2, 256, 4, 26); c.fillRect(x - 9, 280, 18, 5); }
    else { rr(c, x - 13, 256, 26, 30, 5); c.fill(); }
  };
  utensil(92, 'fork');
  if (!twin) utensil(150, 'spoon');
  utensil(208, 'spatula');
  c.fillStyle = '#5b341d'; for (const x of [92, 150, 208]) { circ(c, x, 222, 4); c.fill(); }
  // mid shelf: cans, bottle, plant (can / cork / pot differences)
  can(c, 70, 324, '#2e9e6b', '#fff3d6');
  can(c, 126, 324, '#f2b01e', '#b84a6e');
  can(c, 182, 324, '#2e7fb8', '#fff3d6');
  if (!twin) can(c, 252, 324, '#d84315', '#ffd83d');
  bottle(c, 356, 324, 'rgba(84,140,60,.92)', !twin);
  bottle(c, 412, 324, 'rgba(180,90,40,.92)', true);
  plant(c, 512, 324, twin ? L.potAlt : L.pot, !twin);
  // counter + cabinets
  c.fillStyle = L.woodDark; c.fillRect(0, 430, PANEL.w, 70);
  c.fillStyle = L.wood; rr(c, 8, 418, 580, 20, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(12, 421, 572, 4);
  for (let i = 0; i < 4; i++) {
    const x = 22 + i * 146;
    c.strokeStyle = 'rgba(255,240,210,.5)'; c.lineWidth = 3; rr(c, x, 448, 128, 42, 7); c.stroke();
    c.fillStyle = '#ffd83d'; circ(c, x + 64, 469, 5); c.fill();
  }
  // counter items: teapot, mugs, fruit (mug colour + apple count differences)
  teapot(c, 96, 418, L, true);
  mug(c, 218, 418, twin ? L.mugAlt : L.mug);
  mug(c, 288, 418, '#e4572e');
  fruitBowl(c, 372, 418, twin ? 3 : 4);
  // bread / crate box right
  shadow(c, 512, 421, 52);
  c.fillStyle = '#c98d4e'; rr(c, 462, 364, 100, 54, 8); c.fill();
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 4;
  for (const y of [378, 394, 410]) { c.beginPath(); c.moveTo(464, y); c.lineTo(560, y); c.stroke(); }
  c.fillStyle = '#e8b06a';
  c.beginPath(); c.ellipse(512, 362, 42, 20, 0, Math.PI, 0); c.fill();
  c.strokeStyle = '#b57a35'; c.lineWidth = 3;
  for (const dx of [-22, 0, 22]) { c.beginPath(); c.moveTo(512 + dx - 8, 352); c.lineTo(512 + dx + 6, 344); c.stroke(); }
  c.restore();
  // frame
  c.strokeStyle = '#4a2c14'; c.lineWidth = 6; rr(c, ox, oy, PANEL.w, PANEL.h, 18); c.stroke();
  c.strokeStyle = 'rgba(255,243,214,.65)'; c.lineWidth = 2; rr(c, ox + 5, oy + 5, PANEL.w - 10, PANEL.h - 10, 14); c.stroke();
}

function marker(c, x, y, r, t) {
  const pulse = 1 + Math.sin(t * 5) * 0.05;
  c.save(); c.translate(x, y); c.scale(pulse, pulse);
  c.strokeStyle = '#ffffff'; c.lineWidth = 11; circ(c, 0, 0, r); c.stroke();
  c.strokeStyle = '#ff5722'; c.lineWidth = 7; circ(c, 0, 0, r); c.stroke();
  c.fillStyle = '#ff5722'; circ(c, r * .72, -r * .72, 15); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 3.5; circ(c, r * .72, -r * .72, 15); c.stroke();
  text(c, '✓', r * .72, -r * .70, 19, '#ffffff');
  c.restore();
}

export function draw(c, s, t) {
  const L = LEVELS[s.level];
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2b1a10'); bg.addColorStop(1, '#4a2c14');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  // header
  text(c, 'TWIN PANTRY', 26, 34, 40, '#fff3d6', 'left');
  text(c, 'Spot the Difference', 28, 70, 21, '#f2c879', 'left', 700);
  text(c, L.name, 330, 34, 25, '#ffffff', 'left');
  text(c, s.message || 'Click a difference in either picture!', 330, 70, 19, '#ffe1a8', 'left', 700);
  // big counter
  const left = L.diffs.length - s.found.size;
  c.fillStyle = '#ff5722'; rr(c, 742, 12, 196, 76, 16); c.fill();
  c.strokeStyle = '#fff3d6'; c.lineWidth = 3; rr(c, 742, 12, 196, 76, 16); c.stroke();
  text(c, `${left} LEFT`, 840, 44, 42, '#ffffff');
  text(c, `found ${s.found.size} of ${L.diffs.length}`, 840, 74, 16, '#ffe1a8', 'center', 700);
  // timer + score + hints
  const secs = Math.max(0, Math.ceil(s.timeLeft));
  const mm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(c, '⏱ ' + mm, 1030, 34, 34, secs <= 20 && s.phase === 'playing' ? '#ff8a65' : '#ffffff');
  text(c, `Score ${s.score}`, 1030, 70, 21, '#f2c879', 'center', 700);
  text(c, '💡'.repeat(Math.max(0, s.hints)) || 'no hints', 1196, 34, 24, '#ffffff');
  text(c, 'hints', 1196, 70, 16, '#ffe1a8', 'center', 700);
  // progress bar
  c.fillStyle = 'rgba(255,255,255,.22)'; rr(c, 24, 92, 1232, 9, 5); c.fill();
  c.fillStyle = '#7ee787'; rr(c, 24, 92, 1232 * (s.found.size / L.diffs.length), 9, 5); c.fill();

  const shake = s.shakeUntil > t ? Math.sin(t * 70) * 6 : 0;
  drawScene(c, L, 0, PANEL.leftX + shake, PANEL.y);
  drawScene(c, L, 1, PANEL.rightX + shake, PANEL.y);
  text(c, 'ORIGINAL', PANEL.leftX + 74, PANEL.y + 24, 17, '#ffffff');
  c.fillStyle = 'rgba(43,26,16,.72)'; rr(c, PANEL.leftX + 14, PANEL.y + 11, 120, 27, 13); c.fill();
  text(c, 'ORIGINAL', PANEL.leftX + 74, PANEL.y + 25, 16, '#fff3d6');
  c.fillStyle = 'rgba(43,26,16,.72)'; rr(c, PANEL.rightX + PANEL.w - 134, PANEL.y + 11, 120, 27, 13); c.fill();
  text(c, 'THE TWIN', PANEL.rightX + PANEL.w - 74, PANEL.y + 25, 16, '#fff3d6');

  // found markers on BOTH panels + hint ring
  for (const d of L.diffs) {
    if (s.found.has(d.id)) {
      marker(c, PANEL.leftX + shake + d.x, PANEL.y + d.y, Math.min(40, d.r - 4), t);
      marker(c, PANEL.rightX + shake + d.x, PANEL.y + d.y, Math.min(40, d.r - 4), t);
    }
  }
  if (s.hintId && s.hintUntil > t) {
    const d = L.diffs.find((v) => v.id === s.hintId);
    if (d) for (const ox of [PANEL.leftX, PANEL.rightX]) {
      const r = 34 + Math.sin(t * 6) * 9;
      c.strokeStyle = '#ffffff'; c.lineWidth = 10; circ(c, ox + d.x, PANEL.y + d.y, r); c.stroke();
      c.strokeStyle = '#00bcd4'; c.lineWidth = 6; circ(c, ox + d.x, PANEL.y + d.y, r); c.stroke();
      text(c, '?', ox + d.x, PANEL.y + d.y - r - 16, 30, '#00e5ff');
    }
  }
  if (s.wrong && s.wrong.until > t) {
    const x = (s.wrong.side ? PANEL.rightX : PANEL.leftX) + s.wrong.x, y = PANEL.y + s.wrong.y;
    c.strokeStyle = '#ffffff'; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 20, y - 20); c.lineTo(x + 20, y + 20); c.moveTo(x + 20, y - 20); c.lineTo(x - 20, y + 20); c.stroke();
    c.strokeStyle = '#e53935'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(x - 20, y - 20); c.lineTo(x + 20, y + 20); c.moveTo(x + 20, y - 20); c.lineTo(x - 20, y + 20); c.stroke();
    text(c, '-5s', x, y - 42, 26, '#ff8a65');
  }
  // keyboard cursor
  if (s.cursor && s.phase === 'playing') {
    const ox = s.cursor.side ? PANEL.rightX : PANEL.leftX;
    const x = ox + s.cursor.x, y = PANEL.y + s.cursor.y;
    c.strokeStyle = '#ffffff'; c.lineWidth = 7; circ(c, x, y, 24); c.stroke();
    c.strokeStyle = '#7c4dff'; c.lineWidth = 4; circ(c, x, y, 24); c.stroke();
    c.beginPath();
    c.moveTo(x - 34, y); c.lineTo(x - 14, y); c.moveTo(x + 14, y); c.lineTo(x + 34, y);
    c.moveTo(x, y - 34); c.lineTo(x, y - 14); c.moveTo(x, y + 14); c.lineTo(x, y + 34); c.stroke();
    circ(c, x, y, 3.5); c.fillStyle = '#7c4dff'; c.fill();
  }
  // sparkle burst + floating score (spawned by main.js on each find)
  for (const p of s.particles || []) {
    c.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
    c.fillStyle = p.color;
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    c.beginPath();
    c.moveTo(0, -p.size); c.quadraticCurveTo(p.size * .28, -p.size * .28, p.size, 0);
    c.quadraticCurveTo(p.size * .28, p.size * .28, 0, p.size);
    c.quadraticCurveTo(-p.size * .28, p.size * .28, -p.size, 0);
    c.quadraticCurveTo(-p.size * .28, -p.size * .28, 0, -p.size);
    c.fill(); c.restore();
  }
  c.globalAlpha = 1;
  for (const f of s.floaters || []) {
    c.globalAlpha = Math.max(0, Math.min(1, f.life));
    c.font = '800 30px system-ui, Arial, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeStyle = '#4a2c14'; c.lineWidth = 6; c.strokeText(f.label, f.x, f.y);
    c.fillStyle = '#ffd83d'; c.fillText(f.label, f.x, f.y);
  }
  c.globalAlpha = 1;
  // footer: found checklist
  text(c, 'FOUND:', 26, 636, 18, '#f2c879', 'left');
  L.diffs.forEach((d, i) => {
    const x = 118 + i * 52, y = 660;
    const got = s.found.has(d.id);
    c.fillStyle = got ? '#2e9e6b' : 'rgba(255,255,255,.14)';
    circ(c, x, y, 21); c.fill();
    c.strokeStyle = got ? '#7ee787' : 'rgba(255,255,255,.45)'; c.lineWidth = 2.5; circ(c, x, y, 21); c.stroke();
    text(c, got ? '✓' : String(i + 1), x, y + 1, got ? 22 : 17, got ? '#ffffff' : '#d8c3a5');
  });
  text(c, 'Click either picture · Arrows + Enter · H hint · R restart', 26, 702, 17, '#d8c3a5', 'left', 600);
  for (const b of BUTTONS) {
    const enabled = b.id !== 'next' || s.phase === 'won' || s.phase === 'finished';
    c.fillStyle = enabled ? (b.id === 'next' ? '#2e9e6b' : '#fff3d6') : 'rgba(255,255,255,.18)';
    rr(c, b.x, b.y, b.w, b.h, 12); c.fill();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 17, enabled ? (b.id === 'next' ? '#ffffff' : '#4a2c14') : '#9a8a76');
  }
  if (s.phase === 'won' || s.phase === 'finished' || s.phase === 'timeout') drawOverlay(c, s, t);
}

function drawOverlay(c, s, t) {
  c.fillStyle = 'rgba(30,16,8,.66)'; c.fillRect(0, 0, W, H);
  const finished = s.phase === 'finished';
  c.fillStyle = '#fff8e6'; rr(c, 340, 150, 600, 420, 26); c.fill();
  c.strokeStyle = '#e4572e'; c.lineWidth = 6; rr(c, 340, 150, 600, 420, 26); c.stroke();
  const title = finished ? '🏆 PANTRY MASTER!' : s.phase === 'won' ? '🎉 LEVEL CLEAR!' : '⏰ TIME UP!';
  text(c, title, 640, 216, 46, '#4a2c14');
  if (finished) {
    const stars = s.score >= 5200 ? 3 : s.score >= 4200 ? 2 : 1;
    text(c, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 282, 64, '#f2b01e');
    text(c, `All 3 rooms solved — 33 differences found!`, 640, 336, 24, '#5b341d', 'center', 700);
  } else if (s.phase === 'won') {
    text(c, '★ ★ ★', 640, 282, 52, '#f2b01e');
    text(c, `${LEVELS[s.level].name} complete!`, 640, 336, 24, '#5b341d', 'center', 700);
  } else {
    text(c, `${LEVELS[s.level].diffs.length - s.found.size} differences were still hiding.`, 640, 300, 24, '#5b341d', 'center', 700);
  }
  text(c, `Score  ${s.score}`, 640, 392, 38, '#e4572e');
  text(c, `Mistakes ${s.mistakes}   ·   Hints left ${s.hints}`, 640, 438, 21, '#7a5a3a', 'center', 700);
  const label = finished ? 'Press R to play again' : s.phase === 'won' ? 'Press N or NEXT for the next room →' : 'Press R to try this room again';
  c.fillStyle = '#2e9e6b'; rr(c, 470, 478, 340, 54, 14); c.fill();
  text(c, label, 640, 506, 19, '#ffffff');
}
