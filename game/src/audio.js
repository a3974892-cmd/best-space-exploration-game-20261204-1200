// Farlight Salvage: tiny synthesized sound effects. No audio files are shipped;
// every beep is an oscillator, made only after the player has interacted.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function beep(freq, seconds, kind, gain) {
  const ac = audio();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = kind;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // Sound is garnish; a game with no sound still plays.
  }
}

export const sfx = {
  scanTick() { beep(880, 0.07, 'sine', 0.05); },
  discovered() { beep(523, 0.12, 'triangle', 0.08); setTimeout(() => beep(784, 0.18, 'triangle', 0.08), 110); },
  harvest() { beep(330, 0.09, 'square', 0.05); },
  docked() { beep(392, 0.15, 'sine', 0.06); },
  gateOpen() { beep(262, 0.25, 'triangle', 0.09); setTimeout(() => beep(523, 0.35, 'triangle', 0.09), 180); },
  won() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.3, 'triangle', 0.09), i * 140)); },
};
