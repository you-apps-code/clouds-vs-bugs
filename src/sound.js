// Short synthesized cues. Schedule the notes on the audio clock so mute also
// silences tails and notes that have not started yet.
const sound = (() => {
  let context, output, muted = false;
  function enable() {
    try {
      if (!context) {
        context = new AudioContext();
        output = context.createGain();
        output.gain.value = muted ? 0 : 0.65;
        output.connect(context.destination);
      }
      context.resume();
    } catch { /* The game also works without Web Audio. */ }
  }
  function toggle() {
    muted = !muted;
    if (output) output.gain.setTargetAtTime(muted ? 0 : 0.65, context.currentTime, 0.008);
  }
  function note(hz, end, duration, volume, wave = 'sine', delay = 0) {
    const t = context.currentTime + delay;
    const osc = context.createOscillator(), envelope = context.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration);
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(volume, t + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(envelope).connect(output);
    osc.start(t); osc.stop(t + duration);
  }
  function chord(notes, delay) {
    notes.forEach((f, i) => note(f, f, 0.35, 0.115, 'triangle', i * delay));
  }
  function play(event, type) {
    if (!output || muted) return;
    switch (event) {
      case 'start': chord([392, 587, 784], 0.065); break;
      case 'won': chord([392, 494, 587, 784, 988, 1175], 0.09); break;
      case 'lost': chord([392, 330, 294, 196], 0.15); break;
      case 'new': case 'swap':
        note(290, 90, 0.1, 0.13);
        chord({ ray: [587], snow: [988, 1175], wind: [392, 494] }[type], 0.045);
        break;
      case 'merge': chord([587, 784, 1175], 0.06); break;
      case 'zap': note(1050, 130, 0.085, 0.029, 'triangle'); break;
      case 'gust': note(220, 780, 0.34, 0.065); note(260, 880, 0.26, 0.042, 'sine', 0.05); break;
      case 'pop': note(440, 1300, 0.135, 0.09); break;
      case 'deny': note(155, 110, 0.09, 0.08, 'triangle'); break;
      case 'eaten': note(200, 80, 0.17, 0.053, 'sawtooth'); break;
      case 'leak': note(155, 42, 0.48, 0.14, 'triangle'); note(116, 55, 0.38, 0.06, 'sawtooth', 0.08); break;
    }
  }
  return { enable, toggle, play, get muted() { return muted; } };
})();
