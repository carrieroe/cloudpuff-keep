'use strict';
// Enemy and boss behaviour. Each brain is a generator: `yield 0.5` means "wait half a second".
// Movement is set through e.mv: none | chase | keep | wander | dir | bounce

const aimAt = e => Math.atan2(G.p.y - 4 - (e.y - 5), G.p.x - e.x);
const distP = e => Math.hypot(G.p.x - e.x, G.p.y - e.y);

function shoot(x, y, ang, spd, o = {}) {
  if (G.eb.length > 520) return;
  const r = o.r || 3, k = mode().shot;
  G.eb.push({ x, y, a: ang, spd: spd * k, r, img: SPR.foeB[o.shape || 'ball'][r], life: 7, t: 0, ...o, gs: (o.gs || 0) * k });
}
const fire = (e, ang, spd, o) => { shoot(e.x, e.y - 5, ang, spd, o); Snd.play('foe'); };
function fan(e, n, arc, spd, o, ang = aimAt(e)) { for (let i = 0; i < n; i++) fire(e, ang + (n > 1 ? (i / (n - 1) - 0.5) * arc : 0), spd, o); }
function ring(e, n, spd, o, off = 0) { for (let i = 0; i < n; i++) fire(e, off + i * TAU / n, spd, o); }
function* tell(e, t) { e.tell = t; e.mv = 'none'; yield t; }

const bossHard = () => !!(G.boss && !G.boss.dead && G.boss.d.hard);
// a danger circle on the floor: fills up for t seconds, then strikes
function zone(x, y, r, t) { if (!tileSolid(x, y) && G.zones.length < 60) G.zones.push({ x, y, r, t, T: t }); }
function updateZones(dt) {
  for (const z of G.zones) {
    z.t -= dt; if (z.t > 0) continue;
    G.fx.push({ kind: 'arc', x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 0.2, x0: z.x + rnd(-10, 10), y0: z.y - 110, x1: z.x, y1: z.y });
    wave(z.x, z.y, z.r * 1.2, '#ffe27a'); puff(z.x, z.y, 'dot', 6, 80, '#ffe27a'); G.shake = Math.max(G.shake, 2.5); Snd.play('thunk');
    if (Math.hypot(G.p.x - z.x, G.p.y - z.y) < z.r + 2) hurtPlayer(bossHard() ? 2 : 1);
    if (G.state !== 'play') break;
  }
  G.zones = G.zones.filter(z => z.t > 0);
}
const heat = () => Math.min(3, G.floor); // extra shots on later floors, capped so patterns stay dodgeable

