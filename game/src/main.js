// main.js — The Clockmaker's Last Room. One room, three locks, and a chain
// of clues that answer each other: the painting orders the books, the books
// hide the gear, the gear wakes the clock, the clock gives the keypad code;
// the plant hides a key, the key opens the drawer, the note sings the safe
// combination, the safe holds the iron key; and the stained-glass window
// has shown the symbol order all along. Click to look, click to use.
import { drawRoom, drawGear, drawKeyIcon, text, INK, GOLD } from './room.js';
import {
  SYMBOLS, drawKeypadPanel, drawDialsPanel, drawBooksPanel, drawSafePanel, drawNotePanel,
} from './panels.js';
import { ensureAudio, sfx, startTicking, stopTicking } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

const S = {
  started: false, escaped: false, doorAnim: 0, spin: 0,
  panel: null,               // 'keypad' | 'dials' | 'books' | 'safe' | 'note'
  gotSmallKey: false, drawerOpen: false, gotNote: false,
  bookProgress: 0, booksSolved: false, gotGear: false, clockFixed: false,
  keypadEntry: '', keypadOpen: false,
  dials: ['sun', 'eye', 'wave'], dialSolved: false,
  safeDial: 0, safeProgress: 0, safeOpen: false, gotIronKey: false,
  keyUsed: false,
  message: '', messageUntil: 0,
  hintsUsed: 0, clicks: 0, startAt: 0, endAt: 0, lastProgressAt: 0,
  hover: null, panelButtons: [],
};
const BOOK_ORDER = ['crimson', 'amber', 'teal'];
const SAFE_CODE = [20, 45, 10];
const KEYPAD_CODE = '0935';
const DIAL_CODE = ['moon', 'star', 'key'];

function say(msg, secs = 4.2) {
  S.message = msg;
  S.messageUntil = performance.now() / 1000 + secs;
}
function progress() { S.lastProgressAt = performance.now() / 1000; }
function locksOpen() {
  return (S.keypadOpen ? 1 : 0) + (S.dialSolved ? 1 : 0) + (S.keyUsed ? 1 : 0);
}

function objective() {
  if (S.escaped) return 'You are out. Dawn, at last.';
  if (locksOpen() === 3) return 'All three bolts are back — open the door!';
  if (!S.gotSmallKey && !S.booksSolved) return 'Search the room. Something small is glinting somewhere.';
  if (!S.booksSolved) return 'The painting shows three birds. The bookcase is listening.';
  if (!S.gotGear) return 'Take the brass gear from the secret compartment.';
  if (!S.clockFixed) return 'The clock is missing its gear. Give it back.';
  if (!S.keypadOpen) return 'The clock reads 9:35. Lock 1 wants four digits.';
  if (!S.dialSolved) return 'Lock 2: three symbols. The window remembers the order.';
  if (!S.gotIronKey) return 'Lock 3 wants an iron key. A safe might keep one.';
  return 'Turn the iron key in Lock 3.';
}

const HINTS = [
  () => !S.gotSmallKey ? 'Look in the plant pot, under the window. Something brass glints in the soil.'
    : !S.drawerOpen ? 'The small brass key fits the desk drawer.'
    : !S.gotNote ? 'Take the torn note from the open drawer — click it in your inventory to read it.'
    : null,
  () => !S.booksSolved ? 'Pull the bookcase books in the painting’s order: crimson, then amber, then teal.'
    : !S.gotGear ? 'Take the gear from the compartment behind the books.'
    : !S.clockFixed ? 'Click the clock to fit the gear. Watch what time it runs to.'
    : null,
  () => !S.keypadOpen ? 'The clock stopped at 9:35 — the keypad code is 0935.'
    : !S.dialSolved ? 'Set the door dials to the window’s symbols, top to bottom: moon, star, key.'
    : !S.safeOpen ? 'Safe combination, from the note: 20, then 45, then 10 — press SET on each.'
    : !S.gotIronKey ? 'Take the iron key from the open safe.'
    : !S.keyUsed ? 'Click the great keyhole in the middle of the door.'
    : 'Click the door. You have earned the dawn.',
];
function giveHint() {
  for (const h of HINTS) {
    const msg = h();
    if (msg) { S.hintsUsed++; say('Hint: ' + msg, 6); sfx.hint(); progress(); return; }
  }
}

