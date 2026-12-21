// audio.js — every sound is synthesised live with WebAudio: no audio files,
// no network. A soft room tone of ticking, clicks with weight, a clock chime
// when the gear goes in, and a low bolt-thunk for each lock that opens.
let ctx = null;
let master = null;
let tickTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  hover() { tone(1400, 0.03, 'sine', 0.015); },
  click() { noiseBurst(0.05, 0.18, 2600); tone(620, 0.06, 'triangle', 0.08); },
  pickup() { tone(740, 0.12, 'sine', 0.16); tone(1108, 0.18, 'sine', 0.14, null, 0.07); },
  paper() { noiseBurst(0.22, 0.12, 5200); },
  drawer() { noiseBurst(0.35, 0.2, 700); tone(140, 0.3, 'sawtooth', 0.05, 90); },
  book() { noiseBurst(0.12, 0.16, 1600); tone(300, 0.1, 'triangle', 0.07); },
  wrong() { tone(196, 0.22, 'square', 0.06); tone(185, 0.3, 'square', 0.06, null, 0.13); },
  keypad() { tone(1180, 0.07, 'sine', 0.14); },
  dialTick() { noiseBurst(0.03, 0.14, 3400); },
  gearIn() { tone(520, 0.14, 'triangle', 0.14); noiseBurst(0.1, 0.15, 2200, 0.05); tone(780, 0.2, 'triangle', 0.12, null, 0.12); },
  chime() { [659, 523, 784, 1046].forEach((f, i) => tone(f, 1.1, 'sine', 0.16, null, i * 0.34)); },
  bolt() { noiseBurst(0.16, 0.34, 500); tone(82, 0.42, 'sine', 0.32, 54); tone(1240, 0.1, 'triangle', 0.1, null, 0.05); },
  safeOpen() { noiseBurst(0.5, 0.22, 600); tone(110, 0.5, 'sawtooth', 0.05, 70); tone(880, 0.25, 'sine', 0.1, null, 0.42); },
  doorCreak() { tone(180, 1.4, 'sawtooth', 0.045, 320); noiseBurst(1.2, 0.06, 900); },
  escape() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 1.4, 'triangle', 0.16, null, i * 0.22)); },
  hint() { tone(1568, 0.35, 'sine', 0.08); },
};

export function startTicking() {
  if (!ctx || tickTimer) return;
  let high = false;
  tickTimer = setInterval(() => {
    high = !high;
    noiseBurst(0.025, 0.05, high ? 4200 : 3000);
  }, 1000);
}
export function stopTicking() {
  if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
}
