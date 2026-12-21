// panels.js — close-up views for each puzzle: the door keypad, the three
// symbol dials, the bookcase shelf, the safe combination dial, and the torn
// note. Each panel draws big, readable controls and exports its button
// rectangles so main.js can route clicks without duplicating geometry.
import { INK, GOLD, drawSymbol, drawGear, drawKeyIcon, glow, text } from './room.js';

export const SYMBOLS = ['moon', 'star', 'key', 'sun', 'eye', 'wave'];
export const BOOKS = [
  { id: 'crimson', label: 'CRIMSON', color: '#b23a48' },
  { id: 'violet', label: 'VIOLET', color: '#5d4a7a' },
  { id: 'amber', label: 'AMBER', color: '#d9a441' },
  { id: 'moss', label: 'MOSS', color: '#476b3f' },
  { id: 'teal', label: 'TEAL', color: '#2e7f7a' },
  { id: 'slate', label: 'SLATE', color: '#33526e' },
];

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function panelCard(g, title, subtitle) {
  g.fillStyle = 'rgba(5,7,16,0.72)';
  g.fillRect(0, 48, 1280, 608);
  const x = 320, y = 96, w = 640, h = 492;
  g.fillStyle = 'rgba(0,0,0,0.55)'; rr(g, x + 10, y + 14, w, h, 18); g.fill();
  const gr = g.createLinearGradient(x, y, x, y + h);
  gr.addColorStop(0, '#2b324e'); gr.addColorStop(1, '#1b2138');
  g.fillStyle = gr; rr(g, x, y, w, h, 18); g.fill();
  g.strokeStyle = 'rgba(217,164,65,0.75)'; g.lineWidth = 2.5;
  rr(g, x, y, w, h, 18); g.stroke();
  text(g, title, 640, y + 42, 30, INK, 'center', '700');
  text(g, subtitle, 640, y + 76, 16, 'rgba(243,233,210,0.78)', 'center', 'italic');
  // close button
  g.fillStyle = '#171d29'; g.beginPath(); g.arc(x + w - 38, y + 38, 19, 0, 7); g.fill();
  g.strokeStyle = 'rgba(243,233,210,0.6)'; g.lineWidth = 2;
  g.beginPath(); g.arc(x + w - 38, y + 38, 19, 0, 7); g.stroke();
  text(g, '✕', x + w - 38, y + 39, 17, INK, 'center', '700');
  return { x, y, w, h, close: { x: x + w - 57, y: y + 19, w: 38, h: 38, id: 'close' } };
}

function button(g, b, label, opts = {}) {
  const { fill = '#232b3d', stroke = 'rgba(200,215,240,0.45)', color = INK, size = 20 } = opts;
  g.fillStyle = 'rgba(0,0,0,0.4)'; rr(g, b.x, b.y + 4, b.w, b.h, 10); g.fill();
  g.fillStyle = fill; rr(g, b.x, b.y, b.w, b.h, 10); g.fill();
  g.strokeStyle = stroke; g.lineWidth = 2; rr(g, b.x, b.y, b.w, b.h, 10); g.stroke();
  text(g, label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, color, 'center', '700');
}

