// Procedural WebAudio sounds for Meridian Lock: no audio files, everything is
// synthesised from oscillators and filtered noise. The context is created on
// the first user gesture so the browser never blocks it.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.08, freq = 900, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.05, 'triangle', 0.05); },
  examine() { tone(440, 0.09, 'sine', 0.05); tone(554, 0.1, 'sine', 0.04, 0.06); },
  pickup() { tone(784, 0.1, 'triangle', 0.09); tone(1175, 0.16, 'triangle', 0.08, 0.07); },
  keyTurn() { noise(0.08, 0.1, 2400); tone(196, 0.14, 'square', 0.04, 0.05, 147); noise(0.06, 0.12, 1800, 0.14); },
  drawer() { noise(0.28, 0.07, 420); tone(98, 0.25, 'sawtooth', 0.025, 0, 82); },
  screw() { for (let i = 0; i < 4; i++) noise(0.05, 0.06, 3200, i * 0.11); },
  fuseIn() { tone(220, 0.08, 'square', 0.05); tone(880, 0.22, 'sine', 0.07, 0.09); noise(0.12, 0.04, 5200, 0.08); },
  keypadBeep(n) { tone(620 + n * 45, 0.09, 'square', 0.045); },
  dialTick() { noise(0.03, 0.07, 2800); },
  denied() { tone(185, 0.18, 'square', 0.06); tone(147, 0.24, 'square', 0.06, 0.16); },
  lockOpen() {
    noise(0.07, 0.13, 2000);
    tone(523, 0.16, 'triangle', 0.09, 0.05);
    tone(659, 0.16, 'triangle', 0.09, 0.14);
    tone(784, 0.3, 'triangle', 0.1, 0.23);
  },
  chainFall() { for (let i = 0; i < 6; i++) noise(0.06, 0.09, 2600 + i * 350, i * 0.07); },
  crank() { for (let i = 0; i < 5; i++) { noise(0.05, 0.08, 1500, i * 0.13); tone(131, 0.09, 'square', 0.03, i * 0.13); } },
  doorCreak() { tone(92, 0.9, 'sawtooth', 0.035, 0, 164); noise(0.8, 0.03, 600); },
  tick() { noise(0.025, 0.05, 3400); },
  hint() { tone(1047, 0.14, 'sine', 0.06); tone(1568, 0.2, 'sine', 0.05, 0.1); },
  win() {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, i * 0.16));
    noise(0.5, 0.03, 6000, 0.4);
  },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.09, i * 0.22)); },
};