const FOES = {
  gummy: { hp: 18, spd: 70, r: 7, *brain(e) {
    yield rnd(0.3, 1);
    while (true) {
      for (let i = irnd(1, 3); i > 0; i--) { const a = aimAt(e) + rnd(-0.9, 0.9); e.mv = 'dir'; e.mx = Math.cos(a) * e.spd; e.my = Math.sin(a) * e.spd; e.hop = 0.35; yield 0.35; e.mv = 'none'; yield rnd(0.2, 0.4); }
      yield* tell(e, 0.35); fan(e, G.floor + G.diff ? 3 : 1, 0.5, 88, { r: 4 }); yield 0.5;
    }
  } },
  onigiri: { hp: 28, spd: 38, r: 8, *brain(e) {
    yield rnd(0.6, 1.4);
    while (true) { e.mv = 'keep'; yield rnd(1.1, 1.9); yield* tell(e, 0.45); fan(e, 5 + heat(), 0.95, 84, { r: 3 }); yield 0.4; }
  } },
  chick: { hp: 13, spd: 88, r: 7, *brain(e) {
    while (true) {
      e.mv = 'chase'; yield 0.1;
      if (distP(e) < 30) { yield* tell(e, 0.5); ring(e, 8, 78, { r: 3 }); explode(e.x, e.y - 4, 30, 12, true); hurtFoe(e, 999, 0); yield 9; }
    }
  } },
  batty: { hp: 13, spd: 66, r: 6, fly: 1, *brain(e) {
    yield rnd(0.2, 1);
    while (true) { e.mv = 'wander'; yield rnd(0.6, 1.3); yield* tell(e, 0.25); const a = aimAt(e); e.mv = 'dir'; e.mx = Math.cos(a) * 150; e.my = Math.sin(a) * 150; yield 0.55; if (Math.random() < 0.3 + heat() * 0.2) fan(e, 2, 0.4, 80); }
  } },
  shroom: { hp: 24, spd: 34, r: 8, *brain(e) {
    yield rnd(0.5, 1.5);
    while (true) { e.mv = 'wander'; yield rnd(0.9, 1.6); yield* tell(e, 0.4); for (let i = 0; i < 3 + heat(); i++) { fire(e, aimAt(e) + rnd(-0.06, 0.06), 108, { r: 4 }); yield 0.15; } yield 0.4; }
  } },
  boo: { hp: 26, spd: 32, r: 8, fly: 1, ghost: 1, *brain(e) {
    yield rnd(0.5, 1.5);
    while (true) { e.mv = 'chase'; yield rnd(1.8, 2.6); yield* tell(e, 0.45); ring(e, 10, 62, { r: 4 }, rnd(0, 1)); yield 0.5; }
  } },
  cacti: { hp: 36, spd: 0, r: 8, heavy: 1, *brain(e) {
    yield rnd(0.6, 1.4);
    while (true) { yield* tell(e, 0.45); const d = pick([-1, 1]), o = rnd(0, 1); for (let i = 0; i < 6; i++) { ring(e, 5, 72, { r: 3 }, o + i * 0.2 * d); yield 0.26; } yield rnd(1.2, 1.8); }
  } },
  donut: { hp: 32, spd: 105, r: 9, heavy: 1, *brain(e) {
    while (true) { yield* tell(e, 0.5); const a = aimAt(e) + rnd(-0.3, 0.3); e.mx = Math.cos(a) * e.spd; e.my = Math.sin(a) * e.spd; e.mv = 'bounce'; yield rnd(2.2, 3.2); e.mv = 'none'; ring(e, 6, 74, { r: 3 }, rnd(0, 1)); yield 0.8; }
  } },
  narwhal: { hp: 26, spd: 36, r: 8, *brain(e) {
    yield rnd(0.5, 1.2);
    while (true) {
      e.mv = 'keep'; yield rnd(1, 1.8); e.mv = 'none'; e.tell = 1;
      for (let i = 0; i < 16; i++) { if (i < 12) e.laser = aimAt(e); yield 0.06; }
      for (let i = 0; i < 4; i++) { fire(e, e.laser, 255, { r: 4 }); yield 0.05; }
      e.laser = null; yield 0.7;
    }
  } },
  wizpuff: { hp: 34, spd: 26, r: 8, fly: 1, *brain(e) {
    yield rnd(0.4, 1);
    while (true) {
      e.mv = 'wander'; yield rnd(0.7, 1.2); yield* tell(e, 0.4);
      fan(e, 3, 1.3, 78, { r: 4, shape: 'star', hom: 0.9, life: 4.5 }); yield 0.5;
      puff(e.x, e.y - 8, 'star', 8); const s = roomSpot(e.room, 60); if (s) { e.x = s[0]; e.y = s[1]; } puff(e.x, e.y - 8, 'star', 8); Snd.play('twinkle');
    }
  } },
};
const POOLS = [
  ['gummy', 'gummy', 'onigiri', 'chick', 'batty', 'shroom'],
  ['gummy', 'onigiri', 'shroom', 'boo', 'cacti', 'donut', 'batty', 'narwhal'],
  ['onigiri', 'boo', 'cacti', 'donut', 'narwhal', 'wizpuff', 'wizpuff', 'chick', 'shroom'],
];

// plays patterns in random order without repeating one twice in a row
function* shufflePatterns(e, list) {
  let last = -1; yield 0.8;
  while (true) { let i; do i = irnd(0, list.length - 1); while (i === last); last = i; yield* list[i](e); e.mv = 'none'; yield (e.rage ? 0.45 : 0.85) * mode().pace; }
}

