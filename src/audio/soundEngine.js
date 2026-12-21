// Hybrid Web Audio API Engine:
// Exact /sounds/firework_explode3.mp3 for Skyshots + Click-and-Hold Charge Hum + Whistle

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.burstBuffer = null;
    this.burstLoading = false;
    this.muted = false;
    this.chargeNodes = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this._createNoiseBuffer(2.0);
      this._loadBurstSample();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.burstBuffer && !this.burstLoading) {
      this._loadBurstSample();
    }
  }

  async _loadBurstSample() {
    if (!this.ctx || this.burstLoading || this.burstBuffer) return;
    this.burstLoading = true;
    try {
      const res = await fetch('/sounds/firework_explode3.mp3');
      if (!res.ok) throw new Error('Audio file not found');
      const arrayBuffer = await res.arrayBuffer();
      this.burstBuffer = await this.ctx.decodeAudioData(arrayBuffer);
    } catch {
      this.burstBuffer = null;
    } finally {
      this.burstLoading = false;
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.muted) this.stopCharge();
  }

  _createNoiseBuffer(durationSec) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _createPanner(pan = 0) {
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      panner.connect(this.ctx.destination);
      return panner;
    }
    return this.ctx.destination;
  }

  // Soft rising magical shimmer tone while user clicks & holds in sky
  startCharge(pan = 0) {
    if (this.muted) return;
    this.unlock();
    this.stopCharge();

    const now = this.ctx.currentTime;
    const dest = this._createPanner(pan);

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 1.45);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(480, now);
    osc2.frequency.exponentialRampToValueAtTime(1080, now + 1.45);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.25);
    gain.gain.linearRampToValueAtTime(0.095, now + 1.45);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc2.start(now);
    this.chargeNodes = { osc, osc2, gain };
  }

  stopCharge() {
    if (!this.chargeNodes || !this.ctx) return;
    const { osc, osc2, gain } = this.chargeNodes;
    const now = this.ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0.0001, now, 0.03);
      osc.stop(now + 0.1);
      osc2.stop(now + 0.1);
    } catch {
      // Ignore already-stopped oscillator
    }
    this.chargeNodes = null;
  }

  // Rising skyshot rocket whistle
  playLaunch(pan = 0, duration = 0.54) {
    if (this.muted) return;
    this.unlock();
    const now = this.ctx.currentTime;
    const dest = this._createPanner(pan);

    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    const startFreq = 460 + Math.random() * 140;
    const endFreq = 1550 + Math.random() * 420;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.065, now + 0.07);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(oscGain);
    oscGain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + duration);
    filter.Q.value = 2.0;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.05, now + 0.06);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(dest);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  // Exact firework_explode3.mp3 burst (with fallback)
  playBurst(pan = 0, power = 1.0) {
    if (this.muted) return;
    this.unlock();
    const now = this.ctx.currentTime;
    const dest = this._createPanner(pan);

    if (this.burstBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.burstBuffer;
      src.playbackRate.value = Math.max(0.82, 1.02 - (power - 1.0) * 0.25 + (Math.random() - 0.5) * 0.1);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(Math.min(1.0, 0.85 * power), now);

      src.connect(gain);
      gain.connect(dest);
      src.start(now);
      return;
    }

    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(125 + Math.random() * 25, now);
    subOsc.frequency.exponentialRampToValueAtTime(34, now + 0.36);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(Math.min(0.45, 0.32 * power), now + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

    subOsc.connect(subGain);
    subGain.connect(dest);
    subOsc.start(now);
    subOsc.stop(now + 0.48);

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400 * power, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.82);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(Math.min(0.42, 0.28 * power), now + 0.01);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    noise.connect(lp);
    lp.connect(nGain);
    nGain.connect(dest);
    noise.start(now, Math.random() * 0.5, 0.92);
  }

  playCrackle(pan = 0, count = 16) {
    if (this.muted || this.burstBuffer) return;
    this.unlock();
    const now = this.ctx.currentTime;
    const dest = this._createPanner(pan);

    for (let i = 0; i < count; i++) {
      const startTime = now + 0.08 + Math.random() * 0.72;
      const pop = this.ctx.createBufferSource();
      pop.buffer = this.noiseBuffer;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 2600 + Math.random() * 2800;
      hp.Q.value = 3.0;

      const g = this.ctx.createGain();
      const peak = 0.05 + Math.random() * 0.08;
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.032);

      pop.connect(hp);
      hp.connect(g);
      g.connect(dest);
      pop.start(startTime, Math.random() * 1.2, 0.04);
    }
  }

  playUiClick() {
    if (this.muted) return;
    this.unlock();
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }
}

export const soundEngine = new SoundEngine();