// ---- hotspots on the room -------------------------------------------------
const HOTSPOTS = [
  { id: 'window', x: 195, y: 98, w: 160, h: 272, label: 'Stained-glass window' },
  { id: 'books', x: 378, y: 138, w: 168, h: 384, label: 'Bookcase' },
  { id: 'painting', x: 572, y: 104, w: 176, h: 148, label: 'Painting: three birds' },
  { id: 'clock', x: 1000, y: 100, w: 136, h: 190, label: 'The stopped clock' },
  { id: 'plant', x: 146, y: 400, w: 104, h: 160, label: 'Plant pot' },
  { id: 'drawer', x: 566, y: 408, w: 216, h: 140, label: 'Desk & drawer' },
  { id: 'keypad', x: 744, y: 228, w: 62, h: 112, label: 'Lock 1 · Keypad' },
  { id: 'dials', x: 806, y: 118, w: 196, h: 82, label: 'Lock 2 · Symbol dials' },
  { id: 'keyhole', x: 856, y: 286, w: 100, h: 92, label: 'Lock 3 · Iron keyhole' },
  { id: 'door', x: 806, y: 378, w: 196, h: 182, label: 'The door' },
  { id: 'safe', x: 1024, y: 424, w: 132, h: 136, label: 'Safe' },
];

function roomClick(id) {
  if (id === 'window') {
    sfx.click();
    say('Stained glass, top to bottom: a moon, a star, a key. A clue in plain sight.');
  } else if (id === 'painting') {
    sfx.click();
    say('Three birds on a branch: crimson, amber, teal. “Three birds, in order.”');
  } else if (id === 'plant') {
    if (!S.gotSmallKey) {
      S.gotSmallKey = true; sfx.pickup(); progress();
      say('A small brass key, buried in the soil. Taken.');
    } else { sfx.click(); say('Just soil and leaves now.'); }
  } else if (id === 'drawer') {
    if (!S.drawerOpen) {
      if (S.gotSmallKey) {
        S.drawerOpen = true; sfx.drawer(); progress();
        say('The brass key turns. The drawer slides open — a torn note inside.');
      } else { sfx.wrong(); say('Locked. The drawer wants a small key.'); }
    } else if (!S.gotNote) {
      S.gotNote = true; sfx.paper(); progress();
      S.panel = 'note';
    } else { sfx.click(); say('Papers, ink, spectacles. Nothing else of use.'); }
  } else if (id === 'books') {
    sfx.book(); S.panel = 'books';
  } else if (id === 'clock') {
    if (S.clockFixed) { sfx.click(); say('It ticks again, holding at 9:35. Four digits: 0, 9, 3, 5.'); }
    else if (S.gotGear) {
      S.clockFixed = true; sfx.gearIn(); setTimeout(() => sfx.chime(), 350);
      startTicking(); progress();
      say('The gear seats with a click. The hands sweep round and stop at 9:35 — and it ticks!');
    } else { sfx.click(); say('Stopped at 4:20. Under the face, an empty socket: a gear is missing.'); }
  } else if (id === 'keypad') {
    sfx.keypad(); S.panel = 'keypad';
  } else if (id === 'dials') {
    sfx.dialTick(); S.panel = 'dials';
  } else if (id === 'safe') {
    sfx.click(); S.panel = 'safe';
  } else if (id === 'keyhole') {
    if (S.keyUsed) { sfx.click(); say('The iron key sits turned in the lock.'); }
    else if (S.gotIronKey) {
      S.keyUsed = true; sfx.bolt(); progress();
      say(locksOpen() === 3 ? 'The third bolt draws back. The door is free!' : 'The iron key turns with a deep clunk. Lock 3 is open.');
      maybeEscape();
    } else { sfx.wrong(); say('A great iron keyhole. You need its key.'); }
  } else if (id === 'door') {
    if (locksOpen() === 3) maybeEscape(true);
    else {
      sfx.wrong();
      say(`The door holds fast. ${3 - locksOpen()} of its three locks still bite.`);
    }
  }
}

