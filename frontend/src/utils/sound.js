class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.sfxMuted = false;
    this.bgmMuted = true;
    this.bgmInterval = null;
    this.step = 0;
  }

  _ensureCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq = 440, duration = 0.1, type = 'square', volume = 0.08) {
    if (this.sfxMuted) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playClick() {
    this.playTone(620, 0.06, 'triangle', 0.07);
  }

  playHit() {
    this.playTone(880, 0.09, 'sine', 0.1);
    setTimeout(() => this.playTone(1174, 0.1, 'sine', 0.08), 50);
  }

  playMiss() {
    this.playTone(190, 0.18, 'sawtooth', 0.09);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.18, 'triangle', 0.1), idx * 90);
    });
  }

  playLose() {
    const notes = [330, 293.66, 246.94];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.22, 'sawtooth', 0.07), idx * 120);
    });
  }

  setSfxMuted(muted) {
    this.sfxMuted = muted;
  }

  setBgmMuted(muted) {
    this.bgmMuted = muted;
    if (muted) {
      if (this.bgmInterval) {
        clearInterval(this.bgmInterval);
        this.bgmInterval = null;
      }
    } else {
      this._startBgm();
    }
  }

  _startBgm() {
    if (this.bgmInterval) return;
    const bassline = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    this.bgmInterval = setInterval(() => {
      if (this.bgmMuted) return;
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const freq = bassline[this.step % bassline.length];
      this.step += 1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    }, 240);
  }
}

export const arcadeAudio = new ArcadeAudio();
