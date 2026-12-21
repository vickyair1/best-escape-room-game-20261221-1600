// room.js — paints the whole room in one frame, every frame, with plain
// canvas paths: moonlit stained glass, a bookcase, the bird painting, the
// stopped clock, the desk, the safe, and the door with its three locks.
// Nothing here is an image asset; the light, grain and dust are drawn live.

export const INK = '#f3e9d2';
export const GOLD = '#d9a441';
export const TEAL = '#2e7f7a';
export const CRIMSON = '#b23a48';

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function poly(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
}
export function glow(g, x, y, r, color, alpha) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, color);
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.globalAlpha = alpha; g.fillStyle = gr;
  g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
export function text(g, s, x, y, size, color = INK, align = 'center', weight = '600', font = 'Georgia, serif') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y);
}

const BOOK_COLORS = ['#7a2e35', '#b23a48', '#d9a441', '#2e7f7a', '#33526e', '#5d4a7a', '#8a5a33', '#476b3f', '#94476b', '#c96f2e'];

function drawWallsAndFloor(g, t) {
  // back wall
  g.fillStyle = grad(g, 0, 48, 0, 560, [[0, '#2c3350'], [0.55, '#232a44'], [1, '#1a2038']]);
  g.fillRect(150, 48, 980, 512);
  // side walls
  g.fillStyle = grad(g, 0, 48, 150, 48, [[0, '#141a2e'], [1, '#202842']]);
  poly(g, [[0, 48], [150, 48], [150, 560], [0, 656]]); g.fill();
  g.fillStyle = grad(g, 1130, 48, 1280, 48, [[0, '#202842'], [1, '#121830']]);
  poly(g, [[1130, 48], [1280, 48], [1280, 656], [1130, 560]]); g.fill();
  // wallpaper diamonds on the back wall
  g.save(); g.beginPath(); g.rect(150, 48, 980, 400); g.clip();
  g.strokeStyle = 'rgba(217,164,65,0.10)'; g.lineWidth = 1;
  for (let x = 120; x < 1180; x += 56) for (let y = 30; y < 470; y += 56) {
    g.beginPath();
    g.moveTo(x, y - 13); g.lineTo(x + 13, y); g.lineTo(x, y + 13); g.lineTo(x - 13, y);
    g.closePath(); g.stroke();
    g.fillStyle = 'rgba(217,164,65,0.13)';
    g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill();
  }
  g.restore();
  // picture rail + wainscot
  g.fillStyle = '#3a2c1e'; g.fillRect(150, 92, 980, 7);
  g.fillStyle = '#2e2318'; g.fillRect(150, 448, 980, 112);
  g.fillStyle = '#453322'; g.fillRect(150, 448, 980, 8);
  g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 2;
  for (let x = 190; x < 1130; x += 118) { g.strokeRect(x, 468, 92, 76); }
  // floor with perspective boards
  g.fillStyle = grad(g, 0, 560, 0, 656, [[0, '#4a3520'], [1, '#2c1e12']]);
  poly(g, [[0, 656], [150, 560], [1130, 560], [1280, 656]]); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    const bx = 150 + i * 70, fx = i * (1280 / 14);
    g.beginPath(); g.moveTo(bx, 560); g.lineTo(fx, 656); g.stroke();
  }
  for (const [y, a] of [[584, 0.35], [612, 0.45], [640, 0.55]]) {
    g.strokeStyle = `rgba(0,0,0,${a})`;
    const inset = (656 - y) * 1.55;
    g.beginPath(); g.moveTo(inset, y); g.lineTo(1280 - inset, y); g.stroke();
  }
  // rug
  poly(g, [[430, 656], [520, 578], [880, 578], [985, 656]]);
  g.fillStyle = '#5d2430'; g.fill();
  poly(g, [[462, 656], [542, 590], [862, 590], [950, 656]]);
  g.fillStyle = '#6e2b3a'; g.fill();
  g.strokeStyle = 'rgba(217,164,65,0.55)'; g.lineWidth = 2;
  poly(g, [[492, 656], [562, 600], [845, 600], [918, 656]]); g.stroke();
  g.save(); g.globalAlpha = 0.5; g.fillStyle = GOLD;
  for (let i = 0; i < 7; i++) {
    const x = 580 + i * 42, y = 628;
    g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.fill();
  }
  g.restore();
  // drifting dust in the moon shaft
  g.save(); g.fillStyle = 'rgba(220,232,255,0.5)';
  for (let i = 0; i < 46; i++) {
    const px = 230 + ((i * 173 + t * 9) % 560);
    const py = 130 + ((i * 97 + Math.sin(t * 0.4 + i) * 14 + 460) % 460);
    g.globalAlpha = 0.10 + 0.16 * Math.abs(Math.sin(i * 2.7 + t * 0.5));
    g.beginPath(); g.arc(px, py, 1.4, 0, 7); g.fill();
  }
  g.restore();
}

