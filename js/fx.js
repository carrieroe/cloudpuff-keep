'use strict';
// Personality layer: how each monster floats, sways and sheds little particles. Looks only, no game rules.

// amp = squash amount, rate = tempo, float/drift = hover height and how far it bobs, sway = slow tilt,
// waddle = quick tilt while walking, hop = idle hop height, orbit = [count, radius, sprite], emit = [particle, per second]
const FOE_ANIM = {
  gummy:   { amp: 0.12, rate: 6.4, hop: 2.4, emit: ['drop', 1.2] },
  onigiri: { amp: 0.08, rate: 6, hop: 1.4, waddle: 0.11, emit: ['grain', 1.6] },
  chick:   { amp: 0.1, rate: 9, hop: 2.6, waddle: 0.14, emit: ['spark', 9] },
  batty:   { amp: 0.09, rate: 8, float: 6, drift: 3.4, sway: 0.1, emit: ['heart', 1] },
  shroom:  { amp: 0.1, rate: 5.4, hop: 1.4, waddle: 0.09, emit: ['spore', 3] },
  boo:     { amp: 0.07, rate: 3.4, float: 6, drift: 3.6, sway: 0.15, emit: ['wisp', 4] },
  cacti:   { amp: 0.06, rate: 4.4, sway: 0.07, emit: ['petal', 1.6] },
  donut:   { amp: 0.09, rate: 7, hop: 2, waddle: 0.26, emit: ['sprinkle', 4] },
  narwhal: { amp: 0.06, rate: 3.6, float: 5, drift: 3, sway: 0.12, emit: ['bubble', 3] },
  wizpuff: { amp: 0.07, rate: 3.8, float: 6, drift: 3, sway: 0.08, orbit: [3, 16, 'twinkle'], emit: ['twinkle', 3] },
  pudding: { amp: 0.06, rate: 5, emit: ['twinkle', 3] },
  octo:    { amp: 0.05, rate: 3.8, sway: 0.03, emit: ['bubble', 6] },
  luna:    { amp: 0.035, rate: 2.4, float: 8, drift: 5, sway: 0.05, orbit: [6, 40, 'star'], emit: ['zzz', 1.3] },
};
// drift direction and lifetime per particle; sway = side-to-side wobble in pixels per second
const MOTE = {
  bubble: { vy: -16, sway: 12, life: 1.6 }, spore: { vy: -9, sway: 14, life: 1.8 }, petal: { vy: 13, sway: 20, life: 1.7, spin: 2 },
  wisp: { vy: 7, sway: 6, life: 0.9 }, spark: { vy: -22, sway: 26, life: 0.35 }, drop: { vy: 12, sway: 0, life: 0.6 }, grain: { vy: 10, sway: 6, life: 0.6 },
  sprinkle: { vy: 14, sway: 10, life: 0.7, spin: 7 }, twinkle: { vy: -7, sway: 8, life: 1.1 }, heart: { vy: -14, sway: 12, life: 1 }, star: { vy: -8, sway: 8, life: 1 },
  volt: { vy: 0, sway: 10, life: 0.28, spin: 14 }, ember: { vy: -24, sway: 12, life: 0.6 }, flake: { vy: 9, sway: 12, life: 1, spin: 2 }, zzz: { vy: -15, sway: 12, life: 2 }, note: { vy: -20, sway: 18, life: 1.2 }, puffball: { vy: -3, sway: 10, life: 4, spin: 0.5 }, flower: { vy: -10, sway: 10, life: 1, spin: 3 },
};
function buildFx() {
  const mk = (w, h, fn, line = true) => { const g = new Pix(w, h); fn(g); if (line) g.outline(true); return g.canvas(); };
  const F = SPR.fx;
  F.bubble = mk(9, 9, g => g.ell(4.5, 4.5, 3.6, 3.6, '#a6e2f6').ell(4.5, 4.5, 2.5, 2.5, '#dff6ff').rect(3, 3, 2, 1, '#ffffff'), false);
  F.spore = mk(5, 5, g => g.ell(2.5, 2.5, 2, 2, '#ffc9a8').rect(2, 1, 1, 1, '#fff6ee'), false);
  F.petal = mk(7, 5, g => g.ell(3.5, 2.5, 3, 1.9, '#ffb0d0').rect(2, 2, 2, 1, '#ffe0ec'), false);
  F.wisp = mk(7, 7, g => g.ell(3.5, 3.5, 3, 3, '#e6dafa').ell(3.2, 3, 1.6, 1.6, '#ffffff'), false);
  F.spark = mk(5, 5, g => g.rect(2, 0, 1, 5, '#ffb84a').rect(0, 2, 5, 1, '#ffb84a').rect(2, 2, 1, 1, '#ffffff'), false);
  F.volt = mk(7, 7, g => g.line(1, 5, 3, 2, '#ffe23a').line(3, 2, 4, 4, '#ffffff').line(4, 4, 6, 1, '#6fe0ff'));
  F.ember = mk(5, 6, g => g.ell(2.5, 3.6, 2, 2, '#ff9a4a').rect(2, 0, 1, 3, '#ff9a4a').rect(2, 3, 1, 2, '#fff0a0'), false);
  F.flake = mk(7, 7, g => g.line(3, 0, 3, 6, '#9adcff').line(0, 3, 6, 3, '#9adcff').line(1, 1, 5, 5, '#d8f4ff').line(5, 1, 1, 5, '#d8f4ff').rect(3, 3, 1, 1, '#ffffff'), false);
  F.drop = mk(5, 5, g => g.ell(2.5, 2.5, 2, 2, '#ff9ec4').rect(1, 1, 1, 1, '#ffe0ec'), false);
  F.grain = mk(4, 3, g => g.rect(0, 1, 4, 1, '#ffffff').rect(1, 0, 2, 3, '#ffffff').rect(1, 2, 2, 1, '#e4dcec'), false);
  F.sprinkle = mk(5, 3, g => g.rect(0, 0, 5, 2, '#8fe0ff').rect(0, 0, 2, 1, '#e0f8ff'), false);
  F.twinkle = mk(7, 7, g => g.rect(3, 0, 1, 7, '#ffe27a').rect(0, 3, 7, 1, '#ffe27a').rect(2, 2, 3, 3, '#fff3b8').rect(3, 3, 1, 1, '#ffffff'), false);
  F.zzz = mk(8, 8, g => g.rect(1, 1, 5, 1, '#ffffff').rect(4, 2, 1, 1, '#ffffff').rect(3, 3, 1, 1, '#ffffff').rect(2, 4, 1, 1, '#ffffff').rect(1, 5, 5, 1, '#ffffff'));
  F.note = mk(8, 9, g => g.rect(4, 1, 1, 6, '#b48cff').rect(5, 1, 2, 2, '#b48cff').ell(3.5, 6.6, 1.9, 1.5, '#b48cff'), false);
  F.puffball = mk(7, 7, g => g.ell(3.5, 3.5, 3, 3, '#ffffff').ell(3.5, 3.8, 1.5, 1.4, '#e3edf0'), false);
  F.flower = mk(9, 9, g => { for (let i = 0; i < 5; i++) g.ell(4.5 + Math.cos(i * TAU / 5 - 1.57) * 2.4, 4.5 + Math.sin(i * TAU / 5 - 1.57) * 2.4, 1.6, 1.6, '#ffc4dc'); g.ell(4.5, 4.5, 1.3, 1.3, '#ffe27a'); }, false);
}
function mote(kind, x, y, o = {}) {
  if (G.fx.length > 260) return;
  const m = MOTE[kind]; G.fx.push({ kind, x, y, vx: 0, vy: m.vy * rnd(0.7, 1.3), t: 0, life: m.life * rnd(0.8, 1.2), mote: m, ph: rnd(0, TAU), ...o });
}
// a happy burst when a monster is popped: hearts and stars plus a surprise
function cuteBurst(x, y) {
  const extra = pick(['flower', 'note', 'petal', 'bubble', 'twinkle']);
  for (let i = 0; i < 7; i++) mote(extra, x + rnd(-10, 10), y + rnd(-8, 6), { vy: rnd(-34, -10), vx: rnd(-26, 26) });
}
// crackle where a lightning bolt lands
function zapBurst(x, y) { for (let i = 0; i < 5; i++) { const a = rnd(0, TAU); mote('volt', x, y, { vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 }); } }
function updateMotes(dt) {
  for (const e of G.foes) {
    const A = FOE_ANIM[e.id], lx = e.px === undefined ? 0 : (e.x - e.px) / dt; e.px = e.x;
    e.lean = (e.lean || 0) + (clamp(lx, -160, 160) - (e.lean || 0)) * Math.min(1, dt * 7);
    if (e.elite && Math.random() < dt * 9) mote(pick(['twinkle', 'star']), e.x + rnd(-13, 13), e.y - rnd(0, 26));
    if (e.born > 0.4 && Math.random() < dt * A.emit[1]) {
      const w = e.boss ? 26 : 8, top = e.id === 'chick' ? -27 : e.id === 'luna' ? -58 : null;
      mote(A.emit[0], e.x + (top ? rnd(-1, 3) + (e.boss ? 18 : 0) : rnd(-w, w)), top ? e.y + top : e.y - rnd(2, e.boss ? 40 : 18));
    }
  }
  const p = G.p;
  if (p.moving && p.roll <= 0 && Math.random() < dt * 7) G.fx.push({ kind: 'cloud', x: p.x + rnd(-4, 4), y: p.y + 4, vx: rnd(-6, 6), vy: -6, t: 0, life: 0.35, s: 0 });
  if (p.hero.id === 'witch' && Math.random() < dt * 1.6) mote('twinkle', p.x + rnd(-10, 10), p.y - rnd(8, 26));
  for (const b of G.pb) if (Math.random() < dt * (b.g.b === 'bolt' ? 12 : 5)) mote(b.g.b === 'bolt' ? 'volt' : b.g.homing || b.g.spin ? 'twinkle' : 'puffball', b.x, b.y, { life: 0.35 });
  for (const s of G.spawns) if (Math.random() < dt * 16) mote(pick(['twinkle', 'petal']), s.x + rnd(-12, 12), s.y + rnd(-4, 4), { vy: -30 });
  for (const it of G.items) if (it.ped && Math.random() < dt * 1.5) mote('twinkle', it.x + rnd(-10, 10), it.y - rnd(6, 22));
  if (G.portal && Math.random() < dt * 14) mote(pick(['star', 'heart', 'twinkle', 'bubble']), G.portal.x + rnd(-18, 18), G.portal.y + rnd(-8, 6), { vy: -26 });
  if (G.room && Math.random() < dt) for (const q of G.room.props) if (q.kind === 'keeper') mote('note', q.x + rnd(-14, 14), q.y - 34);
  // soft things drifting through the air on every floor
  if (Math.random() < dt * 5) mote((THEMES[G.floor].air || [['puffball', 'petal'], ['bubble', 'bubble'], ['twinkle', 'star']][G.floor])[irnd(0, 1)], G.cam.x + rnd(-VW / 2, VW / 2), G.cam.y + rnd(-VH / 2, VH / 2), { life: 3.5, air: 1 });
}
function drawMote(f) {
  const img = SPR.fx[f.kind], m = f.mote, q = f.t / f.life, x = f.x + Math.sin(f.t * 3 + f.ph) * m.sway * 0.35;
  cx.globalAlpha = Math.min(1, q * 6, (1 - q) * 2.5) * (f.air ? 0.7 : 1);
  const k = (f.kind === 'twinkle' || f.kind === 'star' ? 0.7 + 0.35 * Math.sin(f.t * 9 + f.ph) : 1) * (f.kind === 'zzz' ? 0.8 + q * 0.8 : 1);
  center(img, x, f.y, m.spin ? f.ph + f.t * m.spin : 0, k); cx.globalAlpha = 1;
}