// ---- LOCK 1: keypad -------------------------------------------------------
export function keypadButtons() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  return keys.map((k, i) => ({
    id: 'key:' + k,
    x: 492 + (i % 3) * 104, y: 300 + Math.floor(i / 3) * 66, w: 92, h: 56,
  }));
}
export function drawKeypadPanel(g, S) {
  const card = panelCard(g, 'LOCK 1 · THE KEYPAD',
    S.clockFixed ? 'Four digits. The clock is telling the truth now.'
                 : 'Four digits. Something in this room knows the time.');
  // display
  g.fillStyle = '#0d2b1e'; rr(g, 492, 196, 296, 76, 12); g.fill();
  g.strokeStyle = S.keypadOpen ? '#7ddc94' : 'rgba(143,240,179,0.6)'; g.lineWidth = 2.5;
  rr(g, 492, 196, 296, 76, 12); g.stroke();
  const shown = S.keypadOpen ? 'O P E N' : (S.keypadEntry || '').padEnd(4, '·').split('').join(' ');
  text(g, shown, 640, 236, 44, S.keypadOpen ? '#7ddc94' : '#8ff0b3', 'center', '700', 'ui-monospace, monospace');
  for (const b of keypadButtons()) {
    const k = b.id.slice(4);
    button(g, b, k, k === '⏎'
      ? { fill: '#1e4d2e', stroke: '#7ddc94', color: '#d8ffe0', size: 26 }
      : k === 'C' ? { fill: '#4d2430', stroke: 'rgba(240,150,160,0.6)', size: 22 }
      : { size: 26 });
  }
  text(g, S.keypadOpen ? 'The first bolt slides back with a thunk.'
       : 'Type the code, then press ⏎.  C clears it.',
    640, 566, 15, 'rgba(243,233,210,0.75)', 'center', 'italic');
  return [card.close, ...keypadButtons()];
}

// ---- LOCK 2: symbol dials -------------------------------------------------
export function dialButtons() {
  return [0, 1, 2].map(i => ({ id: 'dial:' + i, x: 420 + i * 170, y: 232, w: 140, h: 190 }));
}
export function drawDialsPanel(g, S) {
  const card = panelCard(g, 'LOCK 2 · THE SYMBOL DIALS',
    'Three dials, six symbols each. Click a dial to turn it.');
  S.dials.forEach((sym, i) => {
    const cx = 490 + i * 170, cy = 318;
    glow(g, cx, cy, 105, '#d9a441', 0.14);
    g.fillStyle = '#171d29'; g.beginPath(); g.arc(cx, cy, 76, 0, 7); g.fill();
    g.strokeStyle = S.dialSolved ? '#7ddc94' : GOLD; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy, 76, 0, 7); g.stroke();
    for (let k = 0; k < 24; k++) {
      const a = k * Math.PI / 12;
      g.strokeStyle = 'rgba(220,232,255,0.55)'; g.lineWidth = k % 4 === 0 ? 3 : 1.6;
      g.beginPath();
      g.moveTo(cx + Math.sin(a) * 64, cy - Math.cos(a) * 64);
      g.lineTo(cx + Math.sin(a) * 72, cy - Math.cos(a) * 72);
      g.stroke();
    }
    // pointer at the top
    g.fillStyle = GOLD;
    g.beginPath(); g.moveTo(cx - 9, cy - 92); g.lineTo(cx + 9, cy - 92); g.lineTo(cx, cy - 76); g.fill();
    drawSymbol(g, sym, cx, cy, 38, S.dialSolved ? '#b8f4c6' : '#ffe9a8');
    text(g, sym.toUpperCase(), cx, cy + 108, 16, 'rgba(243,233,210,0.85)', 'center', '700');
  });
  text(g, S.dialSolved ? 'Moon, star, key — the second bolt gives way.'
       : 'The window remembers the order. It has been showing you all along.',
    640, 520, 16, S.dialSolved ? '#b8f4c6' : 'rgba(243,233,210,0.8)', 'center', 'italic');
  text(g, '☾  ★  ⚿', 640, 556, 22, 'rgba(255,233,168,0.85)');
  return [card.close, ...dialButtons()];
}

