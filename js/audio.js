'use strict';
// All sound is synthesised with WebAudio: short effects plus a small looping chiptune.
const Snd = {
  ctx: null, muted: false, song: 0, step: 0, next: 0, boss: false,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const c = this.ctx = new AC();
      this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : 0.5; this.out.connect(c.destination);
      this.mus = c.createGain(); this.mus.gain.value = 0.28; this.mus.connect(this.out);
      const n = c.sampleRate * 0.5, b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.next = c.currentTime + 0.1;
      setInterval(() => this.tick(), 60);
    } catch (e) { this.ctx = null; }
  },
  mute() { this.muted = !this.muted; if (this.ctx) this.out.gain.value = this.muted ? 0 : 0.5; },
  tone(f0, f1, dur, type = 'square', vol = 0.15, when = 0, dest) {
    const c = this.ctx; if (!c) return;
    const t = (when || c.currentTime), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(dest || this.out); o.start(t); o.stop(t + dur + 0.02);
  },
  hiss(dur, vol, freq, when = 0, dest) {
    const c = this.ctx; if (!c) return;
    const t = when || c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.out); s.start(t); s.stop(t + dur);
  },
  seq(notes, gap, type, vol) { if (this.ctx) notes.forEach((n, i) => this.tone(n, n, gap * 2, type, vol, this.ctx.currentTime + i * gap + 0.001)); },
  last: {},
  play(id) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - (this.last[id] || 0) < 0.035) return; // avoid stacking the same sound
    this.last[id] = now;
    const r = 0.94 + Math.random() * 0.12;
    switch (id) {
      case 'pew': this.tone(880 * r, 320, 0.09, 'square', 0.07); break;
      case 'pop': this.tone(400 * r, 900, 0.07, 'sine', 0.2); break;
      case 'boomy': this.hiss(0.16, 0.3, 700); this.tone(240 * r, 70, 0.14, 'triangle', 0.25); break;
      case 'twinkle': this.tone(1300 * r, 1900, 0.1, 'triangle', 0.12); break;
      case 'thunk': this.tone(300 * r, 120, 0.1, 'triangle', 0.3); break;
      case 'electric': this.tone(1700 * r, 260, 0.08, 'sawtooth', 0.05); this.hiss(0.06, 0.12, 5200); break;
      case 'zap': this.tone(1500 * r, 900, 0.05, 'sawtooth', 0.04); break;
      case 'meow': this.tone(620 * r, 980, 0.1, 'sawtooth', 0.06); this.tone(980, 520, 0.16, 'triangle', 0.15, now + 0.1); break;
      case 'foe': this.tone(520 * r, 360, 0.07, 'sine', 0.08); break;
      case 'hit': this.tone(520 * r, 260, 0.05, 'triangle', 0.16); break;
      case 'kill': this.tone(500 * r, 1300, 0.14, 'sine', 0.2); this.tone(1300, 1700, 0.1, 'sine', 0.1, now + 0.09); break;
      case 'hurt': this.tone(500, 130, 0.3, 'square', 0.16); this.hiss(0.2, 0.2, 500); break;
      case 'roll': this.hiss(0.18, 0.14, 1400); break;
      case 'boom': this.hiss(0.42, 0.7, 260); this.tone(150, 35, 0.4, 'sine', 0.5); break;
      case 'blank': this.tone(1400, 1400, 0.7, 'sine', 0.2); this.tone(2100, 2100, 0.5, 'sine', 0.1); this.hiss(0.3, 0.15, 3000); break;
      case 'coin': this.tone(1050, 1050, 0.05, 'square', 0.05); this.tone(1570, 1570, 0.1, 'square', 0.05, now + 0.05); break;
      case 'get': this.seq([523, 659, 784, 1046], 0.07, 'triangle', 0.2); break;
      case 'bigget': this.seq([523, 659, 784, 1046, 1318, 1568], 0.09, 'square', 0.07); break;
      case 'reload': this.tone(300, 500, 0.06, 'square', 0.05); break;
      case 'ready': this.tone(700, 1000, 0.06, 'square', 0.06); break;
      case 'empty': this.tone(200, 180, 0.04, 'square', 0.06); break;
      case 'lock': this.tone(200, 90, 0.2, 'square', 0.1); this.hiss(0.1, 0.2, 400); break;
      case 'clear': this.seq([784, 988, 1175], 0.09, 'triangle', 0.18); break;
      case 'flip': this.tone(180, 320, 0.12, 'triangle', 0.3); this.hiss(0.08, 0.2, 600); break;
      case 'break': this.hiss(0.14, 0.3, 2200); break;
      case 'no': this.seq([220, 180], 0.09, 'square', 0.07); break;
      case 'dead': this.seq([523, 466, 392, 311, 262], 0.17, 'triangle', 0.22); break;
      case 'win': this.seq([523, 659, 784, 1046, 784, 1046, 1318, 1568], 0.12, 'square', 0.08); break;
      case 'bosspop': this.seq([262, 330, 392, 523, 659, 784], 0.06, 'sawtooth', 0.07); this.hiss(0.6, 0.5, 300); break;
    }
  },
  // music: chords as semitone offsets from C; pentatonic lead improvised from a seeded pattern
  songs: [
    { bpm: 112, ch: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], lead: '0.2.4.2.5.4.2...0.2.4.7.5.4.2.4.' },
    { bpm: 104, ch: [[5, 9, 12], [7, 11, 14], [4, 7, 11], [9, 12, 16]], lead: '4...2.0.2.4.....5...4.2.4.2.0...' },
    { bpm: 92, ch: [[9, 12, 16], [5, 9, 12], [0, 4, 7], [7, 11, 14]], lead: '7...5...4...2...4...5...2.......' },
    { bpm: 152, ch: [[9, 12, 16], [9, 12, 16], [5, 9, 12], [7, 11, 14]], lead: '0.0.2.4.0.4.5.4.7.5.4.2.4.2.0.2.' },
  ],
  tick() {
    const c = this.ctx; if (!c || this.muted) { if (c) this.next = c.currentTime; return; }
    if (this.next < c.currentTime - 0.5) this.next = c.currentTime;
    while (this.next < c.currentTime + 0.2) {
      const s = this.songs[this.boss ? this.songs.length - 1 : this.song], d = 60 / s.bpm / 4, i = this.step % 128, t = Math.max(this.next, c.currentTime + 0.005);
      const hz = n => 261.63 * Math.pow(2, n / 12), bar = Math.floor(i / 16) % 4, ch = s.ch[bar], k = i % 16;
      if (k % 4 === 0 || k === 14) this.tone(hz(ch[0] - 24), hz(ch[0] - 24), d * 2.6, 'triangle', 0.5, t, this.mus);
      if (k % 2 === 0) { const a = ch[(k / 2) % 3]; this.tone(hz(a), hz(a), d * 1.8, 'square', 0.07, t, this.mus); }
      const L = s.lead[i % 32], P = [0, 2, 4, 5, 7, 9, 11, 12];
      if (L !== '.' && !(i >= 96 && k % 4 === 2)) { const a = 12 + P[+L] + (bar === 1 ? -3 : 0); this.tone(hz(a), hz(a), d * 3, 'triangle', 0.26, t, this.mus); }
      if (k % 8 === 0) this.tone(130, 45, 0.1, 'sine', 0.6, t, this.mus);
      if (k % 8 === 4) this.hiss(0.08, 0.3, 1800, t, this.mus);
      if (k % 2 === 0) this.hiss(0.025, 0.12, 7000, t, this.mus);
      this.next += d; this.step++;
    }
  },
};
