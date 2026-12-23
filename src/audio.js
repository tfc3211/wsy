// src/audio.js — Gentle Cozy Procedural WebAudio Engine (Ocean Breeze, Music Box, Cooking Sizzle, Chimes & Fanfare)
(function () {
  class CozyAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.started = false;
      this.musicTimer = null;
      this.noteIdx = 0;
      this.nightMode = false;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.34;
      this.master.connect(this.ctx.destination);

      this._startOceanWash();
      this._startMusicBox();
      this.started = true;
    }

    setNightMood(isNight) {
      this.nightMode = !!isNight;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0.0 : 0.34, this.ctx.currentTime, 0.08);
      }
      return this.muted;
    }

    _startOceanWash() {
      if (!this.ctx) return;
      const len = this.ctx.sampleRate * 3;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 1.4;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 310;

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.14;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 115;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const gain = this.ctx.createGain();
      gain.gain.value = 0.065;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start();
    }

    _startMusicBox() {
      const dayScale = [
        349.23, 440.00, 523.25, 587.33, 659.25, 523.25, 440.00, 392.00,
        293.66, 349.23, 440.00, 523.25, 587.33, 440.00, 392.00, 349.23,
        392.00, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 523.25
      ];
      const nightScale = [
        261.63, 329.63, 392.00, 493.88, 523.25, 392.00, 329.63, 293.66,
        220.00, 261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 261.63
      ];
      const bass = [174.61, 146.83, 196.00, 130.81];

      const step = () => {
        if (this.ctx && this.ctx.state === 'running' && !this.muted) {
          const seq = this.nightMode ? nightScale : dayScale;
          const f = seq[this.noteIdx % seq.length];
          this._pluck(f, 0.052, this.nightMode ? 1.85 : 1.45, 'sine');
          if (this.noteIdx % 6 === 0) {
            const bf = bass[Math.floor(this.noteIdx / 6) % bass.length];
            this._pluck(bf, 0.048, 2.0, 'triangle');
          }
          this.noteIdx++;
        }
        const delay = this.nightMode ? (780 + (this.noteIdx % 3) * 110) : (660 + (this.noteIdx % 3) * 85);
        this.musicTimer = setTimeout(step, delay);
      };
      step();
    }

    _pluck(freq, vol, dur, type) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    playStep(pitchMult) {
      if (!this.ctx || this.muted) return;
      const pm = pitchMult || 1.0;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime((120 + Math.random() * 24) * pm, now);
      osc.frequency.exponentialRampToValueAtTime(50 * pm, now + 0.06);
      g.gain.setValueAtTime(0.032, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.075);
    }

    playDash() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.15);
      g.gain.setValueAtTime(0.075, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playBoing() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.22);
      g.gain.setValueAtTime(0.095, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playSizzle() {
      if (!this.ctx || this.muted) return;
      const len = Math.floor(this.ctx.sampleRate * 0.28);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400;
      const g = this.ctx.createGain();
      g.gain.value = 0.085;
      src.connect(bp);
      bp.connect(g);
      g.connect(this.master);
      src.start();
    }

    playIslandRise() {
      if (!this.ctx || this.muted) return;
      [196.0, 261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.10, 1.25, i < 3 ? 'triangle' : 'sine'), i * 70);
      });
    }

    playFirework() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(1080, now + 0.34);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.37);
      setTimeout(() => {
        [659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
          setTimeout(() => this._pluck(f, 0.08, 0.85, 'sine'), idx * 40);
        });
      }, 340);
    }

    playLightLantern() {
      if (!this.ctx || this.muted) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this._pluck(f, 0.095, 1.05, 'sine'), idx * 70);
      });
    }

    playCatchFirefly() {
      if (!this.ctx || this.muted) return;
      this._pluck(784 + Math.random() * 140, 0.08, 0.6, 'sine');
      setTimeout(() => this._pluck(1174.66, 0.07, 0.7, 'sine'), 65);
    }

    playCoin() {
      if (!this.ctx || this.muted) return;
      this._pluck(880.0, 0.075, 0.32, 'triangle');
      setTimeout(() => this._pluck(1174.66, 0.08, 0.5, 'sine'), 55);
    }

    playTrade() {
      if (!this.ctx || this.muted) return;
      [440, 554.37, 659.25].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.085, 0.75, 'triangle'), i * 80);
      });
    }

    playBell() {
      if (!this.ctx || this.muted) return;
      [523.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.10, 1.9, 'sine'), i * 150);
      });
    }

    playAchievement() {
      if (!this.ctx || this.muted) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.11, 1.5, 'sine'), i * 85);
      });
    }

    playMineHit() {
      if (!this.ctx || this.muted) return;
      this._pluck(1040 + Math.random() * 160, 0.095, 0.20, 'triangle');
      this._pluck(210, 0.08, 0.14, 'sine');
    }

    playChop() {
      if (!this.ctx || this.muted) return;
      this._pluck(165 + Math.random() * 25, 0.11, 0.15, 'triangle');
      setTimeout(() => this._pluck(330, 0.055, 0.12, 'sine'), 30);
    }

    playFanfare() {
      if (!this.ctx || this.muted) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.11, 1.35, i % 2 ? 'sine' : 'triangle'), i * 80);
      });
    }
  }

  window.COZY_AUDIO = new CozyAudio();
})();
