// Suara WebAudio ARUNIKA: dengung mesin, bunyi scan, mining dan alarm badai.
// Semua suara disintesis — tanpa file audio, tanpa network.

let audioCtx = null;
let engineOsc = null;
let engineGain = null;

export function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return;
  }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    engineOsc = audioCtx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 55;
    engineGain = audioCtx.createGain();
    engineGain.gain.value = 0;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    engineOsc.connect(filter);
    filter.connect(engineGain);
    engineGain.connect(audioCtx.destination);
    engineOsc.start();
  } catch {
    audioCtx = null;
  }
}

export function setEngineSound(speed, thrusting) {
  if (!audioCtx || !engineGain || !engineOsc) return;
  const target = thrusting ? 0.05 : Math.min(0.03, speed / 6000);
  engineGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.1);
  engineOsc.frequency.setTargetAtTime(50 + speed * 0.12, audioCtx.currentTime, 0.1);
}

export function beep(freq, dur = 0.12, type = 'sine', vol = 0.08) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

export function scanBeep() {
  beep(880, 0.1);
  setTimeout(() => beep(1320, 0.16), 110);
}

export function mineBeep() {
  beep(220, 0.08, 'square', 0.05);
  setTimeout(() => beep(330, 0.1, 'square', 0.05), 90);
}

export function stormAlarm() {
  beep(440, 0.25, 'sawtooth', 0.06);
  setTimeout(() => beep(330, 0.25, 'sawtooth', 0.06), 260);
}

export function winFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.3), i * 150));
}