function drawWindow(g, t) {
  const x = 205, y = 108, w = 140, h = 252;
  glow(g, x + w / 2, y + h / 2, 240, '#7fa8e0', 0.20);
  // moonlight shaft across the floor
  g.save(); g.globalAlpha = 0.13; g.fillStyle = '#a9c6f2';
  poly(g, [[x + 8, y + h], [x + w - 8, y + h], [x + w + 330, 656], [x + 120, 656]]); g.fill();
  g.restore();
  g.fillStyle = '#241a10'; rr(g, x - 10, y - 10, w + 20, h + 20, 10); g.fill();
  g.fillStyle = '#3d2c19'; rr(g, x - 4, y - 4, w + 8, h + 8, 7); g.fill();
  // night sky
  g.save(); rr(g, x, y, w, h, 5); g.clip();
  g.fillStyle = grad(g, 0, y, 0, y + h, [[0, '#0e1a3d'], [1, '#27406e']]);
  g.fillRect(x, y, w, h);
  g.fillStyle = '#e8eefc';
  for (let i = 0; i < 42; i++) {
    const sx = x + ((i * 61) % w), sy = y + ((i * 89) % h);
    g.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(i * 3.1 + t * 0.8));
    g.beginPath(); g.arc(sx, sy, i % 5 === 0 ? 2 : 1.2, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  // the moon, top pane
  glow(g, x + 96, y + 52, 66, '#dfe9ff', 0.5);
  g.fillStyle = '#f2f5e4'; g.beginPath(); g.arc(x + 96, y + 52, 24, 0, 7); g.fill();
  g.fillStyle = '#d8dec8';
  for (const [cx, cy, r] of [[88, 44, 5], [104, 60, 4], [94, 64, 3]]) {
    g.beginPath(); g.arc(x + cx, y + cy, r, 0, 7); g.fill();
  }
  // rooftops silhouette
  g.fillStyle = '#0a1226';
  poly(g, [[x, y + h], [x, y + h - 42], [x + 34, y + h - 66], [x + 66, y + h - 42],
           [x + 96, y + h - 58], [x + w, y + h - 36], [x + w, y + h]]); g.fill();
  g.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[22, 218], [52, 228], [108, 222]]) g.fillRect(x + wx, y + wy, 7, 9);
  g.restore();
  // stained-glass leading + the three symbols, in order, in plain sight
  g.strokeStyle = '#17110a'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(x, y + 84); g.lineTo(x + w, y + 84); g.stroke();
  g.beginPath(); g.moveTo(x, y + 168); g.lineTo(x + w, y + 168); g.stroke();
  g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke();
  drawSymbol(g, 'moon', x + 35, y + 42, 17, '#ffe9a8');
  drawSymbol(g, 'star', x + 35, y + 126, 17, '#ffd98a');
  drawSymbol(g, 'key', x + 35, y + 210, 17, '#ffe9a8');
  glow(g, x + 35, y + 126, 90, '#d9a441', 0.16);
  // sill + plant
  g.fillStyle = '#3d2c19'; g.fillRect(x - 14, y + h + 8, w + 28, 10);
}