function maybeEscape(force = false) {
  if (S.escaped || locksOpen() < 3) return;
  if (!force && locksOpen() === 3) { /* let the player click the door */ }
  if (force) {
    S.escaped = true;
    S.endAt = performance.now() / 1000;
    sfx.doorCreak(); setTimeout(() => sfx.escape(), 500);
    stopTicking();
  }
}

function panelClick(id) {
  if (id === 'close') { S.panel = null; sfx.click(); return; }
  if (id.startsWith('key:')) {
    const k = id.slice(4);
    if (S.keypadOpen) return;
    if (k === 'C') { S.keypadEntry = ''; sfx.click(); }
    else if (k === '⏎') {
      if (S.keypadEntry === KEYPAD_CODE) {
        S.keypadOpen = true; sfx.bolt(); progress();
        say('Correct. The first bolt slides back with a thunk.');
        setTimeout(() => { if (S.panel === 'keypad') S.panel = null; }, 900);
      } else {
        sfx.wrong(); S.keypadEntry = '';
        say('A flat buzz. Wrong code — the keypad clears itself.');
      }
    } else if (S.keypadEntry.length < 4) {
      S.keypadEntry += k; sfx.keypad();
    }
    return;
  }
  if (id.startsWith('dial:')) {
    if (S.dialSolved) return;
    const i = Number(id.slice(5));
    const next = SYMBOLS[(SYMBOLS.indexOf(S.dials[i]) + 1) % SYMBOLS.length];
    S.dials[i] = next; sfx.dialTick();
    if (S.dials.join() === DIAL_CODE.join()) {
      S.dialSolved = true; sfx.bolt(); progress();
      say('Moon, star, key. The second bolt gives way.');
      setTimeout(() => { if (S.panel === 'dials') S.panel = null; }, 1000);
    }
    return;
  }
  if (id.startsWith('book:')) {
    if (S.booksSolved) return;
    const book = id.slice(5);
    if (book === BOOK_ORDER[S.bookProgress]) {
      S.bookProgress++; sfx.book(); progress();
      if (S.bookProgress === 3) {
        S.booksSolved = true; sfx.safeOpen();
        say('Crimson, amber, teal — a compartment clicks open behind the shelf!');
      } else say(`The ${book} book pulls out and stays. ${3 - S.bookProgress} to go.`);
    } else {
      S.bookProgress = 0; sfx.wrong();
      say('The pulled books slide back with a sigh. Wrong order — start again.');
    }
    return;
  }
  if (id === 'take-gear') {
    S.gotGear = true; sfx.pickup(); progress();
    say('Brass gear taken. The clock is waiting for it.');
    setTimeout(() => { if (S.panel === 'books') S.panel = null; }, 700);
    return;
  }
  if (id.startsWith('safe:')) {
    const op = id.slice(5);
    if (op === 'set') {
      if (S.safeDial === SAFE_CODE[S.safeProgress]) {
        S.safeProgress++; sfx.gearIn(); progress();
        if (S.safeProgress === 3) {
          S.safeOpen = true; sfx.safeOpen();
          say('20, 45, 10 — the safe swings open. An iron key inside!');
        } else say(`A soft click inside the safe. ${3 - S.safeProgress} number(s) to go.`);
      } else {
        S.safeProgress = 0; sfx.wrong();
        say('Nothing. The mechanism resets — begin the combination again.');
      }
    } else {
      S.safeDial = ((S.safeDial + Number(op)) % 60 + 60) % 60;
      sfx.dialTick();
    }
    return;
  }
  if (id === 'take-iron-key') {
    S.gotIronKey = true; sfx.pickup(); progress();
    say('Iron key taken. Lock 3, in the middle of the door.');
    setTimeout(() => { if (S.panel === 'safe') S.panel = null; }, 700);
  }
}

