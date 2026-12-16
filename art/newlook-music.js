'use strict';
// Home page music for the new look: an original fantasy waltz in the spirit of late-nineties 3D adventures.
// Everything is synthesised, like the rest of the game's sound: harp, soft strings, flute, music box, bass and a hall echo.
const HOME = {
  beat: 60 / 96 / 2, // one eighth note; six to a bar
  // bass note, then four notes for the harp (the upper three are also the strings), as MIDI numbers
  chords: {
    G: [43, 55, 62, 69, 71], D: [42, 54, 62, 66, 69], Em: [40, 52, 59, 64, 67], C: [48, 55, 60, 64, 71], GB: [47, 55, 62, 67, 71], Am: [45, 57, 60, 64, 67], Ds: [50, 57, 62, 67, 69], D7: [50, 57, 60, 66, 69],
    F: [41, 53, 60, 65, 69], C0: [48, 55, 60, 64, 67], Cm: [48, 55, 60, 63, 69], G0: [43, 55, 62, 67, 71], Bm: [47, 54, 59, 62, 66], Eb: [51, 58, 63, 67, 70],
  },
  // each bar: chord, then melody as note:length in eighths
  intro: ['G', 'C', 'G', 'D7'],
  a: ['G 74:3 79:1 78:1 76:1', 'D 78:4 74:2', 'Em 76:3 79:1 78:1 74:1', 'C 76:4 71:2', 'GB 74:3 71:1 72:1 74:1', 'Am 72:2 76:2 79:2', 'Ds 79:4 76:2', 'D7 78:6',
    'G 74:3 79:1 78:1 79:1', 'D 81:4 78:2', 'F 77:3 81:1 79:1 77:1', 'C0 79:4 76:2', 'Cm 75:3 79:1 77:1 75:1', 'GB 74:4 71:2', 'D7 72:2 71:2 69:2', 'G0 67:6'],
  b: ['Em 71:2 76:2 79:2', 'Bm 78:4 74:2', 'C0 76:2 79:2 84:2', 'GB 83:4 79:2', 'Am 81:3 79:1 76:1 72:1', 'Em 79:4 71:2', 'F 72:2 77:2 81:2', 'D 81:4 78:2',
    'Em 79:2 78:2 76:2', 'Bm 78:4 74:2', 'C 76:2 74:2 72:2', 'GB 74:6', 'Eb 75:2 79:2 82:2', 'F 81:4 77:2', 'G0 79:6', 'D7 78:2 76:2 72:2'],
};
// the order of things: who carries the tune in each part. After the first time through it loops back to bar 4, past the intro.
HOME.bars = [...HOME.intro.map(q => [q, '']), ...HOME.a.map(q => [q, 'box']), ...HOME.b.map(q => [q, 'flute']), ...HOME.a.map(q => [q, 'both']), ...HOME.b.map(q => [q, 'flute'])]
  .map(([q, who]) => { const [c, ...m] = q.split(' '); let at = 0; return { ch: HOME.chords[c], who, tune: m.map(n => { const [p, l] = n.split(':').map(Number), r = [at, p, l]; at += l; return r; }) }; });