export function drawSymbol(g, kind, cx, cy, r, color) {
  g.save(); g.fillStyle = color; g.strokeStyle = color;
  if (kind === 'moon') {
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(cx + r * 0.45, cy - r * 0.3, r * 0.82, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over';
  } else if (kind === 'star') {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath(); g.fill();
  } else if (kind === 'key') {
    g.lineWidth = r * 0.34;
    g.beginPath(); g.arc(cx - r * 0.45, cy, r * 0.52, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(cx + r * 0.05, cy); g.lineTo(cx + r * 1.15, cy); g.stroke();
    g.beginPath(); g.moveTo(cx + r * 0.85, cy); g.lineTo(cx + r * 0.85, cy + r * 0.55); g.stroke();
    g.beginPath(); g.moveTo(cx + r * 1.15, cy); g.lineTo(cx + r * 1.15, cy + r * 0.42); g.stroke();
  } else if (kind === 'sun') {
    g.beginPath(); g.arc(cx, cy, r * 0.55, 0, 7); g.fill();
    g.lineWidth = r * 0.2; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
      g.lineTo(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05);
      g.stroke();
    }
  } else if (kind === 'eye') {
    g.lineWidth = r * 0.22;
    g.beginPath();
    g.moveTo(cx - r, cy);
    g.quadraticCurveTo(cx, cy - r * 1.05, cx + r, cy);
    g.quadraticCurveTo(cx, cy + r * 1.05, cx - r, cy);
    g.stroke();
    g.beginPath(); g.arc(cx, cy, r * 0.34, 0, 7); g.fill();
  } else if (kind === 'wave') {
    g.lineWidth = r * 0.26; g.lineCap = 'round';
    for (const dy of [-0.42, 0.3]) {
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = cx - r + (i / 24) * r * 2;
        const py = cy + dy * r + Math.sin(i / 24 * Math.PI * 2) * r * 0.24;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
    }
  }
  g.restore();
}

function drawBookshelf(g, S) {
  const x = 378, y = 138, w = 168, h = 384;
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x + 8, y + 10, w, h);
  g.fillStyle = grad(g, x, y, x + w, y, [[0, '#4a3420'], [0.5, '#5d4128'], [1, '#3d2a18']]);
  rr(g, x, y, w, h, 6); g.fill();
  g.fillStyle = '#241708'; g.fillRect(x + 12, y + 12, w - 24, h - 24);
  const shelfYs = [y + 104, y + 196, y + 288, y + 380];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let s = 0; s < 4; s++) {
    const baseY = shelfYs[s];
    let bx = x + 18;
    while (bx < x + w - 34) {
      const bw = 13 + rnd() * 11, bh = 58 + rnd() * 26;
      const col = BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)];
      const lean = rnd() < 0.08;
      g.save();
      if (lean) { g.translate(bx + bw / 2, baseY); g.rotate(-0.13); g.translate(-bw / 2, -bh); }
      else g.translate(bx, baseY - bh);
      g.fillStyle = col; g.fillRect(0, 0, bw, bh);
      g.fillStyle = 'rgba(255,235,190,0.75)';
      g.fillRect(2, 7, bw - 4, 2.5); g.fillRect(2, bh - 12, bw - 4, 2.5);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(bw - 3, 0, 3, bh);
      g.restore();
      bx += bw + 2.5;
      if (rnd() < 0.1) bx += 14;
    }
    g.fillStyle = '#5d4128'; g.fillRect(x + 10, baseY, w - 20, 9);
    g.fillStyle = 'rgba(255,220,160,0.18)'; g.fillRect(x + 10, baseY, w - 20, 2);
  }
  // the three clue books stand proud on the second shelf
  const clue = [['#b23a48', 'CRIMSON'], ['#d9a441', 'AMBER'], ['#2e7f7a', 'TEAL']];
  clue.forEach(([col], i) => {
    const bx = x + 34 + i * 40, by = shelfYs[1] - 84;
    const pulled = S.bookProgress > i || S.booksSolved;
    g.fillStyle = col;
    rr(g, bx, by - (pulled ? 7 : 0), 30, 84, 3); g.fill();
    g.strokeStyle = pulled ? '#ffe9a8' : 'rgba(0,0,0,0.5)';
    g.lineWidth = pulled ? 2.5 : 1.5; rr(g, bx, by - (pulled ? 7 : 0), 30, 84, 3); g.stroke();
    g.fillStyle = 'rgba(255,240,200,0.9)';
    g.fillRect(bx + 4, by + 9 - (pulled ? 7 : 0), 22, 3);
    g.fillRect(bx + 4, by + 66 - (pulled ? 7 : 0), 22, 3);
  });
  if (S.booksSolved) {
    // secret compartment ajar on the bottom shelf
    g.fillStyle = '#120b04'; g.fillRect(x + 44, shelfYs[3] - 66, 80, 62);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(x + 44, shelfYs[3] - 66, 80, 62);
    if (!S.gotGear) drawGear(g, x + 84, shelfYs[3] - 35, 21, t0spin(S), GOLD);
    text(g, 'SECRET', x + 84, shelfYs[3] - 76, 11, '#ffe9a8');
  }
  text(g, 'LIBRARY', x + w / 2, y - 14, 13, 'rgba(243,233,210,0.75)');
}
function t0spin(S) { return S.spin || 0; }

export function drawGear(g, cx, cy, r, angle, color) {
  g.save(); g.translate(cx, cy); g.rotate(angle);
  g.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    g.save(); g.rotate(i * Math.PI / 4);
    g.fillRect(-r * 0.16, -r * 1.18, r * 0.32, r * 0.42);
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.fillStyle = '#1c1508';
  g.beginPath(); g.arc(0, 0, r * 0.42, 0, 7); g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, r * 0.72, 0, 7); g.stroke();
  g.restore();
}