// ---- the bookcase ---------------------------------------------------------
export function bookButtons() {
  return BOOKS.map((b, i) => ({ id: 'book:' + b.id, x: 392 + i * 86, y: 226, w: 72, h: 240 }));
}
export function drawBooksPanel(g, S) {
  const card = panelCard(g, 'THE BOOKCASE',
    S.booksSolved ? 'A compartment clicks open behind the shelf.'
                  : 'Six books stand proud of the rest. Pull three, in the right order.');
  // shelf
  g.fillStyle = '#3d2a18'; g.fillRect(372, 466, 536, 16);
  g.fillStyle = 'rgba(255,220,160,0.2)'; g.fillRect(372, 466, 536, 3);
  BOOKS.forEach((book, i) => {
    const b = bookButtons()[i];
    const order = ['crimson', 'amber', 'teal'].indexOf(book.id);
    const pulled = S.booksSolved ? order >= 0 : (order >= 0 && S.bookProgress > order);
    const y = b.y - (pulled ? 26 : 0);
    g.fillStyle = 'rgba(0,0,0,0.45)'; rr(g, b.x + 5, y + 8, b.w, b.h, 6); g.fill();
    const gr = g.createLinearGradient(b.x, y, b.x + b.w, y);
    gr.addColorStop(0, book.color); gr.addColorStop(0.5, book.color); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
    g.fillStyle = gr; rr(g, b.x, y, b.w, b.h, 6); g.fill();
    if (pulled) { g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; rr(g, b.x, y, b.w, b.h, 6); g.stroke(); }
    g.fillStyle = 'rgba(255,240,200,0.9)';
    g.fillRect(b.x + 8, y + 22, b.w - 16, 4);
    g.fillRect(b.x + 8, y + b.h - 30, b.w - 16, 4);
    g.save();
    g.translate(b.x + b.w / 2, y + b.h / 2);
    g.rotate(-Math.PI / 2);
    text(g, book.label, 0, 0, 19, '#f7ecd2', 'center', '700');
    g.restore();
    if (pulled && order >= 0) {
      g.fillStyle = GOLD; g.beginPath(); g.arc(b.x + b.w / 2, y - 18, 13, 0, 7); g.fill();
      text(g, String(order + 1), b.x + b.w / 2, y - 17, 15, '#241a0c', 'center', '700');
    }
  });
  if (S.booksSolved && !S.gotGear) {
    glow(g, 640, 530, 70, '#ffd98a', 0.4);
    drawGear(g, 640, 530, 26, S.spin || 0, GOLD);
    text(g, 'A brass gear! Click it to take it.', 640, 500, 16, '#ffe9a8', 'center', '700');
  } else {
    text(g, S.booksSolved ? 'The gear is yours. The clock is waiting.'
         : '“Three birds, in order,” says the painting. Crimson first…',
      640, 522, 16, 'rgba(243,233,210,0.82)', 'center', 'italic');
  }
  const btns = [card.close, ...bookButtons()];
  if (S.booksSolved && !S.gotGear) btns.push({ id: 'take-gear', x: 596, y: 486, w: 88, h: 88 });
  return btns;
}

