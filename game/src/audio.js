// audio.js — every sound is synthesised with WebAudio: no files, no network.
// Clicks have weight (short filtered thocks), locks clunk, the keypad beeps,
// the clock ticks softly under everything, and escape gets a small chord.

let ctx = null;
let master = null;
let muted = false;
let tickTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startClockTick();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.25, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// The room's heartbeat: a soft alternating tick, quiet enough to forget.
function startClockTick() {
  let high = false;
  tickTimer = setInterval(() => {
    high = !high;
    noiseBurst(0.03, high ? 2400 : 1900, 0.035);
  }, 1000);
}

export function stopClockTick() {
  if (tickTimer) clearInterval(tickTimer);
  tickTimer = null;
}

export const sfx = {
  click()      { noiseBurst(0.05, 1400, 0.16); tone(320, 0.05, "triangle", 0.06); },
  pickup()     { tone(660, 0.09, "triangle", 0.14); tone(990, 0.12, "triangle", 0.12, null, 0.06); },
  rugFlap()    { noiseBurst(0.22, 500, 0.22); },
  drawer()     { noiseBurst(0.3, 380, 0.2); tone(140, 0.25, "sawtooth", 0.04, 90); },
  keyTurn()    { noiseBurst(0.05, 3000, 0.14); tone(1180, 0.07, "square", 0.05, null, 0.07); noiseBurst(0.06, 2200, 0.16, 0.14); },
  screw()      { tone(520, 0.08, "square", 0.045, 380); tone(460, 0.08, "square", 0.045, 340, 0.1); tone(400, 0.1, "square", 0.05, 300, 0.2); },
  panelOff()   { noiseBurst(0.18, 700, 0.2); tone(210, 0.16, "triangle", 0.1, 130); },
  beep()       { tone(1046, 0.07, "square", 0.07); },
  deny()       { tone(196, 0.16, "square", 0.09); tone(185, 0.2, "square", 0.09, null, 0.13); },
  accept()     { tone(784, 0.1, "triangle", 0.14); tone(1046, 0.14, "triangle", 0.14, null, 0.09); tone(1318, 0.2, "triangle", 0.12, null, 0.18); },
  dialTick()   { noiseBurst(0.035, 2800, 0.13); },
  clunk()      { tone(96, 0.22, "sine", 0.34, 55); noiseBurst(0.09, 900, 0.18); },
  shackle()    { tone(1560, 0.1, "triangle", 0.12); noiseBurst(0.07, 3400, 0.14, 0.05); },
  doorCreak()  { tone(180, 0.9, "sawtooth", 0.05, 260); noiseBurst(0.8, 600, 0.06); },
  lampSwitch() { noiseBurst(0.04, 2000, 0.15); tone(440, 0.05, "triangle", 0.06, null, 0.04); },
  paper()      { noiseBurst(0.16, 3200, 0.07); },
  escape()     { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, "triangle", 0.14, null, i * 0.13)); },
};
