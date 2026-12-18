// Tiny plucked-string tones, no audio files.
let ctx = null;
function tone(freq, dur = 0.16, gain = 0.06) {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* silent table */ }
}
export const sfx = {
  deal: () => tone(392), play: () => tone(523), win: () => { tone(659); setTimeout(() => tone(880), 120); },
  lose: () => tone(262, 0.3), trump: () => tone(784, 0.22, 0.08),
};
