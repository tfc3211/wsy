// src/audio.js — Gentle Acoustic Storybook WebAudio Engine
(function () {
  class CozyAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.started = false;
      this.musicTimer = null;
      this.noteIdx = 0;
      this.isNight = false;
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
      this.master.gain.value = 0.36;
      this.master.connect(this.ctx.destination);

      this._startOceanWash();
      this._startMusicBox();
      this.started = true;
    }

    setNightMood(night) {
      this.isNight = !!night;
    }

    toggleMute() {
      this.muted = !this.muted;
      if (this.master && this.ctx) {
        this.master.gain.setTargetAtTime(this.muted ? 0.0 : 0.36, this.ctx.currentTime, 0.08);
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
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      const gain = this.ctx.createGain();
      gain.gain.value = 0.07;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start();
    }

    _startMusicBox() {
      const dayScale = [
        349.23, 440.00, 523.25, 587.33, 659.25, 523.25, 440.00, 392.00,
        293.66, 349.23, 440.00, 523.25, 587.33, 440.00, 392.00, 349.23
      ];
      const nightScale = [
        293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 329.63, 293.66,
        261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 261.63
      ];
      const bass = [174.61, 146.83, 196.00, 130.81];

      const step = () => {
        if (this.ctx && this.ctx.state === 'running' && !this.muted) {
          const seq = this.isNight ? nightScale : dayScale;
          const f = seq[this.noteIdx % seq.length];
          this._pluck(f, 0.055, 1.65, 'sine');
          if (this.noteIdx % 6 === 0) {
            const bf = bass[Math.floor(this.noteIdx / 6) % bass.length];
            this._pluck(bf, 0.048, 2.5, 'triangle');
          }
          this.noteIdx++;
        }
        const delay = (this.isNight ? 780 : 650) + (this.noteIdx % 3) * 90;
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
      g.gain.linearRampToValueAtTime(vol, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    playStep() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + Math.random() * 24, now);
      osc.frequency.exponentialRampToValueAtTime(54, now + 0.055);
      g.gain.setValueAtTime(0.032, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.07);
    }

    playLightLantern() {
      if (!this.ctx || this.muted) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this._pluck(f, 0.095, 1.1, 'sine'), idx * 70);
      });
    }

    playCatchFirefly() {
      if (!this.ctx || this.muted) return;
      this._pluck(880 + Math.random() * 140, 0.08, 0.65, 'sine');
      setTimeout(() => this._pluck(1318.5, 0.07, 0.75, 'sine'), 65);
    }

    playCoin() {
      if (!this.ctx || this.muted) return;
      this._pluck(987.77, 0.075, 0.35, 'triangle');
      setTimeout(() => this._pluck(1318.51, 0.08, 0.55, 'sine'), 55);
    }

    playTrade() {
      if (!this.ctx || this.muted) return;
      [440, 554.37, 659.25].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.09, 0.8, 'triangle'), i * 80);
      });
    }

    playBell() {
      if (!this.ctx || this.muted) return;
      [523.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.11, 2.1, 'sine'), i * 150);
      });
    }

    playComboPickup(combo) {
      if (!this.ctx || this.muted) return;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
      const f = notes[Math.min(combo || 0, notes.length - 1)];
      this._pluck(f, 0.085, 0.38, 'sine');
      setTimeout(() => this._pluck(f * 1.5, 0.05, 0.28, 'triangle'), 35);
    }

    playMineHit() {
      if (!this.ctx || this.muted) return;
      this._pluck(1120 + Math.random() * 160, 0.095, 0.22, 'triangle');
      this._pluck(210, 0.08, 0.14, 'sine');
    }

    playChop() {
      if (!this.ctx || this.muted) return;
      this._pluck(165 + Math.random() * 25, 0.11, 0.16, 'triangle');
      setTimeout(() => this._pluck(330, 0.05, 0.12, 'sine'), 30);
    }

    playFanfare() {
      if (!this.ctx || this.muted) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        setTimeout(() => this._pluck(f, 0.11, 1.35, i % 2 ? 'sine' : 'triangle'), i * 85);
      });
    }
  }

  window.COZY_AUDIO = new CozyAudio();
})();