const BOSSES = [
  { id: 'pudding', name: 'King Pudding', title: 'His Royal Wobbliness', hp: 480, spd: 40, r: 24, patterns: [
    function* hop(e) {
      for (let i = 0; i < (e.rage ? 4 : 3); i++) {
        yield* tell(e, 0.35); const d = Math.min(distP(e), 130), a = aimAt(e);
        e.mv = 'dir'; e.mx = Math.cos(a) * d / 0.7; e.my = Math.sin(a) * d / 0.7; e.jump = e.jumpT = 0.7; yield 0.7;
        e.mv = 'none'; G.shake = 7; Snd.play('boomy'); ring(e, e.rage ? 20 : 15, 82, { r: 4 }, rnd(0, 1)); yield 0.45;
      }
    },
    function* fans(e) { yield* tell(e, 0.4); for (let i = 0; i < (e.rage ? 7 : 5); i++) { fan(e, i % 2 ? 6 : 7, 1.25, 96, { r: 4 }); yield 0.38; } },
    function* caramel(e) { yield* tell(e, 0.5); const d = pick([-1, 1]), n = e.rage ? 5 : 4; for (let i = 0; i < 40; i++) { ring(e, n, 78, { r: 3 }, i * 0.13 * d); yield 0.085; } },
    function* court(e) { yield* tell(e, 0.6); if (G.foes.length < 4) for (let i = 0; i < 2; i++) spawnFoe(e.room, 'gummy'); fan(e, 3, 0.5, 60, { r: 10, burst: 1.1, bn: 8 }); yield 1; },
  ] },
  { id: 'octo', name: 'Madame Octopuff', title: 'Crispy Outside, Furious Inside', hp: 900, spd: 46, r: 23, patterns: [
    function* arms(e) { yield* tell(e, 0.5); let d = pick([-1, 1]), a = rnd(0, 6); for (let i = 0; i < 46; i++) { if (i === 23) d = -d; a += 0.085 * d; ring(e, e.rage ? 7 : 6, 88, { r: 4 }, a); yield 0.085; } },
    function* bubbles(e) { e.mv = 'keep'; for (let i = 0; i < (e.rage ? 5 : 3); i++) { e.tell = 0.25; yield 0.3; fan(e, 2, 0.8, 78, { r: 10, burst: 1, bn: 10 }); yield 0.45; } },
    function* tide(e) {
      yield* tell(e, 0.5); const r = e.room, n = r.h;
      for (let k = 0; k < (e.rage ? 5 : 4); k++) {
        const left = k % 2 === 0, gap = irnd(2, n - 4);
        for (let i = 0; i < n; i++) if (i < gap || i > gap + 2) shoot((left ? r.x + 0.5 : r.x + r.w - 0.5) * TS, (r.y + i + 0.5) * TS, left ? 0 : Math.PI, 92, { r: 4 });
        Snd.play('roll'); yield e.rage ? 0.95 : 1.2;
      }
    },
    function* dash(e) { for (let i = 0; i < 3; i++) { yield* tell(e, 0.45); const a = aimAt(e); e.mv = 'bounce'; e.mx = Math.cos(a) * 235; e.my = Math.sin(a) * 235; for (let j = 0; j < 7; j++) { fire(e, a + 1.57, 46, { r: 3 }); fire(e, a - 1.57, 46, { r: 3 }); yield 0.09; } e.mv = 'none'; } ring(e, 16, 84, { r: 4 }); },
  ] },
  { id: 'luna', name: 'Luna', title: 'The Moon Who Missed Her Nap', hp: 1600, spd: 40, r: 24, fly: 1, patterns: [
    function* starfall(e) { e.mv = 'wander'; const r = e.room; for (let i = 0; i < 46; i++) { shoot(rnd(r.x + 0.5, r.x + r.w - 0.5) * TS, (r.y + 0.3) * TS, Math.PI / 2 + rnd(-0.12, 0.12), rnd(72, 112), { r: 4, shape: 'star' }); if (i % 12 === 11) fan(e, 5, 0.8, 100, { r: 3 }); yield e.rage ? 0.065 : 0.085; } },
    function* petals(e) { yield* tell(e, 0.5); for (let i = 0; i < (e.rage ? 9 : 7); i++) { const s = i % 2 ? 1 : -1; ring(e, 16, 76, { r: 4, w: 0.45 * s }, i * 0.1); yield 0.42; } },
    function* dream(e) { yield* tell(e, 0.5); for (let k = 0; k < 3; k++) { ring(e, e.rage ? 16 : 12, 120, { r: 4, shape: 'star', stop: 0.55, go: 1.1, gs: 165 }, k * 0.2); yield 0.75; } yield 0.8; },
    function* crescent(e) { for (let k = 0; k < (e.rage ? 6 : 4); k++) { e.tell = 0.3; yield 0.35; const a = aimAt(e); for (let i = 0; i < 15; i++) { const q = i / 14 - 0.5; fire(e, a + q * 2, 122 - Math.abs(q) * 80, { r: 4 }); } yield 0.4; } },
    function* lullaby(e) { yield* tell(e, 0.6); for (let k = 0; k < 5; k++) { const g = aimAt(e) + rnd(-0.8, 0.8); for (let i = 0; i < 36; i++) fire(e, g + 0.32 + i / 35 * (TAU - 0.64), 68, { r: 4 }); yield 0.85; } },
  ] },
];
