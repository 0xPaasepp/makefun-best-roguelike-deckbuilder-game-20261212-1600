// Synthesized WebAudio: no samples, no network. A low observatory drone
// under paper-and-ink sound effects. Starts on first user input; stays
// silent in screenshot mode.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled || this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startDrone();
  }

  startDrone() {
    const ctx = this.ctx;
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.035;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    for (const freq of [55, 82.4, 110.3]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
    }
    // Slow breathing LFO on the filter, like tide through the stacks.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    filter.connect(this.droneGain);
    this.droneGain.connect(this.master);
  }

  tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    env.gain.setValueAtTime(gain, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env);
    env.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, gain = 0.15, filterFreq = 1200, delay = 0) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const env = ctx.createGain();
    env.gain.value = gain;
    source.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    source.start(t0);
  }

  play(name) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'card': this.noise(0.12, 0.12, 2600); this.tone(660, 0.09, 'triangle', 0.06, 880); break;
      case 'draw': this.noise(0.08, 0.07, 3200); break;
      case 'hit': this.noise(0.16, 0.22, 700); this.tone(150, 0.18, 'sawtooth', 0.12, 60); break;
      case 'bigHit': this.noise(0.3, 0.3, 500); this.tone(90, 0.35, 'sawtooth', 0.2, 40); break;
      case 'block': this.tone(320, 0.14, 'triangle', 0.14, 240); this.noise(0.06, 0.06, 1800); break;
      case 'hurt': this.tone(220, 0.22, 'sawtooth', 0.14, 110); break;
      case 'heal': this.tone(523, 0.25, 'sine', 0.1); this.tone(784, 0.3, 'sine', 0.08, null, 0.1); break;
      case 'gold': this.tone(1320, 0.1, 'triangle', 0.1); this.tone(1760, 0.16, 'triangle', 0.08, null, 0.07); break;
      case 'power': this.tone(392, 0.4, 'sine', 0.12, 587); this.tone(784, 0.4, 'sine', 0.06, null, 0.12); break;
      case 'death': this.tone(330, 0.5, 'triangle', 0.14, 55); this.noise(0.4, 0.12, 400); break;
      case 'select': this.tone(880, 0.06, 'triangle', 0.05); break;
      case 'error': this.tone(160, 0.15, 'square', 0.06, 120); break;
      case 'turn': this.tone(440, 0.12, 'triangle', 0.08, 554); break;
      case 'victory':
        [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.45, 'triangle', 0.12, null, i * 0.13));
        break;
      case 'defeat':
        [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.6, 'sine', 0.12, null, i * 0.2));
        break;
      case 'relic': this.tone(1047, 0.3, 'sine', 0.1); this.tone(1568, 0.4, 'sine', 0.07, null, 0.12); break;
      default: break;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}
