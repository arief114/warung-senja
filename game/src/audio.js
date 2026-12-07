// Tiny WebAudio synth: a chime on pickup, a warm sting on the win, a soft click.
// Everything is guarded: no audio context exists until the first user gesture, and
// a missing/blocked AudioContext never breaks the game.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type, vol, when = 0) {
    const ac = ensure();
    if (!ac) return;
    try {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, ac.currentTime + when);
      g.gain.linearRampToValueAtTime(vol, ac.currentTime + when + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
      o.connect(g).connect(ac.destination);
      o.start(ac.currentTime + when);
      o.stop(ac.currentTime + when + dur + 0.05);
    } catch { /* sound is decoration, never fatal */ }
  }
  return {
    unlock() { ensure(); },
    click() { tone(660, 0.08, 'sine', 0.08); },
    pickup() { tone(880, 0.12, 'sine', 0.12); tone(1318, 0.18, 'sine', 0.1, 0.08); },
    combine() { tone(523, 0.12, 'triangle', 0.12); tone(784, 0.2, 'triangle', 0.12, 0.1); },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, i * 0.13));
    },
    lose() { tone(392, 0.4, 'sine', 0.1); tone(311, 0.6, 'sine', 0.1, 0.3); },
  };
}