const midi = n => 440 * Math.pow(2, (n - 69) / 12);
// a room to play in: dry sound plus a soft hall echo, gently muffled on top
function homeBus(c, out) {
  const bus = c.createGain(), soft = c.createBiquadFilter(), hall = c.createConvolver(), wet = c.createGain(), n = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, n, c.sampleRate);
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let low = 0; for (let i = 0; i < n; i++) { low += (Math.random() * 2 - 1 - low) * 0.35; d[i] = low * Math.pow(1 - i / n, 3); } }
  hall.buffer = ir; soft.type = 'lowpass'; soft.frequency.value = 6500; wet.gain.value = 0.5; bus.connect(soft); soft.connect(out); soft.connect(hall); hall.connect(wet); wet.connect(out); return bus;
}
// one voice: oscillators [type, pitch ratio, level] under a shared rise and fall
function voice(c, bus, note, t, len, vol, o) {
  const g = c.createGain(), end = t + len + o.fall; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + o.rise);
  if (o.ring) g.gain.exponentialRampToValueAtTime(0.0004, end); else { g.gain.setValueAtTime(vol, Math.max(t + o.rise, t + len)); g.gain.linearRampToValueAtTime(0.0001, end); }
  let to = g; if (o.cut) { to = c.createBiquadFilter(); to.type = 'lowpass'; to.frequency.value = o.cut; to.connect(g); } if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(bus); } else g.connect(bus);
  for (const [type, ratio, level] of o.osc) {
    const s = c.createOscillator(), a = c.createGain(); s.type = type; s.frequency.value = midi(note) * ratio; a.gain.value = level; s.connect(a); a.connect(to); s.start(t); s.stop(end + 0.05);
    if (o.sway && len > 0.4) { const v = c.createOscillator(), d = c.createGain(); v.frequency.value = 5.2; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(midi(note) * ratio * 0.006, t + Math.min(0.6, len)); v.connect(d); d.connect(s.frequency); v.start(t); v.stop(end + 0.05); }
  }
}
const HARP = { osc: [['triangle', 1, 1], ['sine', 2, 0.35]], rise: 0.006, fall: 0.9, ring: true, pan: -0.25 }, BOX = { osc: [['sine', 1, 1], ['sine', 3, 0.22], ['sine', 5.4, 0.07]], rise: 0.004, fall: 1.3, ring: true, pan: 0.25 };
const FLUTE = { osc: [['sine', 1, 1], ['triangle', 1, 0.3], ['sine', 2, 0.14]], rise: 0.07, fall: 0.16, sway: true }, STRINGS = { osc: [['sawtooth', 0.997, 0.5], ['sawtooth', 1.003, 0.5]], rise: 0.5, fall: 0.7, cut: 1100 }, BASS = { osc: [['triangle', 1, 1], ['sine', 2, 0.3]], rise: 0.03, fall: 0.5, cut: 700 };
// play one eighth note's worth of the tune
function homeStep(c, bus, i, t) {
  const loop = HOME.bars.length * 6 - 24, at = i < 24 ? i : 24 + (i - 24) % loop, k = at % 6, B = HOME.bars[Math.floor(at / 6)], q = HOME.beat, ch = B.ch;
  voice(c, bus, ch[[1, 2, 3, 4, 3, 2][k]] + (k === 3 && at % 12 > 5 ? 12 : 0), t, 0.1, k ? 0.13 : 0.17, HARP);
  if (k === 0) { voice(c, bus, ch[0], t, q * 4, 0.12, BASS); for (let j = 2; j < 5; j++) voice(c, bus, ch[j], t, q * 5.2, 0.05, { ...STRINGS, pan: (j - 3) * 0.5 }); }
  for (const [s, p, l] of B.tune) if (s === k) {
    if (B.who !== 'flute') voice(c, bus, p + 12, t, 0.1, 0.2, BOX);
    if (B.who !== 'box') voice(c, bus, p, t, q * l * 0.94, 0.2, FLUTE);
  }
  if (B.who === 'both' && k % 2 && at % 36 > 29) voice(c, bus, ch[2 + (k >> 1)] + 24, t, 0.05, 0.05, BOX); // a pinch of sparkle at the end of a line
}

const _tick = Snd.tick;
Snd.tick = function () {
  const c = this.ctx; if (!c) return;
  if (G.state !== 'title') { // leaving home: the waltz fades out under the floor's own song
    if (this.home) { const g = this.home.gain, old = this.home; g.cancelScheduledValues(c.currentTime); g.setValueAtTime(g.value, c.currentTime); g.linearRampToValueAtTime(0, c.currentTime + 1); setTimeout(() => old.disconnect(), 1500); this.home = null; this.next = c.currentTime + 0.5; }
    return _tick.call(this);
  }
  if (!this.home) { this.home = homeBus(c, this.out); this.home.gain.setValueAtTime(0, c.currentTime); this.home.gain.linearRampToValueAtTime(HOME.vol, c.currentTime + 1.2); this.homeAt = 0; this.homeT = c.currentTime + 0.15; }
  if (this.muted || this.homeT < c.currentTime - 0.3) this.homeT = Math.max(this.homeT, c.currentTime + 0.05);
  if (this.muted) return;
  while (this.homeT < c.currentTime + 0.4) { homeStep(c, this.home, this.homeAt++, Math.max(this.homeT, c.currentTime + 0.005)); this.homeT += HOME.beat; }
};
HOME.vol = 0.28; // the tune sits forward, the bass stays light
