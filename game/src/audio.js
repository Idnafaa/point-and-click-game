// Procedural sound for The Lighthouse Keeper's Last Night: every effect is
// synthesised with WebAudio oscillators and filtered noise, so the game needs
// no audio files and stays fully offline. The context is created lazily on the
// first user gesture, which is how browsers want it anyway.

let ctx = null;

function ac() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, freq, when = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const g = a.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  step() { noise(0.05, 0.05, 500); },
  pickup() { tone(520, 0.09, 'sine', 0.12); tone(780, 0.12, 'sine', 0.12, 0.07); },
  error() { tone(160, 0.14, 'square', 0.05); },
  unlock() { tone(300, 0.07, 'square', 0.07); tone(190, 0.1, 'square', 0.07, 0.08); tone(840, 0.14, 'triangle', 0.1, 0.16); },
  pour() { noise(0.7, 0.16, 900); noise(0.7, 0.1, 1400, 0.1); },
  meow() { tone(620, 0.28, 'sawtooth', 0.05, 0, 880); tone(880, 0.2, 'sawtooth', 0.04, 0.3, 540); },
  swing() { noise(0.4, 0.1, 700); tone(220, 0.35, 'sine', 0.06, 0, 330); },
  strike() { noise(0.08, 0.2, 3000); tone(1200, 0.05, 'square', 0.06, 0.02); },
  thunder() { noise(1.4, 0.22, 140); noise(1.0, 0.14, 90, 0.25); },
  door() { noise(0.18, 0.1, 320); tone(140, 0.2, 'triangle', 0.07, 0.02, 90); },
  splash() { noise(0.3, 0.09, 1100); tone(300, 0.2, 'sine', 0.05, 0, 180); },
  lit() {
    tone(392, 0.16, 'triangle', 0.12);
    tone(523, 0.16, 'triangle', 0.12, 0.14);
    tone(659, 0.16, 'triangle', 0.12, 0.28);
    tone(784, 0.34, 'triangle', 0.14, 0.42);
    tone(1046, 0.5, 'sine', 0.1, 0.58);
  },
};
