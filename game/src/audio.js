// Sprout Hollow — sound, made only from the Web Audio API: short beeps and
// chirps, no audio files and no network. Each game event gets its own small
// tune so planting, watering and harvesting answer at once.
export function makeAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  return {
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    play(event) {
      if (event === 'plant') { tone(420, 0.12, 'sine'); tone(560, 0.12, 'sine', 0.1, 0.07); }
      else if (event === 'water') { tone(300, 0.2, 'sine', 0.1); tone(240, 0.25, 'sine', 0.09, 0.08); }
      else if (event === 'harvest') { tone(660, 0.1, 'triangle'); tone(880, 0.14, 'triangle', 0.11, 0.08); tone(990, 0.16, 'triangle', 0.1, 0.16); }
      else if (event === 'pest') { tone(180, 0.15, 'square', 0.06); }
      else if (event === 'buy') { tone(520, 0.1, 'sine'); tone(700, 0.12, 'sine', 0.1, 0.06); }
      else if (event === 'day') { tone(392, 0.15, 'sine'); tone(523, 0.2, 'sine', 0.1, 0.12); }
      else if (event === 'error') { tone(140, 0.15, 'square', 0.05); }
    },
  };
}
