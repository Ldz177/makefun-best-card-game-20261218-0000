// Emberfall Codex — synthesized sound: WebAudio oscillators only, no audio files.
// Card snaps, hits, freezes, combos and a slow ember-crackle ambience loop.

let ctx = null;
let muted = false;
let ambienceTimer = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  deal() { noiseBurst(0.09, 0.05); tone(520, 0.07, 'triangle', 0.05, 760); },
  play() { tone(392, 0.12, 'triangle', 0.1); tone(587, 0.16, 'triangle', 0.1, null, 0.07); },
  spell() { tone(880, 0.3, 'sine', 0.09, 1760); noiseBurst(0.18, 0.04, 0.05); },
  attack() { noiseBurst(0.14, 0.13); tone(160, 0.18, 'sawtooth', 0.08, 70); },
  hurt() { tone(220, 0.16, 'square', 0.06, 110); },
  freeze() { tone(1560, 0.35, 'sine', 0.08, 2340); tone(2093, 0.3, 'sine', 0.05, 2637, 0.08); },
  combo() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.1, null, i * 0.07)); },
  turn() { tone(659, 0.14, 'triangle', 0.08); tone(880, 0.2, 'triangle', 0.08, null, 0.1); },
  victory() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.13)); },
  defeat() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.4, 'sine', 0.1, null, i * 0.2)); },
  click() { tone(700, 0.05, 'triangle', 0.05); },
};

export function startAmbience() {
  if (ambienceTimer || muted) return;
  const crackle = () => {
    if (Math.random() < 0.75) noiseBurst(0.03 + Math.random() * 0.05, 0.012);
    if (Math.random() < 0.16) tone(196 + Math.random() * 98, 1.6, 'sine', 0.016);
    ambienceTimer = setTimeout(crackle, 240 + Math.random() * 700);
  };
  crackle();
}

export function toggleMute() {
  muted = !muted;
  if (muted && ambienceTimer) { clearTimeout(ambienceTimer); ambienceTimer = null; }
  if (!muted) startAmbience();
  return muted;
}

export function isMuted() { return muted; }