function drawPainting(g, S) {
  const x = 572, y = 104, w = 176, h = 148;
  g.fillStyle = 'rgba(0,0,0,0.45)'; rr(g, x + 7, y + 9, w, h, 5); g.fill();
  g.fillStyle = grad(g, x, y, x + w, y + h, [[0, '#8a6420'], [0.5, '#c99b3f'], [1, '#7a5518']]);
  rr(g, x, y, w, h, 5); g.fill();
  g.fillStyle = '#2a1c0c'; g.fillRect(x + 9, y + 9, w - 18, h - 18);
  g.save(); g.beginPath(); g.rect(x + 13, y + 13, w - 26, h - 26); g.clip();
  g.fillStyle = grad(g, 0, y, 0, y + h, [[0, '#e8d9b0'], [0.6, '#d9c491'], [1, '#b99f68']]);
  g.fillRect(x + 13, y + 13, w - 26, h - 26);
  // distant hills + sun
  g.fillStyle = '#a8a06a';
  poly(g, [[x + 13, y + h - 13], [x + 60, y + 78], [x + 110, y + h - 13]]); g.fill();
  g.fillStyle = '#8f8a58';
  poly(g, [[x + 80, y + h - 13], [x + 132, y + 88], [x + w - 13, y + h - 13]]); g.fill();
  g.fillStyle = '#e0a83c'; g.beginPath(); g.arc(x + 138, y + 42, 15, 0, 7); g.fill();
  // the branch, and three birds in clue order: crimson, amber, teal
  g.strokeStyle = '#4a3420'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + 16, y + 108); g.quadraticCurveTo(x + 88, y + 88, x + w - 18, y + 100); g.stroke();
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(x + 96, y + 94); g.quadraticCurveTo(x + 116, y + 76, x + 134, y + 72); g.stroke();
  const birds = [['#b23a48', 44, 92], ['#d9a441', 88, 84], ['#2e7f7a', 132, 90]];
  for (const [col, bx, by] of birds) {
    g.fillStyle = col;
    g.beginPath(); g.ellipse(x + bx, y + by, 15, 11, -0.25, 0, 7); g.fill();
    g.beginPath(); g.arc(x + bx + 12, y + by - 9, 7.5, 0, 7); g.fill();
    g.fillStyle = '#2a1c0c';
    g.beginPath(); g.moveTo(x + bx + 18, y + by - 10); g.lineTo(x + bx + 27, y + by - 7); g.lineTo(x + bx + 18, y + by - 4); g.fill();
    g.beginPath(); g.arc(x + bx + 14, y + by - 11, 1.8, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath(); g.ellipse(x + bx - 2, y + by - 1, 9, 6, -0.5, 0, 7); g.fill();
    g.strokeStyle = col; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x + bx - 13, y + by + 3); g.lineTo(x + bx - 26, y + by + 12); g.stroke();
  }
  g.restore();
  text(g, '“Three birds, in order.”', x + w / 2, y + h + 16, 13, 'rgba(243,233,210,0.8)', 'center', 'italic');
}

function drawClock(g, S, t) {
  const cx = 1068, cy = 168, r = 62;
  glow(g, cx, cy, 120, '#d9a441', 0.12);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath(); g.arc(cx + 6, cy + 8, r + 8, 0, 7); g.fill();
  g.fillStyle = grad(g, cx - r, cy - r, cx + r, cy + r, [[0, '#6b4a26'], [1, '#3d2a14']]);
  g.beginPath(); g.arc(cx, cy, r + 8, 0, 7); g.fill();
  g.fillStyle = '#efe3c2';
  g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = '#8a6420'; g.lineWidth = 3;
  g.beginPath(); g.arc(cx, cy, r - 4, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const big = i % 3 === 0;
    g.strokeStyle = '#3a2c14'; g.lineWidth = big ? 4 : 2;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * (r - (big ? 16 : 11)), cy - Math.cos(a) * (r - (big ? 16 : 11)));
    g.lineTo(cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6));
    g.stroke();
    if (big) text(g, String(i === 0 ? 12 : i), cx + Math.sin(a) * (r - 28), cy - Math.cos(a) * (r - 28), 17, '#3a2c14', 'center', '700');
  }
  // stopped at 4:20 until the gear goes in; then it runs to 9:35 and holds
  const fixed = S.clockFixed;
  const hour = fixed ? 9 + 35 / 60 : 4 + 20 / 60;
  const min = fixed ? 35 : 20;
  const ha = (hour % 12) / 12 * Math.PI * 2;
  const ma = min / 60 * Math.PI * 2;
  g.strokeStyle = '#241a0c'; g.lineCap = 'round';
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * 32, cy - Math.cos(ha) * 32); g.stroke();
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * 47, cy - Math.cos(ma) * 47); g.stroke();
  if (fixed) {
    const sa = (t % 60) / 60 * Math.PI * 2;
    g.strokeStyle = CRIMSON; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(sa) * 50, cy - Math.cos(sa) * 50); g.stroke();
  }
  g.fillStyle = GOLD; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
  if (!fixed) {
    // the empty gear socket, visible under the face
    g.fillStyle = '#17110a'; g.beginPath(); g.arc(cx, cy + r + 26, 15, 0, 7); g.fill();
    g.strokeStyle = 'rgba(217,164,65,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy + r + 26, 15, 0, 7); g.stroke();
    text(g, 'a gear is missing', cx, cy + r + 52, 12, 'rgba(243,233,210,0.75)', 'center', 'italic');
  } else {
    drawGear(g, cx, cy + r + 26, 14, t * 1.6, GOLD);
    text(g, '9:35 — it runs again', cx, cy + r + 52, 13, '#ffe9a8', 'center', '700');
  }
}

