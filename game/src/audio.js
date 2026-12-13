// Small synthesised sounds (WebAudio, no files): quill scratch on move, a thud on a hit, a
// whiff on a miss, a chord on victory. Silent until the first click allows audio.
let ac = null;

export function unlockAudio() {
  if (!ac) { try { ac = new AudioContext(); } catch { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
}

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!ac) return;
  const t = ac.currentTime;
  const o = ac.createOscillator(); const g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}

function scratch(dur, gain) {
  if (!ac) return;
  const n = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, n, ac.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(); s.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400;
  const g = ac.createGain(); g.gain.value = gain;
  s.connect(f).connect(g).connect(ac.destination); s.start();
}

export const sfx = {
  select: () => tone(660, 0.08, 'triangle', 0.08),
  move: () => scratch(0.18, 0.18),
  hit: () => { tone(140, 0.22, 'square', 0.1, -60); scratch(0.08, 0.2); },
  miss: () => tone(900, 0.25, 'sine', 0.06, -600),
  ability: () => { tone(520, 0.12, 'triangle', 0.08); setTimeout(() => tone(780, 0.16, 'triangle', 0.08), 90); },
  victory: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.09), i * 140)),
  defeat: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'sawtooth', 0.05), i * 220)),
};
