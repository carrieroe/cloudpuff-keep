'use strict';
// New-look test copy: every weapon has a firing sound of its own, synthesised from scratch like the rest of the game's sound.
// Pitched parts stick to the notes C D E G A, which every floor's song is built on, so firing never clashes with the music.
const SHOTFX = (() => {
  const some = (a, b) => a + Math.random() * (b - a), NOTES = [0, 2, 4, 7, 9, 12, 14, 16], hz = (n, up = 0) => 261.63 * Math.pow(2, (NOTES[n % 8] + 12 * (up + Math.floor(n / 8))) / 12);
  let c, out, t0, bend, walk = 0;
  // a pitched voice. f: the pitches it glides through; o: at (delay), rise, cut (muffling), wob [speed, depth]
  const ping = (type, f, dur, vol, o = {}) => {
    const t = t0 + (o.at || 0), s = c.createOscillator(), g = c.createGain(), rise = o.rise || 0.003, k = o.true ? 1 : bend; s.type = type; s.frequency.setValueAtTime(f[0] * k, t); f.slice(1).forEach((v, i) => s.frequency.exponentialRampToValueAtTime(v * k, t + dur * (i + 1) / (f.length - 1)));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0006, t + rise + dur);
    if (o.wob) { const v = c.createOscillator(), d = c.createGain(); v.frequency.value = o.wob[0]; d.gain.value = f[0] * o.wob[1]; v.connect(d); d.connect(s.frequency); v.start(t); v.stop(t + dur + 0.05); }
    let to = g; if (o.cut) { to = c.createBiquadFilter(); to.type = o.nose ? 'bandpass' : 'lowpass'; to.Q.value = o.nose || 0.7; to.frequency.value = o.cut; to.connect(g); } s.connect(to); g.connect(out); s.start(t); s.stop(t + rise + dur + 0.02);
  };
  // a breath of air, a crunch or a tick. f: where in pitch the noise sits, and where it slides to
  const air = (f, dur, vol, o = {}) => {
    const t = t0 + (o.at || 0), s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), rise = o.rise || 0.002; s.buffer = Snd.noise; b.type = 'bandpass'; b.Q.value = o.q || 0.9; b.frequency.setValueAtTime(f[0], t); if (f[1]) b.frequency.exponentialRampToValueAtTime(f[1], t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0006, t + rise + dur); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.2); s.stop(t + rise + dur + 0.01);
  };
  const guns = {
    knife() { ping('triangle', [2300, 3200], 0.13, 0.07); ping('sawtooth', [1500, 280], 0.07, 0.07, { cut: 3200 }); for (let i = 0; i < 3; i++) air([some(4200, 6500)], 0.018, 0.2, { at: i * 0.022 + some(0, 0.01) }); }, // a blade, then a crackle
    carrot() { ping('sine', [250, 760], 0.06, 0.26); air([2600, 1500], 0.035, 0.2, { at: 0.012, q: 1.4 }); air([3000], 0.02, 0.12, { at: 0.045, q: 1.4 }); }, // cork pop and a crunch
    fish() { ping('sine', [300, 640], 0.06, 0.2); ping('sine', [230, 520], 0.07, 0.16, { at: 0.05 }); }, // blub-blub
    popcorn() { ping('sine', [190, 75], 0.12, 0.3); for (let i = 0; i < 6; i++) { const at = i * 0.016 + some(0, 0.012); air([some(900, 2600)], 0.022, 0.34, { at, q: 1.6 }); ping('sine', [some(380, 620), 800], 0.02, 0.08, { at }); } }, // a pan full of pops
    bubble() { const n = hz(walk++ % 5, 1); ping('sine', [n * 0.6, n], 0.11, 0.2, { wob: [17, 0.04], rise: 0.012 }); ping('sine', [n * 2, n * 2.6], 0.035, 0.07, { at: 0.1 }); }, // a wobble that ends in a plip
    macaron() { ping('triangle', [hz([0, 2, 1, 3][walk++ % 4], 1)], 0.045, 0.12, { true: 1 }); air([3600], 0.014, 0.12, { q: 1.2 }); }, // crisp little biscuit ticks
    cupcake() { air([750, 260], 0.15, 0.5, { rise: 0.004 }); ping('sine', [210, 85], 0.11, 0.26); for (let i = 0; i < 6; i++) ping('sine', [hz(Math.floor(some(0, 8)), 3)], 0.06, 0.05, { at: 0.03 + i * 0.022, true: 1 }); }, // a soft puff, then sprinkles
    starwand() { [2, 3, 5].forEach((n, i) => { ping('sine', [hz(n, 2)], 0.2, 0.1, { at: i * 0.04, true: 1 }); ping('sine', [hz(n, 2) * 2.76], 0.07, 0.025, { at: i * 0.04, true: 1 }); }); }, // three small bells
    boba() { air([480, 2300], 0.05, 0.4, { q: 4 }); ping('sine', [720, 290], 0.05, 0.22, { at: 0.035 }); }, // slurp, tok
    donutgun() { ping('triangle', [300, 470, 360], 0.24, 0.16, { wob: [19, 0.09], rise: 0.01 }); air([500, 1300], 0.16, 0.14, { rise: 0.03 }); ping('sine', [220, 110], 0.07, 0.2); }, // a spinning whoosh
    heartbow() { ping('triangle', [400, 392], 0.32, 0.2, { cut: 2600, true: 1 }); ping('sawtooth', [196], 0.12, 0.1, { cut: 1500, true: 1 }); air([900, 3200], 0.12, 0.16, { rise: 0.02 }); ping('sine', [hz(2, 2)], 0.3, 0.06, { at: 0.05, true: 1 }); }, // a plucked string and its echo
    egg() { ping('triangle', [540, 170], 0.07, 0.32); air([1500], 0.02, 0.2, { q: 2 }); ping('sine', [980, 420], 0.3, 0.06, { at: 0.04, rise: 0.02, wob: [9, 0.02] }); }, // a hollow tok, then whistling down
    rainbow() { const n = walk++ % 14, k = n < 8 ? n : 14 - n; ping('sine', [hz(k, 1)], 0.09, 0.07, { rise: 0.008, true: 1 }); ping('triangle', [hz(k, 2)], 0.05, 0.02, { rise: 0.008, true: 1 }); }, // the beam runs up and down a glassy scale
    melon() { ping('sine', [175, 46], 0.2, 0.5); air([480, 200], 0.1, 0.4); for (let i = 0; i < 5; i++) air([some(2400, 3800)], 0.012, 0.13, { at: 0.03 + i * 0.014, q: 2 }); }, // thoomp, and a spray of seeds
    kitten() { const k = some(0.92, 1.12); ping('sawtooth', [470 * k, 860 * k, 800 * k, 430 * k], 0.26, 0.4, { cut: 1500, nose: 1.6, rise: 0.03, wob: [7, 0.02] }); ping('triangle', [470 * k, 860 * k, 800 * k, 430 * k], 0.26, 0.1, { rise: 0.03 }); ping('sine', [200, 90], 0.07, 0.2); }, // mew!
    hive() { for (const f of [185, 247]) ping('sawtooth', [f, f * 1.25, f * 1.05], 0.13, 0.14, { cut: 950, rise: 0.015, wob: [31, 0.07] }); }, // two busy bees
  };
  // how loud each one is, balanced by measuring; the quicker a weapon fires, the softer each shot
  const level = { knife: 1.3, carrot: 1.1, fish: 0.9, popcorn: 0.85, bubble: 0.9, macaron: 1.5, cupcake: 0.95, starwand: 0.85, boba: 1.2, heartbow: 1.1, egg: 1.3, rainbow: 0.8, melon: 0.5, hive: 0.9 };
  return { guns, level, play(id) { if (!Snd.ctx) return; c = Snd.ctx; t0 = c.currentTime; bend = some(0.95, 1.06); out = c.createGain(); out.gain.value = level[id] || 1; out.connect(Snd.out); guns[id](); } };
})();
for (const id in SHOTFX.guns) if (GUNS[id]) GUNS[id].snd = 'gun-' + id;
const _playSnd = Snd.play;
Snd.play = function (id) {
  if (!id || !id.startsWith('gun-')) return _playSnd.call(this, id); if (!this.ctx || this.muted) return;
  const now = this.ctx.currentTime; if (now - (this.last[id] || 0) < 0.035) return; this.last[id] = now; SHOTFX.play(id.slice(4));
};