function drawDesk(g, S, t) {
  const x = 566, y = 408, w = 216, h = 140;
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x + 8, y + 16, w, h - 8);
  g.fillStyle = grad(g, x, y, x, y + h, [[0, '#5d4128'], [1, '#3a2814']]);
  rr(g, x, y + 26, w, h - 26, 5); g.fill();
  g.fillStyle = '#6e4e2e'; rr(g, x - 8, y + 16, w + 16, 18, 5); g.fill();
  g.fillStyle = 'rgba(255,220,160,0.16)'; g.fillRect(x - 8, y + 16, w + 16, 3);
  // drawer front
  const open = S.drawerOpen;
  g.fillStyle = open ? '#171006' : '#4a3420';
  rr(g, x + 22, y + 48, 118, 52, 4); g.fill();
  g.strokeStyle = open ? GOLD : 'rgba(0,0,0,0.6)'; g.lineWidth = 2;
  rr(g, x + 22, y + 48, 118, 52, 4); g.stroke();
  if (open && !S.gotNote) {
    g.save(); g.translate(x + 81, y + 74); g.rotate(-0.08);
    g.fillStyle = '#efe3c2'; g.fillRect(-30, -17, 60, 34);
    g.strokeStyle = 'rgba(90,70,40,0.8)'; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-22, -8 + i * 9); g.lineTo(22, -8 + i * 9); g.stroke(); }
    g.restore();
  }
  g.fillStyle = GOLD; g.beginPath(); g.arc(x + 81, y + 92, 6, 0, 7); g.fill();
  if (!open) { g.fillStyle = '#241a0c'; g.beginPath(); g.arc(x + 81, y + 92, 2.6, 0, 7); g.fill(); }
  // kneehole + legs
  g.fillStyle = '#241708'; g.fillRect(x + 152, y + 48, 48, 84);
  g.fillStyle = '#33220f'; g.fillRect(x + 12, y + 118, 14, 30); g.fillRect(x + w - 26, y + 118, 14, 30);
  // papers, inkwell, spectacles on top
  g.save(); g.translate(x + 58, y + 8); g.rotate(-0.12);
  g.fillStyle = '#e9dcba'; g.fillRect(-34, -10, 68, 22);
  g.strokeStyle = 'rgba(90,70,40,0.75)'; g.lineWidth = 1.6;
  for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-26, -3 + i * 8); g.lineTo(24, -3 + i * 8); g.stroke(); }
  g.restore();
  g.fillStyle = '#1c2438'; rr(g, x + 104, y - 4, 18, 20, 3); g.fill();
  g.fillStyle = '#0c0f18'; g.beginPath(); g.ellipse(x + 113, y - 4, 8, 3.4, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(217,164,65,0.9)'; g.lineWidth = 2;
  g.beginPath(); g.arc(x + 140, y + 8, 9, 0, 7); g.stroke();
  g.beginPath(); g.arc(x + 160, y + 8, 9, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(x + 149, y + 8); g.lineTo(x + 151, y + 8); g.stroke();
  // oil lamp with a living flame
  const lx = x + 190, ly = y + 16;
  glow(g, lx, ly - 34, 150, '#ffb84d', 0.34 + 0.05 * Math.sin(t * 7));
  g.fillStyle = '#7a5518';
  poly(g, [[lx - 16, ly], [lx + 16, ly], [lx + 9, ly - 12], [lx - 9, ly - 12]]); g.fill();
  g.fillRect(lx - 3, ly - 26, 6, 15);
  const flick = Math.sin(t * 11) * 2.2;
  g.fillStyle = '#ffd98a';
  g.beginPath(); g.ellipse(lx + flick * 0.4, ly - 38, 6.5, 13 + flick, flick * 0.04, 0, 7); g.fill();
  g.fillStyle = '#fff3cf';
  g.beginPath(); g.ellipse(lx + flick * 0.4, ly - 34, 3, 7, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(220,235,255,0.4)'; g.lineWidth = 2;
  poly(g, [[lx - 10, ly - 14], [lx - 7, ly - 58], [lx + 7, ly - 58], [lx + 10, ly - 14]]); g.stroke();
}

function drawPlant(g, S) {
  const x = 196, y = 548;
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.beginPath(); g.ellipse(x, y + 8, 52, 10, 0, 0, 7); g.fill();
  // leaves
  const greens = ['#2f6b46', '#3d8557', '#27593a', '#4a9a64'];
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI / 2 + (i - 6) * 0.24;
    const len = 74 + (i % 4) * 22;
    const tipX = x + Math.cos(a) * len, tipY = y - 52 + Math.sin(a) * len * 0.92;
    g.strokeStyle = greens[i % 4]; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 48);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y - 52 + Math.sin(a) * len * 0.62, tipX, tipY + 16);
    g.stroke();
    g.fillStyle = greens[(i + 1) % 4];
    g.beginPath(); g.ellipse(tipX, tipY + 14, 13, 6.5, a + 0.7, 0, 7); g.fill();
  }
  // terracotta pot
  g.fillStyle = grad(g, x - 40, y - 60, x + 40, y, [[0, '#a85a38'], [1, '#7c3f24']]);
  poly(g, [[x - 40, y - 58], [x + 40, y - 58], [x + 30, y], [x - 30, y]]); g.fill();
  g.fillStyle = '#bd6a42'; rr(g, x - 46, y - 70, 92, 16, 4); g.fill();
  g.fillStyle = '#2c1c10'; g.beginPath(); g.ellipse(x, y - 62, 38, 7, 0, 0, 7); g.fill();
  if (!S.gotSmallKey) {
    // a small brass key glints in the soil
    glow(g, x + 20, y - 64, 26, '#ffd98a', 0.5);
    drawKeyIcon(g, x + 20, y - 64, 13, '#ffd98a', -0.5);
  }
}

