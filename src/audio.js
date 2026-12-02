import { BIOMES } from './data.js';

// Procedural WebAudio: synthesized SFX + a slow biome-aware score.
export class Audio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.enabled = true;
    this.musicEnabled = true;
    this.biomeMusic = null;
    this.nextNote = 0;
    this.step = 0;
    this.currentBiome = -1;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.34;
      this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.11;
      this.musicGain.connect(this.master);
      this.nextNote = this.ctx.currentTime + 0.3;
    } catch (e) {
      console.warn('Audio unavailable', e);
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.master) this.master.gain.value = this.enabled ? 0.9 : 0;
    return this.enabled;
  }

  tone(freq, dur, type = 'square', vol = 0.2, slide = 0, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.sfxGain);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  noise(dur, vol = 0.2, filterFreq = 1200, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    src.connect(bp); bp.connect(g); g.connect(this.sfxGain);
    src.start(t0);
  }

  sfx(name) {
    if (!this.ctx) return;
    switch (name) {
      case 'swing': this.noise(0.11, 0.16, 1800); break;
      case 'hit': this.tone(150, 0.07, 'square', 0.14, -60); this.noise(0.06, 0.1, 900); break;
      case 'crit': this.tone(420, 0.1, 'sawtooth', 0.16, -180); this.noise(0.1, 0.14, 2200); break;
      case 'hurt': this.tone(110, 0.16, 'sawtooth', 0.18, -50); break;
      case 'kill': this.tone(180, 0.12, 'triangle', 0.12, 100); break;
      case 'coin': this.tone(880, 0.06, 'square', 0.1); this.tone(1320, 0.09, 'square', 0.09, 0, 0.05); break;
      case 'pickup': this.tone(660, 0.07, 'sine', 0.1); this.tone(990, 0.1, 'sine', 0.08, 0, 0.05); break;
      case 'cast': this.tone(300, 0.22, 'sine', 0.1, 500); break;
      case 'ult': this.tone(120, 0.6, 'sawtooth', 0.16, 380); this.noise(0.5, 0.12, 500); break;
      case 'levelup': [0, 0.12, 0.24, 0.4].forEach((d, i) => this.tone([523, 659, 784, 1046][i], 0.3, 'triangle', 0.12, 0, d)); break;
      case 'quest': [0, 0.14, 0.3].forEach((d, i) => this.tone([392, 523, 659][i], 0.35, 'sine', 0.11, 0, d)); break;
      case 'equip': this.noise(0.09, 0.12, 2600); this.tone(520, 0.08, 'triangle', 0.08); break;
      case 'drink': this.tone(320, 0.2, 'sine', 0.09, 260); break;
      case 'death': this.tone(220, 1.1, 'sawtooth', 0.16, -170); this.noise(0.9, 0.15, 300); break;
      case 'boss': this.tone(70, 1.4, 'sawtooth', 0.2, 20); this.noise(1.1, 0.12, 220); break;
      case 'phase': this.tone(80, 0.9, 'square', 0.18, 300); this.noise(0.7, 0.16, 700); break;
      case 'bossdie': this.tone(140, 1.5, 'sawtooth', 0.2, -110); this.noise(1.3, 0.2, 400); break;
      case 'dash': this.noise(0.16, 0.12, 1200); break;
      case 'nomana': this.tone(180, 0.09, 'square', 0.08, -40); break;
      case 'rare': this.tone(700, 0.5, 'sine', 0.12, 500); break;
      case 'event': this.tone(196, 0.8, 'sawtooth', 0.16, 60); break;
      case 'summon': this.tone(200, 0.35, 'sine', 0.12, 240); break;
      case 'slam': this.noise(0.35, 0.2, 260); this.tone(60, 0.3, 'square', 0.14, -20); break;
      case 'beam': this.tone(880, 0.3, 'sawtooth', 0.12, -600); break;
      case 'toggle': this.tone(520, 0.08, 'sine', 0.1); break;
    }
  }

  // ---------- music ----------
  setBiome(biomeId) {
    if (biomeId === this.currentBiome) return;
    this.currentBiome = biomeId;
    this.biomeMusic = BIOMES[biomeId] || BIOMES[0];
    this.step = 0;
  }

  update() {
    if (!this.ctx || !this.enabled || !this.musicEnabled || !this.biomeMusic) return;
    const now = this.ctx.currentTime;
    if (now < this.nextNote) return;
    const b = this.biomeMusic;
    const roots = [0, 3, 5, 7, 10];
    const minor = [0, 2, 3, 5, 7, 8, 10];
    const major = [0, 2, 4, 5, 7, 9, 11];
    const scale = b.musicMode === 'major' ? major : minor;
    const beat = 0.62;
    const step = this.step % 16;
    const root = b.musicRoot;
    const octave = step % 8 === 0 ? 1 : 2;
    if (step % 4 === 0) {
      this.pad(root / 2, beat * 3.6, 0.05);
    }
    if (step % 8 === 2 || step % 8 === 6) {
      this.pad(root * 0.75, beat * 2.2, 0.028);
    }
    const noteIdx = (step * 3 + (step > 7 ? 2 : 0)) % scale.length;
    const freq = root * octave * Math.pow(2, scale[noteIdx] / 12);
    if (step % 2 === 0 || (step % 4 === 3 && b.musicMode === 'phrygian')) {
      this.pluck(freq, beat * 0.9, step % 8 === 0 ? 0.05 : 0.032);
    }
    if (b.musicMode === 'phrygian' && step === 12) {
      this.pluck(root * 2, beat * 2, 0.03);
    }
    this.step++;
    this.nextNote = now + beat * (b.musicMode === 'minor' ? 1 : 0.85);
  }

  pluck(freq, dur, vol) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + 0.02;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.musicGain);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  pad(freq, dur, vol) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + 0.02;
    const o = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'sine';
    o.frequency.value = freq;
    o2.frequency.value = freq * 1.005;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.4);
    g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.musicGain);
    o.start(t0); o2.start(t0); o.stop(t0 + dur + 0.1); o2.stop(t0 + dur + 0.1);
  }
}
