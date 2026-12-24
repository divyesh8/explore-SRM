/**
 * Lightweight Web Audio procedural Chennai campus soundscape (Section 12).
 * Zero external audio file dependencies — synthesizes gentle tropical breeze
 * and periodic distant bird calls, respecting settings.masterVolume & pause state.
 */
class CampusAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private started = false;
  private birdTimer: number | null = null;
  private targetVolume = 0.7;
  private active = false;

  start() {
    if (this.started || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0;
      master.connect(ctx.destination);

      // Gentle filtered tropical breeze (pink-ish noise through warm lowpass filter)
      const bufSize = ctx.sampleRate * 3;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2) * 0.14;
      }
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 390;

      const breezeGain = ctx.createGain();
      breezeGain.gain.value = 0.055;

      src.connect(filter);
      filter.connect(breezeGain);
      breezeGain.connect(master);
      src.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.started = true;
      this.scheduleBird();
      this.syncGain();
    } catch {
      // Ignore if browser blocks audio before gesture
    }
  }

  private scheduleBird() {
    if (this.birdTimer) window.clearTimeout(this.birdTimer);
    this.birdTimer = window.setTimeout(() => {
      if (this.active && this.ctx && this.masterGain && this.ctx.state === 'running' && this.targetVolume > 0.02) {
        this.playChirp();
      }
      this.scheduleBird();
    }, 5200 + Math.random() * 6800);
  }

  private playChirp() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const baseFreq = 1850 + Math.random() * 1100;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.22);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.018, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  setState(active: boolean, volume: number) {
    this.active = active;
    this.targetVolume = Math.max(0, Math.min(1, volume));
    if (active && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.syncGain();
  }

  private syncGain() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.active ? this.targetVolume : 0;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  stop() {
    this.active = false;
    this.syncGain();
  }
}

export const ambientAudio = new CampusAmbientAudio();