export function drawKeyIcon(g, cx, cy, r, color, rot = 0) {
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = r * 0.3; g.lineCap = 'round';
  g.beginPath(); g.arc(-r * 0.55, 0, r * 0.52, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-r * 0.05, 0); g.lineTo(r * 1.25, 0); g.stroke();
  g.beginPath(); g.moveTo(r * 0.85, 0); g.lineTo(r * 0.85, r * 0.6); g.stroke();
  g.beginPath(); g.moveTo(r * 1.25, 0); g.lineTo(r * 1.25, r * 0.48); g.stroke();
  g.restore();
}

function drawSafe(g, S) {
  const x = 1024, y = 424, w = 132, h = 136;
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(x + 8, y + 10, w, h);
  g.fillStyle = grad(g, x, y, x + w, y + h, [[0, '#3c4658'], [0.5, '#2b3342'], [1, '#1e2531']]);
  rr(g, x, y, w, h, 10); g.fill();
  g.strokeStyle = 'rgba(200,215,240,0.35)'; g.lineWidth = 2;
  rr(g, x + 9, y + 9, w - 18, h - 18, 8); g.stroke();
  for (const [rx, ry] of [[x + 18, y + 18], [x + w - 18, y + 18], [x + 18, y + h - 18], [x + w - 18, y + h - 18]]) {
    g.fillStyle = '#8fa0b8'; g.beginPath(); g.arc(rx, ry, 4, 0, 7); g.fill();
  }
  if (S.safeOpen) {
    g.fillStyle = '#0d1119'; rr(g, x + 16, y + 16, w - 32, h - 32, 6); g.fill();
    if (!S.gotIronKey) {
      glow(g, x + w / 2, y + 66, 52, '#cfe0ff', 0.35);
      drawKeyIcon(g, x + w / 2, y + 66, 24, '#d7e2f2', 0.35);
    }
    text(g, 'OPEN', x + w / 2, y + h - 26, 13, '#9fe8b0', 'center', '700');
  } else {
    // combination dial
    const cx = x + w / 2, cy = y + 58;
    g.fillStyle = '#171d29'; g.beginPath(); g.arc(cx, cy, 37, 0, 7); g.fill();
    g.strokeStyle = '#9fb2cc'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(cx, cy, 37, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      g.strokeStyle = 'rgba(220,232,255,0.8)'; g.lineWidth = i % 3 === 0 ? 3 : 1.6;
      g.beginPath();
      g.moveTo(cx + Math.sin(a) * 29, cy - Math.cos(a) * 29);
      g.lineTo(cx + Math.sin(a) * 35, cy - Math.cos(a) * 35);
      g.stroke();
    }
    const da = (S.safeDial / 60) * Math.PI * 2;
    g.strokeStyle = GOLD; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(da) * 27, cy - Math.cos(da) * 27); g.stroke();
    g.fillStyle = GOLD; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
    text(g, String(S.safeDial).padStart(2, '0'), cx, y + 112, 17, '#ffe9a8', 'center', '700', 'ui-monospace, monospace');
    // handle
    g.strokeStyle = '#9fb2cc'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x + w - 26, y + 44); g.lineTo(x + w - 26, y + 76); g.stroke();
  }
  text(g, 'SAFE', x + w / 2, y - 14, 13, 'rgba(243,233,210,0.75)');
}

