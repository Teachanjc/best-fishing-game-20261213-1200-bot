export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur, type, vol, slideTo) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  noise(dur, vol, low) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = low || 900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.2, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
  }
  cast() {
    this.noise(0.25, 0.18, 1400);
    this.tone(320, 0.18, "sine", 0.08, 140);
  }
  splash() {
    this.noise(0.35, 0.25, 700);
  }
  bite() {
    this.tone(880, 0.09, "square", 0.1);
    setTimeout(() => this.tone(1174, 0.12, "square", 0.1), 90);
  }
  hook() {
    this.tone(520, 0.1, "triangle", 0.14, 780);
  }
  snap() {
    this.noise(0.15, 0.3, 2500);
    this.tone(180, 0.25, "sawtooth", 0.12, 60);
  }
  escape() {
    this.tone(420, 0.3, "sine", 0.1, 180);
  }
  catch() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => setTimeout(() => this.tone(n, 0.22, "triangle", 0.12), i * 110));
  }
  coin() {
    this.tone(1320, 0.08, "sine", 0.1);
    setTimeout(() => this.tone(1760, 0.14, "sine", 0.1), 80);
  }
  buy() {
    this.tone(660, 0.1, "triangle", 0.1);
    setTimeout(() => this.tone(990, 0.16, "triangle", 0.1), 100);
  }
}
