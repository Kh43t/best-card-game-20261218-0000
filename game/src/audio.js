// Synthesised WebAudio soundscape: no audio files, everything is oscillators
// and filtered noise. A slow abyssal pad under card snaps and splashes.

let ctx = null;
let master = null;
let padNodes = null;
export let muted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
  return muted;
}

function ensureCtx() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  const ac = ensureCtx(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.14, freq = 900, q = 0.8, delay = 0, slideTo = 0 } = {}) {
  const ac = ensureCtx(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.setValueAtTime(freq, t0); filter.Q.value = q;
  if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  unlock() { ensureCtx(); },
  draw() { noiseBurst(0.14, { gain: 0.07, freq: 2400, q: 1.6, slideTo: 3600 }); },
  playCard(suit) {
    noiseBurst(0.16, { gain: 0.12, freq: 1600, q: 1.1, slideTo: 700 });
    const base = { ember: 330, tide: 392, thorn: 440, star: 523 }[suit] || 392;
    tone(base, 0.22, { type: 'triangle', gain: 0.13 });
    tone(base * 1.5, 0.3, { type: 'sine', gain: 0.09, delay: 0.05 });
  },
  hit(big = false) {
    noiseBurst(big ? 0.4 : 0.22, { gain: big ? 0.3 : 0.2, freq: big ? 320 : 520, q: 0.7, slideTo: 110 });
    tone(big ? 82 : 110, big ? 0.42 : 0.26, { type: 'sine', gain: 0.26, slide: -40 });
  },
  hurt() { tone(196, 0.3, { type: 'sawtooth', gain: 0.07, slide: -90 }); noiseBurst(0.2, { gain: 0.13, freq: 700, slideTo: 240 }); },
  block() { tone(587, 0.18, { type: 'triangle', gain: 0.12 }); tone(880, 0.24, { type: 'sine', gain: 0.08, delay: 0.04 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.34, { type: 'sine', gain: 0.1, delay: i * 0.09 })); },
  resonance() { [659, 880, 1318].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.11, delay: i * 0.06 })); },
  tideTurn(flow) {
    noiseBurst(0.7, { gain: 0.09, freq: flow ? 500 : 1400, q: 0.6, slideTo: flow ? 1500 : 420 });
    tone(flow ? 262 : 349, 0.65, { type: 'sine', gain: 0.07, slide: flow ? 130 : -110 });
  },
  enemyMove() { tone(147, 0.34, { type: 'triangle', gain: 0.13, slide: -36 }); },
  reward() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.42, { type: 'triangle', gain: 0.12, delay: i * 0.1 })); },
  victory() {
    [262, 330, 392, 523, 659, 784, 1046].forEach((f, i) =>
      tone(f, 0.75, { type: 'triangle', gain: 0.14, delay: i * 0.13 }));
    noiseBurst(1.1, { gain: 0.05, freq: 3000, q: 0.5, delay: 0.4 });
  },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.8, { type: 'sine', gain: 0.13, delay: i * 0.24 })); },
  click() { tone(740, 0.07, { type: 'triangle', gain: 0.06 }); },
  denied() { tone(160, 0.16, { type: 'square', gain: 0.045 }); },
};

export function startPad() {
  const ac = ensureCtx(); if (!ac || padNodes) return;
  const gain = ac.createGain(); gain.gain.value = 0.0;
  gain.gain.linearRampToValueAtTime(0.045, ac.currentTime + 2.5);
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 520;
  const oscs = [65.4, 98, 130.8, 196].map((f, i) => {
    const o = ac.createOscillator();
    o.type = i < 2 ? 'sine' : 'triangle';
    o.frequency.value = f;
    o.detune.value = (i - 1.5) * 4;
    o.connect(filter); o.start();
    return o;
  });
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 210;
  lfo.connect(lfoGain).connect(filter.frequency); lfo.start();
  filter.connect(gain).connect(master);
  padNodes = { oscs, lfo, gain };
}
