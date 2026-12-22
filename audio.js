/* Procedural Web Audio SFX Engine for Avengers vs. Doom: Protocol 6:00 */
(function () {
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.master = null;
      this.noiseBuffer = null;
      this.beatAccum = 0;
      this.beatStep = 0;
    }

    ensure() {
      if (this.muted) return false;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.28;
        this.master.connect(this.ctx.destination);
        this._buildNoise();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    _buildNoise() {
      const len = this.ctx.sampleRate * 0.6;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.master) {
        this.master.gain.value = this.muted ? 0 : 0.28;
      }
      return this.muted;
    }

    _tone({ type = 'triangle', freq = 440, endFreq = null, dur = 0.12, gain = 0.2, delay = 0 }) {
      if (!this.ensure()) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    _noise({ dur = 0.15, gain = 0.18, filterFreq = 1200, filterType = 'bandpass', delay = 0 }) {
      if (!this.ensure() || !this.noiseBuffer) return;
      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(t);
      src.stop(t + dur + 0.02);
    }

    repulsor() {
      this._tone({ type: 'sawtooth', freq: 920, endFreq: 260, dur: 0.075, gain: 0.12 });
      this._tone({ type: 'sine', freq: 1450, endFreq: 420, dur: 0.06, gain: 0.08 });
    }

    unibeam() {
      this._tone({ type: 'sawtooth', freq: 180, endFreq: 680, dur: 0.35, gain: 0.18 });
      this._tone({ type: 'sine', freq: 360, endFreq: 1320, dur: 0.45, gain: 0.14 });
      this._noise({ dur: 0.4, gain: 0.12, filterFreq: 1800 });
    }

    shieldThrow() {
      this._tone({ type: 'triangle', freq: 620, endFreq: 980, dur: 0.09, gain: 0.16 });
      this._noise({ dur: 0.08, gain: 0.08, filterFreq: 2600 });
    }

    shieldClang() {
      this._tone({ type: 'sine', freq: 1180, endFreq: 1090, dur: 0.22, gain: 0.22 });
      this._tone({ type: 'triangle', freq: 1770, endFreq: 1620, dur: 0.16, gain: 0.14 });
      this._tone({ type: 'sine', freq: 520, endFreq: 480, dur: 0.14, gain: 0.1 });
    }

    lightning() {
      this._noise({ dur: 0.24, gain: 0.24, filterFreq: 1900, filterType: 'highpass' });
      this._tone({ type: 'sawtooth', freq: 140, endFreq: 48, dur: 0.26, gain: 0.2 });
    }

    lightningArc() {
      this._tone({ type: 'square', freq: 760, endFreq: 240, dur: 0.07, gain: 0.07 });
    }

    mysticCast() {
      this._tone({ type: 'sine', freq: 540, endFreq: 810, dur: 0.1, gain: 0.1 });
      this._tone({ type: 'triangle', freq: 1080, endFreq: 660, dur: 0.09, gain: 0.06 });
    }

    timeWarp() {
      this._tone({ type: 'sine', freq: 660, endFreq: 110, dur: 0.55, gain: 0.22 });
      this._tone({ type: 'triangle', freq: 990, endFreq: 220, dur: 0.45, gain: 0.12, delay: 0.05 });
    }

    dash() {
      this._noise({ dur: 0.12, gain: 0.16, filterFreq: 1200, filterType: 'bandpass' });
      this._tone({ type: 'sine', freq: 420, endFreq: 190, dur: 0.1, gain: 0.1 });
    }

    cleanDodge() {
      this._tone({ type: 'sine', freq: 720, endFreq: 1080, dur: 0.09, gain: 0.12 });
      this._tone({ type: 'sine', freq: 1080, endFreq: 1440, dur: 0.11, gain: 0.1, delay: 0.04 });
    }

    switchHero() {
      this._tone({ type: 'triangle', freq: 380, endFreq: 620, dur: 0.09, gain: 0.13 });
      this._tone({ type: 'sine', freq: 760, endFreq: 980, dur: 0.08, gain: 0.09, delay: 0.03 });
    }

    doomBolt() {
      this._tone({ type: 'sawtooth', freq: 260, endFreq: 110, dur: 0.11, gain: 0.08 });
    }

    playerHit() {
      this._noise({ dur: 0.16, gain: 0.26, filterFreq: 550, filterType: 'lowpass' });
      this._tone({ type: 'sawtooth', freq: 165, endFreq: 55, dur: 0.18, gain: 0.22 });
    }

    pickup() {
      this._tone({ type: 'sine', freq: 660, endFreq: 990, dur: 0.08, gain: 0.14 });
      this._tone({ type: 'sine', freq: 990, endFreq: 1320, dur: 0.12, gain: 0.12, delay: 0.05 });
    }

    phaseShift() {
      const notes = [110, 146.8, 130.8, 98];
      notes.forEach((n, i) => {
        this._tone({ type: 'sawtooth', freq: n, endFreq: n * 0.94, dur: 0.34, gain: 0.13, delay: i * 0.04 });
      });
      this._noise({ dur: 0.45, gain: 0.18, filterFreq: 420, filterType: 'lowpass' });
    }

    assemble() {
      // Heroic brassy chord swell
      const chord = [196, 293.66, 392, 493.88, 587.33];
      chord.forEach((freq, i) => {
        this._tone({ type: 'sawtooth', freq, endFreq: freq * 1.01, dur: 0.72, gain: 0.085, delay: i * 0.025 });
      });
      this._tone({ type: 'sine', freq: 98, endFreq: 98, dur: 0.85, gain: 0.22 });
      this._noise({ dur: 0.5, gain: 0.16, filterFreq: 1400, delay: 0.08 });
    }

    victory() {
      const seq = [261.63, 329.63, 392.0, 523.25];
      seq.forEach((freq, i) => {
        this._tone({ type: 'triangle', freq, dur: 0.45, gain: 0.16, delay: i * 0.1 });
        this._tone({ type: 'sawtooth', freq: freq / 2, dur: 0.5, gain: 0.07, delay: i * 0.1 });
      });
    }

    defeat() {
      const seq = [246.94, 220, 174.61, 130.81];
      seq.forEach((freq, i) => {
        this._tone({ type: 'sawtooth', freq, endFreq: freq * 0.92, dur: 0.36, gain: 0.1, delay: i * 0.14 });
      });
    }

    tickPulse(dt, phase) {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const tempo = phase === 3 ? 0.23 : phase === 2 ? 0.29 : 0.36;
      this.beatAccum += dt;
      if (this.beatAccum < tempo) return;
      this.beatAccum -= tempo;
      const step = this.beatStep % 8;
      this.beatStep++;
      const bassNotes = phase === 3
        ? [73.4, 73.4, 87.3, 73.4, 65.4, 73.4, 98.0, 82.4]
        : phase === 2
          ? [73.4, 0, 73.4, 87.3, 0, 65.4, 73.4, 0]
          : [73.4, 0, 0, 73.4, 65.4, 0, 82.4, 0];
      const f = bassNotes[step];
      if (f > 0) {
        this._tone({ type: 'triangle', freq: f, endFreq: f * 0.88, dur: 0.12, gain: 0.07 });
      }
      if (step % 4 === 0) {
        this._tone({ type: 'sine', freq: 110, endFreq: 38, dur: 0.09, gain: 0.11 });
      }
    }
  }

  window.SoundEngine = SoundEngine;
})();