// ---- inventory ------------------------------------------------------------
const ITEMS = [
  { id: 'smallKey', name: 'Brass key', has: () => S.gotSmallKey && !S.drawerOpen },
  { id: 'note', name: 'Torn note', has: () => S.gotNote },
  { id: 'gear', name: 'Brass gear', has: () => S.gotGear && !S.clockFixed },
  { id: 'ironKey', name: 'Iron key', has: () => S.gotIronKey && !S.keyUsed },
];
function inventorySlots() {
  return ITEMS.map((item, i) => ({ item, x: 392 + i * 128, y: 664, w: 116, h: 48 }));
}

// ---- drawing the frame ----------------------------------------------------
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function drawTopBar(t) {
  g.fillStyle = 'rgba(10,13,24,0.96)'; g.fillRect(0, 0, 1280, 48);
  g.fillStyle = 'rgba(217,164,65,0.5)'; g.fillRect(0, 47, 1280, 1.5);
  text(g, "THE CLOCKMAKER'S LAST ROOM", 18, 25, 19, INK, 'left', '700');
  text(g, objective(), 640, 25, 16.5, '#ffe9a8', 'center', 'italic');
  const elapsed = S.started ? ((S.escaped ? S.endAt : t) - S.startAt) : 0;
  text(g, `⏱ ${fmtTime(Math.max(0, elapsed))}`, 1058, 25, 17, INK, 'center', '700', 'ui-monospace, monospace');
  text(g, `🔒 ${locksOpen()}/3`, 1146, 25, 17, locksOpen() === 3 ? '#7ddc94' : INK, 'center', '700');
  // hint button (pulses once the room has stalled for 45 s)
  const stalled = S.started && !S.escaped && t - S.lastProgressAt > 45;
  const pulse = stalled ? 0.65 + 0.35 * Math.sin(t * 4) : 1;
  g.save(); g.globalAlpha = pulse;
  g.fillStyle = stalled ? '#6e4c14' : '#232b3d';
  g.beginPath(); g.roundRect(1206, 8, 62, 32, 8); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 1.8;
  g.beginPath(); g.roundRect(1206, 8, 62, 32, 8); g.stroke();
  text(g, 'HINT', 1237, 25, 15, '#ffe9a8', 'center', '700');
  g.restore();
}

function drawInventory() {
  g.fillStyle = 'rgba(10,13,24,0.97)'; g.fillRect(0, 656, 1280, 64);
  g.fillStyle = 'rgba(217,164,65,0.5)'; g.fillRect(0, 656, 1280, 1.5);
  text(g, 'INVENTORY', 92, 688, 15, 'rgba(243,233,210,0.75)', 'center', '700');
  text(g, 'click an item to use / read it', 92, 706, 11.5, 'rgba(243,233,210,0.45)', 'center', 'italic');
  for (const slot of inventorySlots()) {
    const has = slot.item.has();
    g.fillStyle = has ? 'rgba(58,46,24,0.95)' : 'rgba(255,255,255,0.045)';
    g.beginPath(); g.roundRect(slot.x, slot.y, slot.w, slot.h, 9); g.fill();
    g.strokeStyle = has ? GOLD : 'rgba(243,233,210,0.22)'; g.lineWidth = has ? 2 : 1.4;
    g.beginPath(); g.roundRect(slot.x, slot.y, slot.w, slot.h, 9); g.stroke();
    if (!has) { text(g, '· · ·', slot.x + slot.w / 2, slot.y + 25, 15, 'rgba(243,233,210,0.3)'); continue; }
    const cx = slot.x + 30, cy = slot.y + 24;
    if (slot.item.id === 'smallKey') drawKeyIcon(g, cx, cy, 15, '#ffd98a', -0.35);
    if (slot.item.id === 'ironKey') drawKeyIcon(g, cx, cy, 16, '#d7e2f2', -0.35);
    if (slot.item.id === 'gear') drawGear(g, cx, cy, 15, S.spin, GOLD);
    if (slot.item.id === 'note') {
      g.save(); g.translate(cx, cy); g.rotate(-0.12);
      g.fillStyle = '#efe3c2'; g.fillRect(-13, -16, 26, 32);
      g.strokeStyle = 'rgba(122,46,53,0.9)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-8, -6); g.lineTo(8, -6); g.stroke();
      g.beginPath(); g.moveTo(-8, 2); g.lineTo(8, 2); g.stroke();
      g.restore();
    }
    text(g, slot.item.name, slot.x + 76, slot.y + 25, 14.5, INK, 'center', '700');
  }
  text(g, 'Esc closes · H hint', 1168, 688, 12.5, 'rgba(243,233,210,0.5)', 'center', 'italic');
}

