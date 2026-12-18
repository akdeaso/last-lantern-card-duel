// Tiny synthesized lantern-room sounds: no audio files, no network.
let ctx = null;
function tone(freq, dur, type = 'sine', gain = 0.06, slide = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; the duel continues silent */ }
}
export const sfx = {
  pick: () => tone(620, 0.08, 'triangle'),
  fuel: () => tone(240, 0.22, 'sawtooth', 0.03, 320),
  strike: () => { tone(180, 0.25, 'square', 0.05, -110); tone(880, 0.12, 'triangle', 0.04); },
  match: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'triangle'), i * 70)),
  win: () => [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle'), i * 130)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'sine'), i * 150)),
};