function lockPlaque(g, x, y, label, open) {
  g.fillStyle = open ? 'rgba(38,92,52,0.92)' : 'rgba(24,20,32,0.88)';
  rr(g, x, y, 138, 24, 6); g.fill();
  g.strokeStyle = open ? '#7ddc94' : 'rgba(217,164,65,0.65)'; g.lineWidth = 1.6;
  rr(g, x, y, 138, 24, 6); g.stroke();
  g.fillStyle = open ? '#b8f4c6' : '#f3e9d2';
  g.beginPath(); g.arc(x + 15, y + 12, 5.5, 0, 7); g.fill();
  text(g, label, x + 78, y + 12.5, 11.5, open ? '#d8ffe0' : INK, 'center', '700');
}

function drawDoor(g, S, t) {
  const x = 806, y = 118, w = 196, h = 442;
  const openAmt = S.escaped ? 1 : (S.doorAnim || 0);
  // frame + dawn light behind an open door
  g.fillStyle = '#241708'; rr(g, x - 14, y - 14, w + 28, h + 14, 8); g.fill();
  if (openAmt > 0) {
    const lg = grad(g, x, y, x, y + h, [[0, '#ffe6b0'], [0.55, '#ffb877'], [1, '#e8875a']]);
    g.fillStyle = lg; g.fillRect(x, y, w, h);
    g.fillStyle = '#fff6da'; g.beginPath(); g.arc(x + w * 0.62, y + 120, 34, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,60,40,0.55)';
    poly(g, [[x, y + h], [x, y + 330], [x + 70, y + 288], [x + 130, y + 330], [x + w, y + 300], [x + w, y + h]]); g.fill();
    glow(g, x + w / 2, y + 180, 300, '#ffcf8a', 0.4 * openAmt);
  }
  // the door leaf itself, swinging toward the viewer-left as it opens
  const squeeze = 1 - openAmt * 0.82;
  g.save();
  g.translate(x, 0); g.scale(squeeze, 1); g.translate(-x, 0);
  g.fillStyle = grad(g, x, y, x + w, y, [[0, '#5a3d22'], [0.5, '#6e4c2a'], [1, '#4a3018']]);
  g.fillRect(x, y, w, h);
  // wood grain
  g.strokeStyle = 'rgba(30,18,6,0.35)'; g.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    const gx = x + 16 + i * 21;
    g.beginPath(); g.moveTo(gx, y + 6);
    g.bezierCurveTo(gx + 5, y + 140, gx - 5, y + 300, gx + 3, y + h - 6);
    g.stroke();
  }
  // recessed panels
  for (const py of [y + 118, y + 252]) {
    g.fillStyle = 'rgba(0,0,0,0.28)'; rr(g, x + 26, py, w - 52, 112, 6); g.fill();
    g.strokeStyle = 'rgba(255,220,160,0.22)'; g.lineWidth = 2;
    rr(g, x + 26, py, w - 52, 112, 6); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,0.4)';
    rr(g, x + 38, py + 12, w - 76, 88, 5); g.stroke();
  }
  // iron bands
  g.fillStyle = '#23262e';
  g.fillRect(x, y + 96, w, 16); g.fillRect(x, y + h - 60, w, 16);
  g.fillStyle = '#4a505e';
  for (let i = 0; i < 6; i++) {
    g.beginPath(); g.arc(x + 18 + i * 33, y + 104, 3.6, 0, 7); g.fill();
    g.beginPath(); g.arc(x + 18 + i * 33, y + h - 52, 3.6, 0, 7); g.fill();
  }
  if (openAmt < 0.5) {
    // LOCK 2 — three symbol dials across the top of the door
    S.dials.forEach((sym, i) => {
      const cx = x + 48 + i * 52, cy = y + 52;
      g.fillStyle = '#171d29'; g.beginPath(); g.arc(cx, cy, 23, 0, 7); g.fill();
      g.strokeStyle = S.dialSolved ? '#7ddc94' : GOLD; g.lineWidth = 2.6;
      g.beginPath(); g.arc(cx, cy, 23, 0, 7); g.stroke();
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        g.strokeStyle = 'rgba(220,232,255,0.5)'; g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(cx + Math.sin(a) * 18, cy - Math.cos(a) * 18);
        g.lineTo(cx + Math.sin(a) * 21.5, cy - Math.cos(a) * 21.5);
        g.stroke();
      }
      drawSymbol(g, sym, cx, cy, 12, S.dialSolved ? '#b8f4c6' : '#ffe9a8');
    });
    // LOCK 3 — the great keyhole, centre
    const kx = x + w / 2, ky = y + 214;
    g.fillStyle = '#2b2f38'; g.beginPath(); g.arc(kx, ky, 30, 0, 7); g.fill();
    g.strokeStyle = S.keyUsed ? '#7ddc94' : '#9fb2cc'; g.lineWidth = 3;
    g.beginPath(); g.arc(kx, ky, 30, 0, 7); g.stroke();
    g.fillStyle = '#0a0c10';
    g.beginPath(); g.arc(kx, ky - 6, 9, 0, 7); g.fill();
    poly(g, [[kx - 6, ky], [kx + 6, ky], [kx + 9, ky + 20], [kx - 9, ky + 20]]); g.fill();
    if (S.keyUsed) drawKeyIcon(g, kx + 26, ky + 2, 20, '#d7e2f2', 0);
    // handle ring
    g.strokeStyle = '#8fa0b8'; g.lineWidth = 5;
    g.beginPath(); g.arc(x + w - 30, y + 214, 17, 0, 7); g.stroke();
    g.fillStyle = '#2b2f38'; g.beginPath(); g.arc(x + w - 30, y + 196, 8, 0, 7); g.fill();
  }
  g.restore();
  // LOCK 1 — keypad on the wall beside the door
  const px = 752, py = 236;
  g.fillStyle = 'rgba(0,0,0,0.45)'; rr(g, px + 4, py + 5, 46, 96, 7); g.fill();
  g.fillStyle = grad(g, px, py, px + 46, py + 96, [[0, '#39435a'], [1, '#232b3d']]);
  rr(g, px, py, 46, 96, 7); g.fill();
  g.strokeStyle = S.keypadOpen ? '#7ddc94' : 'rgba(200,215,240,0.5)'; g.lineWidth = 2;
  rr(g, px, py, 46, 96, 7); g.stroke();
  g.fillStyle = S.keypadOpen ? '#12351f' : '#0d2b1e';
  rr(g, px + 6, py + 7, 34, 17, 3); g.fill();
  text(g, S.keypadOpen ? 'OPEN' : (S.keypadEntry || '····').padEnd(4, '·'),
    px + 23, py + 16, 12, S.keypadOpen ? '#7ddc94' : '#8ff0b3', 'center', '700', 'ui-monospace, monospace');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const bx = px + 7 + c * 12, by = py + 31 + r * 15.5;
    g.fillStyle = '#171d29'; rr(g, bx, by, 10, 12, 2.5); g.fill();
    g.fillStyle = 'rgba(230,240,255,0.85)';
    g.beginPath(); g.arc(bx + 5, by + 6, 1.7, 0, 7); g.fill();
  }
  // plaques naming the three locks, in plain sight
  lockPlaque(g, 772, 78, 'LOCK 1 · KEYPAD', S.keypadOpen);
  lockPlaque(g, 918, 78, 'LOCK 2 · DIALS', S.dialSolved);
  lockPlaque(g, 862, 572, 'LOCK 3 · IRON KEY', S.keyUsed);
  text(g, 'THE DOOR', x + w / 2, y - 30, 13, 'rgba(243,233,210,0.0)');
}

export function drawRoom(g, S, t) {
  drawWallsAndFloor(g, t);
  drawWindow(g, t);
  drawBookshelf(g, S);
  drawPainting(g, S);
  drawClock(g, S, t);
  drawDesk(g, S, t);
  drawPlant(g, S);
  drawSafe(g, S);
  drawDoor(g, S, t);
  // gentle vignette to seat the room in the dark
  const vg = g.createRadialGradient(640, 350, 380, 640, 360, 860);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(4,6,14,0.55)');
  g.fillStyle = vg; g.fillRect(0, 48, 1280, 608);
}