function drawMessage(t) {
  if (!S.message || t > S.messageUntil) return;
  const fade = Math.min(1, (S.messageUntil - t) / 0.5);
  g.save(); g.globalAlpha = fade;
  g.font = 'italic 600 18px Georgia, serif';
  const w = Math.min(1080, g.measureText(S.message).width + 56);
  const x = (1280 - w) / 2, y = 606;
  g.fillStyle = 'rgba(8,10,20,0.88)';
  g.beginPath(); g.roundRect(x, y, w, 40, 12); g.fill();
  g.strokeStyle = 'rgba(217,164,65,0.65)'; g.lineWidth = 1.6;
  g.beginPath(); g.roundRect(x, y, w, 40, 12); g.stroke();
  text(g, S.message, 640, y + 21, 18, INK, 'center', 'italic');
  g.restore();
}

function drawHoverLabel() {
  if (!S.hover || S.panel || S.escaped) return;
  const h = S.hover;
  g.save();
  g.strokeStyle = 'rgba(255,233,168,0.85)'; g.lineWidth = 2.2;
  g.setLineDash([7, 6]);
  g.beginPath(); g.roundRect(h.x, h.y, h.w, h.h, 10); g.stroke();
  g.setLineDash([]);
  g.font = '700 15px Georgia, serif';
  const w = g.measureText(h.label).width + 28;
  const lx = Math.max(8, Math.min(1280 - w - 8, h.x + h.w / 2 - w / 2));
  const ly = h.y > 150 ? h.y - 36 : h.y + h.h + 8;
  g.fillStyle = 'rgba(8,10,20,0.92)';
  g.beginPath(); g.roundRect(lx, ly, w, 28, 8); g.fill();
  g.strokeStyle = 'rgba(217,164,65,0.7)'; g.lineWidth = 1.4;
  g.beginPath(); g.roundRect(lx, ly, w, 28, 8); g.stroke();
  text(g, h.label, lx + w / 2, ly + 15, 15, '#ffe9a8', 'center', '700');
  g.restore();
}

