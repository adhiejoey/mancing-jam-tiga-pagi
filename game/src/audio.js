// audio.js — semua suara disintesis WebAudio, nol file audio.
// Mancing Jam Tiga Pagi: ombak dermaga, jangkrik, klakson kapal jauh,
// bunyi reel, dan jingle tangkapan. AudioContext dibuat malas (lazy)
// pada panggilan pertama yang aman dari gesture pengguna.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this._ambience = null; // { nodes:[], timers:[] }
    this._lastTick = 0;
  }

  // Buat/resume context. Aman dipanggil kapan saja; diam bila tak tersedia.
  _ensure() {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.9;
        // Kompresor ringan biar jingle + ambience tidak clipping.
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.ratio.value = 6;
        this.master.connect(comp).connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch {
      return null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  // ---------- Primitif ----------

  _noiseBuffer(seconds = 1) {
    const ctx = this.ctx;
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // Pink-ish: white noise dihaluskan satu kutub.
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 1.9;
    }
    return buf;
  }

  _tone({ freq = 440, freqEnd = null, type = 'sine', dur = 0.2, vol = 0.2, at = 0, attack = 0.005 }) {
    const ctx = this._ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  _noise({ dur = 0.3, vol = 0.2, at = 0, filterType = 'lowpass', freq = 900, freqEnd = null, q = 0.8 }) {
    const ctx = this._ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuffer(Math.max(0.1, dur));
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freq, t0);
    if (freqEnd) filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.03, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  // ---------- Efek permainan ----------

  /** Umpan/ikan nyebur. big=true untuk lemparan jauh / ikan monster. */
  splash(big = false) {
    if (!this._ensure()) return;
    this._noise({
      dur: big ? 0.55 : 0.32,
      vol: big ? 0.5 : 0.3,
      filterType: 'bandpass',
      freq: big ? 700 : 1100,
      freqEnd: 260,
      q: 0.7,
    });
    // Tetesan susulan.
    const drops = big ? 5 : 3;
    for (let i = 0; i < drops; i++) {
      this._tone({
        freq: 900 + Math.random() * 900,
        freqEnd: 500,
        dur: 0.09,
        vol: 0.06,
        at: 0.08 + i * 0.06 + Math.random() * 0.04,
      });
    }
  }

  /** Pelampung "plip" pelan di permukaan. */
  plip() {
    if (!this._ensure()) return;
    this._tone({ freq: 620 + Math.random() * 160, freqEnd: 300, dur: 0.12, vol: 0.12 });
    this._noise({ dur: 0.08, vol: 0.05, filterType: 'bandpass', freq: 1600, q: 2 });
  }

  /** Alarm sambaran: dua nada naik yang bikin jantung loncat. */
  biteAlarm() {
    if (!this._ensure()) return;
    this._tone({ freq: 880, type: 'triangle', dur: 0.14, vol: 0.28 });
    this._tone({ freq: 1318, type: 'triangle', dur: 0.22, vol: 0.3, at: 0.11 });
    this.splash(false);
  }

  /** Klik reel; tension 0..1 menaikkan nada & kerapatan klik. */
  reelTick(tension = 0.5) {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = performance.now();
    const minGap = 90 - Math.max(0, Math.min(1, tension)) * 55; // 90ms -> 35ms
    if (now - this._lastTick < minGap) return;
    this._lastTick = now;
    const base = 1400 + tension * 1600;
    this._noise({ dur: 0.03, vol: 0.1 + tension * 0.12, filterType: 'highpass', freq: base, q: 1 });
    this._tone({ freq: base * 1.4, freqEnd: base, type: 'square', dur: 0.025, vol: 0.03 + tension * 0.04 });
  }

  /** Senar putus: twang turun + desis. Sakitnya terasa. */
  snapLine() {
    if (!this._ensure()) return;
    this._tone({ freq: 1500, freqEnd: 180, type: 'sawtooth', dur: 0.35, vol: 0.16 });
    this._noise({ dur: 0.25, vol: 0.18, filterType: 'highpass', freq: 2400, freqEnd: 700 });
    this._tone({ freq: 392, type: 'triangle', dur: 0.4, vol: 0.12, at: 0.18 });
    this._tone({ freq: 311, type: 'triangle', dur: 0.55, vol: 0.12, at: 0.38 });
  }

  /** Jingle dapat ikan; makin langka makin panjang & megah. */
  catchJingle(rarity = 1) {
    if (!this._ensure()) return;
    const r = Math.max(1, Math.min(5, Math.round(rarity)));
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5, 1568];
    const notes = 3 + r; // r1=4 nada, r5=8 nada
    for (let i = 0; i < notes; i++) {
      this._tone({
        freq: scale[Math.min(i, scale.length - 1)],
        type: 'triangle',
        dur: 0.32,
        vol: 0.22,
        at: i * 0.11,
      });
    }
    if (r >= 4) {
      // Akor penutup + taburan sparkle buat ikan kelas sultan.
      const at = notes * 0.11;
      [523.25, 659.25, 783.99, 1046.5].forEach((f) =>
        this._tone({ freq: f, type: 'triangle', dur: 0.9, vol: 0.14, at }));
      for (let i = 0; i < 6; i++) {
        this._tone({
          freq: 1800 + Math.random() * 1600,
          dur: 0.18, vol: 0.05, at: at + i * 0.07,
        });
      }
    }
    this.coin();
  }

  /** Koin masuk kantong Pak Rudi. */
  coin() {
    if (!this._ensure()) return;
    this._tone({ freq: 1568, type: 'square', dur: 0.07, vol: 0.07 });
    this._tone({ freq: 2093, type: 'square', dur: 0.22, vol: 0.07, at: 0.06 });
  }

  /** Fajar: kicau burung berlapis + nada hangat naik. */
  dawnChorus() {
    if (!this._ensure()) return;
    for (let b = 0; b < 7; b++) {
      const at = b * 0.28 + Math.random() * 0.15;
      const base = 2400 + Math.random() * 1400;
      const chirps = 2 + Math.floor(Math.random() * 3);
      for (let c = 0; c < chirps; c++) {
        this._tone({
          freq: base,
          freqEnd: base * (1.25 + Math.random() * 0.3),
          dur: 0.09, vol: 0.05, at: at + c * 0.13, attack: 0.01,
        });
      }
    }
    [261.63, 329.63, 392, 523.25].forEach((f, i) =>
      this._tone({ freq: f, type: 'sine', dur: 1.6, vol: 0.07, at: i * 0.22, attack: 0.25 }));
  }

  // ---------- Ambience dermaga jam tiga pagi ----------

  startAmbience() {
    const ctx = this._ensure();
    if (!ctx || this._ambience) return;
    const nodes = [];
    const timers = [];

    // Ombak: noise terfilter, volume bernapas pelan (LFO ~0,08 Hz).
    const waveSrc = ctx.createBufferSource();
    waveSrc.buffer = this._noiseBuffer(4);
    waveSrc.loop = true;
    const waveFilter = ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.value = 420;
    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.055;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain).connect(waveGain.gain);
    waveSrc.connect(waveFilter).connect(waveGain).connect(this.master);
    waveSrc.start();
    lfo.start();
    nodes.push(waveSrc, lfo);

    // Jangkrik: denyut nada tinggi sangat pelan, dua "suara" bergantian.
    const cricket = (freq, pan) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = 0;
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (panner) { panner.pan.value = pan; osc.connect(g).connect(panner).connect(this.master); }
      else osc.connect(g).connect(this.master);
      osc.start();
      nodes.push(osc);
      const pulse = () => {
        if (!this._ambience) return;
        const t = ctx.currentTime;
        const bursts = 3 + Math.floor(Math.random() * 4);
        for (let i = 0; i < bursts; i++) {
          g.gain.setValueAtTime(0, t + i * 0.09);
          g.gain.linearRampToValueAtTime(0.012, t + i * 0.09 + 0.015);
          g.gain.linearRampToValueAtTime(0, t + i * 0.09 + 0.06);
        }
        timers.push(setTimeout(pulse, 900 + Math.random() * 2400));
      };
      timers.push(setTimeout(pulse, Math.random() * 1200));
    };
    cricket(4200, -0.6);
    cricket(5100, 0.65);

    // Klakson kapal jauh sesekali: dua nada rendah, sangat pelan.
    const horn = () => {
      if (!this._ambience) return;
      [98, 147].forEach((f) =>
        this._tone({ freq: f, type: 'sawtooth', dur: 1.8, vol: 0.018, attack: 0.4 }));
      timers.push(setTimeout(horn, 26000 + Math.random() * 38000));
    };
    timers.push(setTimeout(horn, 9000 + Math.random() * 14000));

    // Kecipak air acak di tiang dermaga.
    const lap = () => {
      if (!this._ambience) return;
      this._noise({ dur: 0.35, vol: 0.035, filterType: 'bandpass', freq: 650, freqEnd: 320, q: 0.8 });
      timers.push(setTimeout(lap, 3500 + Math.random() * 6500));
    };
    timers.push(setTimeout(lap, 2000));

    this._ambience = { nodes, timers };
  }

  stopAmbience() {
    if (!this._ambience) return;
    const { nodes, timers } = this._ambience;
    this._ambience = null;
    timers.forEach(clearTimeout);
    nodes.forEach((n) => { try { n.stop(); } catch { /* sudah berhenti */ } });
  }
}
