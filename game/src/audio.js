// Tiny WebAudio sound effects for Echo Isles — no audio files, everything is
// synthesised, so the game loads nothing over the network.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Browsers only let audio start after a user gesture; create lazily.
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  tone(freq, at, dur, type = 'sine', vol = 0.12) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.ensure(); this.tone(660, 0, 0.07, 'triangle', 0.05); }
  found() { this.ensure(); this.tone(880, 0, 0.12); this.tone(1318, 0.09, 0.18); }
  wrong() { this.ensure(); this.tone(160, 0, 0.22, 'square', 0.07); }
  hint() { this.ensure(); this.tone(520, 0, 0.1, 'sine', 0.08); this.tone(780, 0.08, 0.12, 'sine', 0.08); }
  clear() {
    this.ensure();
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, i * 0.09, 0.22));
  }
  victory() {
    this.ensure();
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.11, 0.26));
  }
  fail() { this.ensure(); this.tone(392, 0, 0.25, 'triangle', 0.09); this.tone(262, 0.2, 0.4, 'triangle', 0.09); }
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}