function drawTitle(t) {
  g.fillStyle = 'rgba(5,7,16,0.45)'; g.fillRect(0, 48, 1280, 608);
  const x = 290, y = 150, w = 700, h = 400;
  g.fillStyle = 'rgba(10,13,26,0.93)';
  g.beginPath(); g.roundRect(x, y, w, h, 20); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 2.5;
  g.beginPath(); g.roundRect(x, y, w, h, 20); g.stroke();
  drawGear(g, 640, y + 74, 30, t * 0.7, GOLD);
  text(g, "THE CLOCKMAKER'S", 640, y + 138, 44, INK, 'center', '700');
  text(g, 'LAST ROOM', 640, y + 186, 44, '#ffe9a8', 'center', '700');
  text(g, 'One room. Three locks. Every clue is already in plain sight —', 640, y + 232, 18, 'rgba(243,233,210,0.88)', 'center', 'italic');
  text(g, 'a painting, a window, a stopped clock. Chain them together and walk out at dawn.', 640, y + 258, 18, 'rgba(243,233,210,0.88)', 'center', 'italic');
  const bx = 520, by = y + 292, bw = 240, bh = 56;
  g.fillStyle = '#1e4d2e';
  g.beginPath(); g.roundRect(bx, by, bw, bh, 12); g.fill();
  g.strokeStyle = '#7ddc94'; g.lineWidth = 2.4;
  g.beginPath(); g.roundRect(bx, by, bw, bh, 12); g.stroke();
  text(g, '▶  ENTER THE ROOM', 640, by + 29, 20, '#d8ffe0', 'center', '700');
  text(g, 'Mouse to look and use · H for a hint · no timer pressure, just pride', 640, y + h - 22, 14, 'rgba(243,233,210,0.6)', 'center', 'italic');
}

function drawEnding(t) {
  const secs = Math.max(0, S.endAt - S.startAt);
  const x = 330, y = 170, w = 620, h = 360;
  g.fillStyle = 'rgba(10,13,26,0.9)';
  g.beginPath(); g.roundRect(x, y, w, h, 20); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 2.5;
  g.beginPath(); g.roundRect(x, y, w, h, 20); g.stroke();
  text(g, '🌅  YOU ESCAPED', 640, y + 66, 46, '#ffe9a8', 'center', '700');
  text(g, 'The door swings wide on a cold, gold dawn. Behind you,', 640, y + 118, 18, INK, 'center', 'italic');
  text(g, 'the clock ticks on — 9:35, and counting.', 640, y + 144, 18, INK, 'center', 'italic');
  const rows = [
    ['Time in the room', fmtTime(secs)],
    ['Hints taken', String(S.hintsUsed)],
    ['Clicks', String(S.clicks)],
    ['Locks opened', '3 / 3'],
  ];
  rows.forEach(([k, v], i) => {
    text(g, k, 470, y + 188 + i * 32, 18, 'rgba(243,233,210,0.8)', 'left');
    text(g, v, 810, y + 188 + i * 32, 18, '#ffe9a8', 'right', '700', 'ui-monospace, monospace');
  });
  const bx = 520, by = y + h - 64;
  g.fillStyle = '#232b3d';
  g.beginPath(); g.roundRect(bx, by, 240, 48, 12); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 2;
  g.beginPath(); g.roundRect(bx, by, 240, 48, 12); g.stroke();
  text(g, '↺  PLAY AGAIN', 640, by + 25, 18, INK, 'center', '700');
}

// ---- input ----------------------------------------------------------------
function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * 1280,
    y: (ev.clientY - rect.top) / rect.height * 720,
  };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

canvas.addEventListener('pointermove', ev => {
  const p = toGame(ev);
  S.hover = (!S.panel && S.started && !S.escaped)
    ? HOTSPOTS.find(h => inside(p, h)) || null : null;
  canvas.style.cursor = S.hover || S.panel ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', ev => {
  ensureAudio();
  const p = toGame(ev);
  const t = performance.now() / 1000;
  if (!S.started) {
    if (inside(p, { x: 520, y: 442, w: 240, h: 56 })) {
      S.started = true; S.startAt = t; S.lastProgressAt = t;
      sfx.doorCreak();
      say('The door clicks shut behind you. Three locks. Find the chain of clues.', 5);
    }
    return;
  }
  if (S.escaped) {
    if (inside(p, { x: 520, y: 466, w: 240, h: 48 })) location.reload();
    return;
  }
  S.clicks++;
  if (inside(p, { x: 1206, y: 8, w: 62, h: 32 })) { giveHint(); return; }
  for (const slot of inventorySlots()) {
    if (slot.item.has() && inside(p, slot)) {
      if (slot.item.id === 'note') { S.panel = 'note'; sfx.paper(); }
      else if (slot.item.id === 'smallKey') roomClick('drawer');
      else if (slot.item.id === 'gear') roomClick('clock');
      else if (slot.item.id === 'ironKey') roomClick('keyhole');
      return;
    }
  }
  if (S.panel) {
    const b = S.panelButtons.find(btn => inside(p, btn));
    if (b) panelClick(b.id);
    return;
  }
  const h = HOTSPOTS.find(spot => inside(p, spot));
  if (h) roomClick(h.id);
});

