/**
 * Audio espacial 100 % sintetizado con Web Audio API (sin archivos).
 * Apagado por defecto; se crea el AudioContext solo tras un gesto del usuario.
 */
export class SpaceAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.master = null;
    this.fx = null;
  }

  get supported() { return !!(window.AudioContext || window.webkitAudioContext); }

  init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2, 2.6);
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    this.reverb.connect(wet).connect(this.master);

    this.fx = ctx.createGain();
    this.fx.gain.value = 0.9;
    this.fx.connect(this.master);
    this.fx.connect(this.reverb);

    this.buildAmbient();
  }

  impulse(seconds, decay) {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  noiseBuffer(seconds, brown = true) {
    const ctx = this.ctx, len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }

  lfo(freq, depth, target, offset) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.frequency.value = freq;
    g.gain.value = depth;
    o.connect(g).connect(target);
    if (offset !== undefined) target.value = offset;
    o.start();
    return o;
  }

  buildAmbient() {
    const ctx = this.ctx;
    const bus = ctx.createGain();
    bus.gain.value = 0.55;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.7;
    bus.connect(lp);
    lp.connect(this.master);
    lp.connect(this.reverb);
    this.lfo(0.035, 260, lp.frequency, 520);

    const freqs = [55, 82.41, 110, 164.81, 220];
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      o.detune.value = (Math.random() - 0.5) * 12;
      const g = ctx.createGain();
      g.gain.value = 0.0;
      this.lfo(0.02 + i * 0.013, 0.035, g.gain, 0.05 - i * 0.006);
      o.connect(g).connect(bus);
      o.start();
    });

    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = 880;
    const sg = ctx.createGain(); sg.gain.value = 0;
    this.lfo(0.05, 0.012, sg.gain, 0.012);
    this.lfo(0.08, 6, shimmer.detune, 0);
    shimmer.connect(sg).connect(this.reverb);
    shimmer.start();

    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuffer(6, true);
    n.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 0.5;
    const ng = ctx.createGain(); ng.gain.value = 0;
    this.lfo(0.03, 0.05, ng.gain, 0.07);
    n.connect(bp).connect(ng).connect(bus);
    n.start();
  }

  async toggle() {
    if (!this.supported) return false;
    if (!this.ctx) this.init();
    const t = this.ctx.currentTime;
    if (this.enabled) {
      this.enabled = false;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(0, t, 0.35);
      setTimeout(() => { if (!this.enabled && this.ctx) this.ctx.suspend(); }, 1600);
    } else {
      await this.ctx.resume();
      this.enabled = true;
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(0.32, this.ctx.currentTime, 0.9);
    }
    return this.enabled;
  }

  blip(pitch = 1) {
    if (!this.enabled) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1320 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(880 * pitch, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(this.fx);
    o.start(t); o.stop(t + 0.4);
  }

  whoosh(up = true) {
    if (!this.enabled) return;
    const ctx = this.ctx, t = ctx.currentTime, dur = 1.5;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(dur, false);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(up ? 260 : 2600, t);
    bp.frequency.exponentialRampToValueAtTime(up ? 2600 : 240, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp).connect(g).connect(this.fx);
    src.start(t); src.stop(t + dur);
    const sub = ctx.createOscillator(), sg = ctx.createGain();
    sub.frequency.setValueAtTime(up ? 48 : 90, t);
    sub.frequency.exponentialRampToValueAtTime(up ? 96 : 42, t + dur);
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.exponentialRampToValueAtTime(0.12, t + 0.3);
    sg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    sub.connect(sg).connect(this.fx);
    sub.start(t); sub.stop(t + dur);
  }

  shutter() {
    if (!this.enabled) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [0, 0.07].forEach((d, i) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer(0.06, false);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 2200 + i * 1200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, t + d);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.06);
      src.connect(hp).connect(g).connect(this.fx);
      src.start(t + d);
    });
  }
}