// ---- the safe -------------------------------------------------------------
export function safeButtons() {
  return [
    { id: 'safe:-5', x: 420, y: 452, w: 84, h: 54 },
    { id: 'safe:-1', x: 516, y: 452, w: 84, h: 54 },
    { id: 'safe:+1', x: 680, y: 452, w: 84, h: 54 },
    { id: 'safe:+5', x: 776, y: 452, w: 84, h: 54 },
    { id: 'safe:set', x: 588, y: 452, w: 104, h: 54 },
  ];
}
export function drawSafePanel(g, S) {
  const card = panelCard(g, 'THE SAFE',
    S.safeOpen ? 'Open. The iron key was waiting inside.'
               : 'A combination dial, 0 to 59. Three numbers, in order.');
  const cx = 640, cy = 322;
  glow(g, cx, cy, 150, '#9fb2cc', 0.16);
  g.fillStyle = '#171d29'; g.beginPath(); g.arc(cx, cy, 104, 0, 7); g.fill();
  g.strokeStyle = S.safeOpen ? '#7ddc94' : '#9fb2cc'; g.lineWidth = 4;
  g.beginPath(); g.arc(cx, cy, 104, 0, 7); g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * Math.PI * 2;
    const big = i % 5 === 0;
    g.strokeStyle = 'rgba(220,232,255,0.75)'; g.lineWidth = big ? 3 : 1.4;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * (big ? 84 : 90), cy - Math.cos(a) * (big ? 84 : 90));
    g.lineTo(cx + Math.sin(a) * 98, cy - Math.cos(a) * 98);
    g.stroke();
    if (i % 10 === 0) {
      text(g, String(i), cx + Math.sin(a) * 68, cy - Math.cos(a) * 68, 16, 'rgba(230,240,255,0.9)', 'center', '700', 'ui-monospace, monospace');
    }
  }
  const da = S.safeDial / 60 * Math.PI * 2;
  g.strokeStyle = GOLD; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(da) * 80, cy - Math.cos(da) * 80); g.stroke();
  g.fillStyle = GOLD; g.beginPath(); g.arc(cx, cy, 13, 0, 7); g.fill();
  g.fillStyle = '#0d2b1e'; rr(g, 584, 196, 112, 44, 9); g.fill();
  g.strokeStyle = 'rgba(143,240,179,0.6)'; g.lineWidth = 2; rr(g, 584, 196, 112, 44, 9); g.stroke();
  text(g, String(S.safeDial).padStart(2, '0'), 640, 219, 32, '#8ff0b3', 'center', '700', 'ui-monospace, monospace');
  // progress dots for the three numbers
  for (let i = 0; i < 3; i++) {
    const done = S.safeOpen || S.safeProgress > i;
    g.fillStyle = done ? '#7ddc94' : 'rgba(243,233,210,0.25)';
    g.beginPath(); g.arc(600 + i * 40, 434, 9, 0, 7); g.fill();
  }
  if (!S.safeOpen) {
    for (const b of safeButtons()) {
      const label = b.id === 'safe:set' ? 'SET' : b.id.slice(5);
      button(g, b, label, b.id === 'safe:set'
        ? { fill: '#1e4d2e', stroke: '#7ddc94', color: '#d8ffe0', size: 20 }
        : { size: 20 });
    }
    text(g, S.gotNote ? 'The torn note sings: LEFT 20 · RIGHT 45 · LEFT 10.'
                      : 'No clue yet. The desk drawer might know something.',
      640, 540, 15, 'rgba(243,233,210,0.8)', 'center', 'italic');
  } else if (!S.gotIronKey) {
    glow(g, 640, 322, 90, '#cfe0ff', 0.4);
    drawKeyIcon(g, 640, 322, 42, '#d7e2f2', 0.3);
    text(g, 'The iron key! Click it to take it.', 640, 452, 18, '#ffe9a8', 'center', '700');
  } else {
    text(g, 'Empty now, but for dust and a smell of machine oil.', 640, 452, 16, 'rgba(243,233,210,0.8)', 'center', 'italic');
  }
  const btns = [card.close];
  if (!S.safeOpen) btns.push(...safeButtons());
  if (S.safeOpen && !S.gotIronKey) btns.push({ id: 'take-iron-key', x: 560, y: 262, w: 160, h: 120 });
  return btns;
}

// ---- the torn note --------------------------------------------------------
export function drawNotePanel(g, S) {
  const card = panelCard(g, 'THE TORN NOTE', 'Found in the desk drawer, in a careful hand.');
  g.save(); g.translate(640, 356); g.rotate(-0.03);
  g.fillStyle = 'rgba(0,0,0,0.5)'; rr(g, -232, -128, 464, 268, 6); g.fill();
  g.fillStyle = '#efe3c2'; rr(g, -240, -136, 464, 268, 6); g.fill();
  g.strokeStyle = 'rgba(140,110,60,0.6)'; g.lineWidth = 2;
  rr(g, -240, -136, 464, 268, 6); g.stroke();
  text(g, 'If you are reading this, the door', 0, -88, 24, '#4a3820', 'center', 'italic');
  text(g, 'has three locks and I am sorry.', 0, -52, 24, '#4a3820', 'center', 'italic');
  text(g, 'The safe sings:', 0, -2, 22, '#4a3820', 'center', 'italic');
  text(g, 'LEFT 20 · RIGHT 45 · LEFT 10', 0, 44, 30, '#7a2e35', 'center', '700');
  text(g, '— E. Vane, clockmaker', 60, 102, 20, '#4a3820', 'center', 'italic');
  g.restore();
  text(g, 'Turn the safe dial to each number and press SET.', 640, 540, 15, 'rgba(243,233,210,0.8)', 'center', 'italic');
  return [card.close];
}
