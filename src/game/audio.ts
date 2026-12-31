// Zero-dependency Web Audio API procedural sound engine for Hırtistan Simülatör

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private danceTimer: number | null = null;
  private sirenTimer: number | null = null;

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (!on) {
      this.stopDanceBeat();
      this.stopSiren();
    }
  }

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainLevel, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  public playClick() {
    this.tone(540, 420, 0.06, 'triangle', 0.05);
  }

  public playJump() {
    this.tone(180, 410, 0.14, 'triangle', 0.07);
  }

  public playPunch() {
    this.tone(150, 48, 0.12, 'sawtooth', 0.11);
    this.tone(95, 36, 0.09, 'square', 0.06, 0.02);
  }

  public playShot(kind: 'tabanca' | 'pompali' | 'taramali' = 'tabanca') {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const dur = kind === 'pompali' ? 0.24 : kind === 'taramali' ? 0.08 : 0.14;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = kind === 'pompali' ? 950 : 1900;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(kind === 'pompali' ? 0.2 : 0.13, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.tone(kind === 'pompali' ? 110 : 180, 38, dur * 0.7, 'sawtooth', 0.09);
  }

  public playCash() {
    this.tone(880, 880, 0.08, 'triangle', 0.08, 0);
    this.tone(1174, 1318, 0.16, 'triangle', 0.09, 0.07);
  }

  public playTrick() {
    this.tone(523, 659, 0.1, 'triangle', 0.08, 0);
    this.tone(659, 784, 0.1, 'triangle', 0.08, 0.08);
    this.tone(1046, 1046, 0.2, 'sine', 0.08, 0.16);
  }

  public playWater() {
    this.tone(360, 620, 0.09, 'sine', 0.06, 0);
    this.tone(440, 740, 0.11, 'sine', 0.06, 0.09);
    this.tone(390, 560, 0.09, 'sine', 0.05, 0.19);
  }

  public playEat() {
    this.tone(240, 120, 0.06, 'sawtooth', 0.05, 0);
    this.tone(290, 140, 0.06, 'sawtooth', 0.05, 0.09);
    this.tone(220, 110, 0.06, 'sawtooth', 0.05, 0.18);
  }

  public playLove() {
    this.tone(523, 523, 0.14, 'sine', 0.07, 0);
    this.tone(659, 659, 0.14, 'sine', 0.07, 0.11);
    this.tone(784, 987, 0.28, 'triangle', 0.08, 0.22);
  }

  public playHitPlayer() {
    this.tone(140, 55, 0.16, 'sawtooth', 0.11);
  }

  public playVictory() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => this.tone(n, n, 0.18, 'triangle', 0.08, i * 0.11));
  }

  public startDanceBeat() {
    if (!this.enabled || this.danceTimer !== null) return;
    let step = 0;
    // Playful 9/8-inspired Turkish oyun havası / Cuguli groove
    const melody = [294, 349, 392, 349, 330, 294, 392, 440, 349];
    this.danceTimer = window.setInterval(() => {
      if (!this.enabled) {
        this.stopDanceBeat();
        return;
      }
      const isKick = step % 4 === 0 || step % 4 === 2;
      if (isKick) this.tone(110, 48, 0.12, 'sine', 0.07);
      else this.tone(420, 260, 0.05, 'triangle', 0.035);
      const note = melody[step % melody.length];
      this.tone(note, note * 1.01, 0.13, 'triangle', 0.045);
      step++;
    }, 220);
  }

  public stopDanceBeat() {
    if (this.danceTimer !== null) {
      window.clearInterval(this.danceTimer);
      this.danceTimer = null;
    }
  }

  public startSiren() {
    if (!this.enabled || this.sirenTimer !== null) return;
    let high = false;
    this.sirenTimer = window.setInterval(() => {
      if (!this.enabled) {
        this.stopSiren();
        return;
      }
      high = !high;
      this.tone(high ? 680 : 500, high ? 500 : 680, 0.42, 'sine', 0.025);
    }, 480);
  }

  public stopSiren() {
    if (this.sirenTimer !== null) {
      window.clearInterval(this.sirenTimer);
      this.sirenTimer = null;
    }
  }

  public dispose() {
    this.stopDanceBeat();
    this.stopSiren();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
