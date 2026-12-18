// EMBERWING sound: everything is synthesised with WebAudio at run time —
// card whooshes, dragon roars, shield chimes, resonance chords, a soft
// high-altitude wind loop. No audio files, no network.

let ctx = null;
let master = null;
let muted = false;
let windNodes = null;

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startWind();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() {
  return muted;
}

function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + dur);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0008, start + dur);
  osc.connect(amp).connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.16, from = 1600, to = 300, delay = 0, q = 0.9 } = {}) {
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), start + dur);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0008, start + dur);
  source.connect(filter).connect(amp).connect(master);
  source.start(start);
}

function startWind() {
  if (!ctx || windNodes) return;
  const length = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const amp = ctx.createGain();
  amp.gain.value = 0.055;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(amp.gain);
  source.connect(filter).connect(amp).connect(master);
  source.start();
  lfo.start();
  windNodes = { source, amp };
}

export const sfx = {
  hover() { tone(880, 0.05, { type: 'sine', gain: 0.03 }); },
  click() { tone(620, 0.07, { type: 'triangle', gain: 0.09 }); },
  draw() { noiseBurst(0.16, { gain: 0.07, from: 2400, to: 900 }); },
  playCard() {
    noiseBurst(0.22, { gain: 0.13, from: 900, to: 2600 });
    tone(520, 0.14, { type: 'triangle', gain: 0.08, slideTo: 780 });
  },
  summon() {
    tone(196, 0.34, { type: 'triangle', gain: 0.16, slideTo: 392 });
    tone(294, 0.3, { type: 'sine', gain: 0.1, delay: 0.06 });
    noiseBurst(0.3, { gain: 0.06, from: 500, to: 1800 });
  },
  strike(big = false) {
    noiseBurst(big ? 0.42 : 0.26, { gain: big ? 0.3 : 0.2, from: 2200, to: 160 });
    tone(big ? 92 : 128, big ? 0.42 : 0.28, { type: 'sine', gain: 0.3, slideTo: 46 });
  },
  creatureHit() {
    noiseBurst(0.18, { gain: 0.16, from: 1500, to: 300 });
    tone(210, 0.16, { type: 'square', gain: 0.05, slideTo: 120 });
  },
  shield() {
    tone(784, 0.3, { type: 'sine', gain: 0.1 });
    tone(1175, 0.36, { type: 'sine', gain: 0.08, delay: 0.05 });
    tone(1568, 0.3, { type: 'sine', gain: 0.05, delay: 0.1 });
  },
  heal() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, { type: 'sine', gain: 0.09, delay: i * 0.08 }));
  },
  burn() {
    noiseBurst(0.5, { gain: 0.14, from: 700, to: 2400, q: 0.6 });
    tone(140, 0.4, { type: 'sawtooth', gain: 0.05, slideTo: 90 });
  },
  resonance() {
    [392, 523, 659, 784].forEach((f, i) =>
      tone(f, 0.55, { type: 'triangle', gain: 0.13, delay: i * 0.055 }));
    noiseBurst(0.5, { gain: 0.05, from: 3000, to: 5200 });
  },
  roar() {
    tone(98, 0.85, { type: 'sawtooth', gain: 0.2, slideTo: 58 });
    tone(147, 0.8, { type: 'square', gain: 0.08, slideTo: 82, delay: 0.04 });
    noiseBurst(0.85, { gain: 0.16, from: 420, to: 140, q: 0.5 });
  },
  endTurn() { tone(440, 0.12, { type: 'triangle', gain: 0.08, slideTo: 330 }); },
  denied() { tone(196, 0.16, { type: 'square', gain: 0.06 }); },
  reward() {
    [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.12, delay: i * 0.09 }));
  },
  victory() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      tone(f, 0.55, { type: 'triangle', gain: 0.15, delay: i * 0.14 }));
    noiseBurst(1.1, { gain: 0.05, from: 4000, to: 6000, delay: 0.2 });
  },
  defeat() {
    [392, 349, 311, 233].forEach((f, i) =>
      tone(f, 0.8, { type: 'triangle', gain: 0.14, delay: i * 0.26 }));
    tone(65, 1.6, { type: 'sine', gain: 0.18, delay: 0.5, slideTo: 41 });
  },
};