window.addEventListener('keydown', ev => {
  if (!S.started || S.escaped) return;
  ensureAudio();
  if (ev.key === 'Escape') S.panel = null;
  else if (ev.key === 'h' || ev.key === 'H') giveHint();
  else if (S.panel === 'keypad' && /^[0-9]$/.test(ev.key)) panelClick('key:' + ev.key);
  else if (S.panel === 'keypad' && ev.key === 'Enter') panelClick('key:⏎');
  else if (S.panel === 'keypad' && ev.key === 'Backspace') panelClick('key:C');
});

// ---- screenshot presets (?shot=room|keypad|dials|escape) ------------------
function applyShot(name) {
  const t = performance.now() / 1000;
  S.started = true; S.startAt = t - 214; S.lastProgressAt = t;
  if (name === 'room') {
    // mid-game: key used, note + gear in hand, first lock already open
    Object.assign(S, {
      gotSmallKey: true, drawerOpen: true, gotNote: true,
      booksSolved: true, bookProgress: 3, gotGear: true, clockFixed: false,
      gotIronKey: false,
      dials: ['moon', 'star', 'wave'],
    });
    say('Gear in hand, note in pocket. The stopped clock is missing exactly this.', 999);
  } else if (name === 'keypad') {
    Object.assign(S, {
      gotSmallKey: true, drawerOpen: true, gotNote: true,
      booksSolved: true, bookProgress: 3, gotGear: true, clockFixed: true,
      keypadEntry: '093', panel: 'keypad', dials: ['moon', 'star', 'wave'],
    });
  } else if (name === 'dials') {
    Object.assign(S, {
      gotSmallKey: true, drawerOpen: true, gotNote: true,
      booksSolved: true, bookProgress: 3, gotGear: true, clockFixed: true,
      keypadOpen: true, dials: ['moon', 'star', 'key'], dialSolved: true,
      panel: 'dials',
    });
  } else if (name === 'escape') {
    Object.assign(S, {
      gotSmallKey: true, drawerOpen: true, gotNote: true,
      booksSolved: true, bookProgress: 3, gotGear: true, clockFixed: true,
      keypadOpen: true, dials: ['moon', 'star', 'key'], dialSolved: true,
      safeOpen: true, gotIronKey: true, keyUsed: true,
      escaped: true, doorAnim: 1, hintsUsed: 1, clicks: 47,
    });
    S.endAt = S.startAt + 214;
  }
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

// ---- main loop --------------------------------------------------------------
function frame(nowMs) {
  const t = nowMs / 1000;
  S.spin = t * 0.9;
  if (S.escaped && S.doorAnim < 1) S.doorAnim = Math.min(1, S.doorAnim + 0.008);
  drawRoom(g, S, t);
  if (!S.started) drawTitle(t);
  if (S.panel === 'keypad') S.panelButtons = drawKeypadPanel(g, S);
  else if (S.panel === 'dials') S.panelButtons = drawDialsPanel(g, S);
  else if (S.panel === 'books') S.panelButtons = drawBooksPanel(g, S);
  else if (S.panel === 'safe') S.panelButtons = drawSafePanel(g, S);
  else if (S.panel === 'note') S.panelButtons = drawNotePanel(g, S);
  else S.panelButtons = [];
  if (S.escaped && S.doorAnim > 0.55) drawEnding(t);
  drawHoverLabel();
  drawTopBar(t);
  drawInventory();
  drawMessage(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
