// LANTERNLIGHT — audio.js
// Semua suara disintesis WebAudio di tempat — tanpa file suara luar,
// tanpa network. Bunyi: debur ombak (noise terfilter), denting koin,
// lonceng lentera, detak jam, arpeggio kemenangan.

let actx = null;
let master = null;
let waveNodes = null;

export function ensureAudio(muted) {
  if (actx) { if (master) master.gain.value = muted ? 0 : 0.5; return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC();
    master = actx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(actx.destination);
    startWaves();
  } catch { actx = null; }
}

function startWaves() {
  // ombak: noise cokelat pelan lewat lowpass yang berayun — suasana dermaga
  const len = actx.sampleRate * 2;
  const buf = actx.createBuffer(1, len, actx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  const src = actx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filt = actx.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.value = 420;
  const g = actx.createGain(); g.gain.value = 0.05;
  const lfo = actx.createOscillator(); lfo.frequency.value = 0.11;
  const lfoGain = actx.createGain(); lfoGain.gain.value = 0.03;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filt); filt.connect(g); g.connect(master);
  src.start(); lfo.start();
  waveNodes = { src, lfo };
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!actx || !master) return;
  const t0 = actx.currentTime + when;
  const o = actx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const g = actx.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  pickup() { tone(880, 0.12, 'sine', 0.18); tone(1318, 0.18, 'sine', 0.14, 0.07); },
  lantern() {
    // lonceng lentera: nada berlapis naik
    tone(523, 0.5, 'sine', 0.16);
    tone(784, 0.6, 'sine', 0.14, 0.08);
    tone(1046, 0.9, 'sine', 0.12, 0.16);
  },
  denied() { tone(220, 0.18, 'sawtooth', 0.07); tone(185, 0.22, 'sawtooth', 0.06, 0.1); },
  talk() { tone(440 + Math.random() * 80, 0.05, 'triangle', 0.05); },
  dial() { tone(1200, 0.05, 'square', 0.06); tone(900, 0.06, 'square', 0.05, 0.05); },
  oil() { tone(300, 0.4, 'sine', 0.1, 0, 180); },
  tick() { tone(1500, 0.04, 'square', 0.05); },
  win() {
    // arpeggio kemenangan: C – E – G – C tinggi, lalu lonceng
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.7, 'sine', 0.15, i * 0.12));
    tone(1568, 1.4, 'sine', 0.1, 0.7);
  },
  step() { tone(140 + Math.random() * 40, 0.05, 'sine', 0.04); },
};
