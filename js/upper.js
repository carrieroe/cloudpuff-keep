'use strict';
// The upper Keep, floors 4 to 6: their colours, songs, monsters and bosses.
// To add a floor, push one entry each to THEMES, Snd.songs, POOLS and BOSSES. Everything else follows LAST_FLOOR.

THEMES.push(
  { name: 'Sorbet Summit', f1: '#f7e1ea', f2: '#f0d3e0', line: '#dfb6c9', top: '#ffffff', topHi: '#dcebf7', face: '#e9a3bd', faceLo: '#c97f9f', ice: '#ffffff', deco: ['#ffffff', '#9fd6ee', '#f08fb0'], bg: '#8fd0ea', cloud: ['#ffffff', '#d3e8f4'], mark: 'flake', specks: ['#ffffff', '#e6f6ff'], air: ['flake', 'puffball'] },
  { name: 'Maple Teahouse', f1: '#efcda2', f2: '#e6bf90', line: '#cfa172', top: '#b5573f', topHi: '#d8795a', face: '#8f5d4a', faceLo: '#704639', ice: '#f2b24e', deco: ['#ffe9a0', '#e8704a', '#c9543e'], bg: '#ee9a66', cloud: ['#ffd6a0', '#f7b478'], mark: 'leaf', air: ['leaf', 'leaf'] },
  { name: 'Stormcrown Keep', f1: '#b3bad6', f2: '#a5adcb', line: '#8d96b9', top: '#4a4a72', topHi: '#6d6d9c', face: '#7f70b4', faceLo: '#605492', ice: '#f2cf62', deco: ['#ffe27a', '#8fe6ff', '#ffffff'], bg: '#3b3f66', cloud: ['#6d7299', '#555a82'], mark: 'bolt', specks: ['#ffffff', '#ffe27a', '#8790c0'], air: ['volt', 'puffball'] },
);
Snd.songs.splice(3, 0, // the boss song always stays last
  { bpm: 118, ch: [[7, 11, 14], [4, 7, 11], [0, 4, 7], [2, 6, 9]], lead: '4.7.5...4.2.0...2.4.5.4.2...0...' },
  { bpm: 98, ch: [[2, 5, 9], [7, 11, 14], [0, 4, 7], [9, 12, 16]], lead: '0..2.4..5..4.2..0..2.4..7..5.4..' },
  { bpm: 128, ch: [[9, 12, 16], [7, 11, 14], [5, 9, 12], [4, 8, 11]], lead: '5.5.7.5.4.2.4...5.7.5.4.2.0.2...' },
);

// --- behaviour ---------------------------------------------------------------------------
Object.assign(FOES, {
  // belly-slides off the walls, then flicks snow
  pengu: { hp: 26, spd: 50, r: 8, *brain(e) {
    yield rnd(0.4, 1.2);
    while (true) {
      e.mv = 'keep'; yield rnd(0.7, 1.3); yield* tell(e, 0.4); const a = aimAt(e);
      e.mv = 'bounce'; e.mx = Math.cos(a) * 190; e.my = Math.sin(a) * 190; for (let i = 0; i < 5; i++) { fire(e, a + Math.PI + rnd(-0.7, 0.7), 46, { r: 3 }); yield 0.2; }
      e.mv = 'none'; yield 0.2; fan(e, 5, 0.9, 92, { r: 4 }); yield 0.5;
    }
  } },
  // lobs snowballs that burst into rings
  flurry: { hp: 30, spd: 40, r: 8, *brain(e) {
    yield rnd(0.5, 1.4);
    while (true) {
      for (let i = irnd(1, 2); i > 0; i--) { const a = aimAt(e) + pick([-1.5, 1.5, 2.6]); e.mv = 'dir'; e.mx = Math.cos(a) * 80; e.my = Math.sin(a) * 80; e.hop = 0.35; yield 0.35; e.mv = 'none'; yield 0.25; }
      yield* tell(e, 0.45); fire(e, aimAt(e), 92, { r: 10, burst: clamp(distP(e) / 92, 0.5, 1.5), bn: 10 }); yield 0.9;
    }
  } },
  // splits in two when popped
  marsh: { hp: 38, spd: 46, r: 9, split: 'marshling', *brain(e) {
    yield rnd(0.4, 1);
    while (true) { e.mv = 'chase'; yield rnd(1.2, 2); yield* tell(e, 0.4); ring(e, 8, 84, { r: 4 }, rnd(0, 1)); yield 0.35; }
  } },
  marshling: { hp: 11, spd: 84, r: 6, *brain(e) {
    yield rnd(0.1, 0.5);
    while (true) { e.mv = 'chase'; yield rnd(0.6, 1.2); e.mv = 'wander'; yield rnd(0.3, 0.7); yield* tell(e, 0.3); fire(e, aimAt(e), 100, { r: 3 }); }
  } },
  // pours hot puddles where you stand
  kettle: { hp: 40, spd: 28, r: 9, heavy: 1, *brain(e) {
    yield rnd(0.5, 1.3);
    while (true) {
      e.mv = 'wander'; yield rnd(0.8, 1.4); yield* tell(e, 0.45);
      zone(G.p.x, G.p.y, 24, 0.95); yield 0.3; zone(G.p.x + rnd(-34, 34), G.p.y + rnd(-26, 26), 24, 0.95); yield 0.4;
      const s = aimAt(e) - 0.6; for (let i = 0; i < 9; i++) { fire(e, s + i * 0.15, 96, { r: 3 }); yield 0.06; } yield 0.6;
    }
  } },
  // a grumpy little cloud that calls lightning down
  grumble: { hp: 34, spd: 48, r: 8, fly: 1, *brain(e) {
    yield rnd(0.5, 1.3);
    while (true) {
      e.mv = 'chase'; yield rnd(1, 1.7); yield* tell(e, 0.4);
      for (let i = 0; i < 3; i++) { zone(G.p.x + rnd(-8, 8), G.p.y + rnd(-8, 8), 20, 0.8); yield 0.38; }
      ring(e, 6, 88, { r: 3 }, rnd(0, 1)); yield 0.5;
    }
  } },
  // shoots across the room and leaves stars that wake up and chase
  comet: { hp: 28, spd: 60, r: 7, fly: 1, *brain(e) {
    yield rnd(0.4, 1);
    while (true) {
      e.mv = 'wander'; yield rnd(0.7, 1.2); yield* tell(e, 0.35); const a = aimAt(e); e.mv = 'dir'; e.mx = Math.cos(a) * 215; e.my = Math.sin(a) * 215;
      for (let i = 0; i < 5; i++) { fire(e, rnd(0, TAU), 12, { r: 4, shape: 'star', stop: 0.4, go: 0.9 + i * 0.1, gs: 135 }); yield 0.11; } e.mv = 'none'; yield 0.5;
    }
  } },
});
POOLS.push(
  ['pengu', 'pengu', 'flurry', 'flurry', 'boo', 'narwhal', 'gummy', 'marsh'],
  ['marsh', 'marsh', 'kettle', 'kettle', 'chick', 'shroom', 'donut', 'onigiri', 'wizpuff'],
  ['grumble', 'grumble', 'comet', 'comet', 'wizpuff', 'pengu', 'marsh', 'kettle', 'narwhal'],
);

// a wall of shots across the room with one gap to slip through; side 0 = from the top, 1 = left, 2 = right
function wall(e, side, spd, gapW = 3) {
  const r = e.room, n = side ? r.h : r.w, gap = irnd(1, n - gapW - 2);
  for (let i = 0; i < n; i++) if (i < gap || i >= gap + gapW) {
    if (side) shoot((side === 1 ? r.x + 0.5 : r.x + r.w - 0.5) * TS, (r.y + i + 0.5) * TS, side === 1 ? 0 : Math.PI, spd, { r: 4 });
    else shoot((r.x + i + 0.5) * TS, (r.y + 0.4) * TS, Math.PI / 2, spd, { r: 4 });
  }
  Snd.play('roll');
}
BOSSES.push(
  { id: 'sorbet', name: 'Duchess Sorbet', title: 'Three Scoops, No Mercy', hp: 2600, spd: 44, r: 24, patterns: [
    function* scoops(e) { e.mv = 'keep'; for (let i = 0; i < (e.rage ? 6 : 4); i++) { e.tell = 0.25; yield 0.3; fan(e, 3, 1.1, 92, { r: 10, burst: 0.9 + i % 2 * 0.3, bn: 10 }); yield 0.5; } },
    function* icicles(e) { yield* tell(e, 0.5); for (let k = 0; k < (e.rage ? 5 : 4); k++) { wall(e, 0, 108, 4); yield 0.55; fan(e, 3, 0.4, 118, { r: 4 }); yield 0.5; } },
    function* blizzard(e) { yield* tell(e, 0.5); const d = pick([-1, 1]); for (let i = 0; i < 44; i++) { ring(e, 4, 92, { r: 4 }, i * 0.17 * d); if (e.rage && i % 4 === 0) ring(e, 3, 62, { r: 3, shape: 'star' }, -i * 0.11 * d); yield 0.085; } },
    function* slide(e) { for (let i = 0; i < 3; i++) { yield* tell(e, 0.45); const a = aimAt(e); e.mv = 'bounce'; e.mx = Math.cos(a) * 250; e.my = Math.sin(a) * 250; for (let j = 0; j < 6; j++) { zone(e.x, e.y, 20, 0.7); yield 0.12; } e.mv = 'none'; ring(e, 12, 88, { r: 4 }, rnd(0, 1)); yield 0.2; } },
  ] },
  { id: 'toasty', name: 'Baron Toasty', title: 'Burns Every Batch', hp: 3700, spd: 46, r: 24, patterns: [
    function* breath(e) { for (let k = 0; k < (e.rage ? 4 : 3); k++) { yield* tell(e, 0.45); const a = aimAt(e), d = pick([-1, 1]); for (let i = 0; i < 20; i++) { const q = a + d * (i / 19 - 0.5) * 1.9; fire(e, q, 138, { r: 4 }); fire(e, q + rnd(-0.1, 0.1), 96, { r: 3 }); yield 0.045; } yield 0.35; } },
    function* embers(e) { e.mv = 'wander'; for (let i = 0; i < (e.rage ? 22 : 16); i++) { if (i % 3 === 0) zone(G.p.x, G.p.y, 24, 0.9); else { const s = roomSpot(e.room, 0); if (s) zone(s[0], s[1], 26, 1); } if (i % 5 === 4) ring(e, 10, 84, { r: 4 }, rnd(0, 1)); yield 0.19; } yield 0.6; },
    function* stomp(e) {
      for (let i = 0; i < (e.rage ? 4 : 3); i++) {
        yield* tell(e, 0.3); const d = Math.min(distP(e), 150), a = aimAt(e); e.mv = 'dir'; e.mx = Math.cos(a) * d / 0.65; e.my = Math.sin(a) * d / 0.65; e.jump = e.jumpT = 0.65; yield 0.65;
        e.mv = 'none'; G.shake = 8; Snd.play('boomy'); ring(e, 18, 100, { r: 4 }, rnd(0, 1)); yield 0.16; ring(e, 18, 74, { r: 4 }, rnd(0, 1)); yield 0.35;
      }
    },
    function* batch(e) { yield* tell(e, 0.6); if (G.foes.length < 5) for (let i = 0; i < 2; i++) spawnFoe(e.room, 'marshling'); for (let k = 0; k < 4; k++) { ring(e, 14, 78, { r: 4, w: k % 2 ? 0.5 : -0.5 }, k * 0.2); yield 0.5; } },
  ] },
  // slow on his feet, but everything big he throws costs a full heart
  { id: 'algo', name: 'Algo', title: 'Grumpy Since Breakfast', hp: 8500, spd: 21, r: 22, hard: 1, grump: 'That does it!', patterns: [
    function* stomp(e) {
      for (let i = 0; i < (e.rage ? 5 : 4); i++) {
        e.mv = 'chase'; yield e.rage ? 0.6 : 0.9; yield* tell(e, 0.55); G.shake = 9; Snd.play('boomy'); puff(e.x, e.y, 'cloud', 10, 70);
        const o = rnd(0, 1); ring(e, e.rage ? 10 : 8, 96, { r: 10 }, o); yield 0.22; ring(e, 16, 78, { r: 4 }, o + 0.2); yield 0.4;
      }
    },
    function* beachballs(e) { for (let i = 0; i < (e.rage ? 7 : 5); i++) { e.mv = 'chase'; yield 0.45; yield* tell(e, 0.35); fan(e, i % 2 ? 2 : 3, i % 2 ? 0.5 : 0.9, 128, { r: 10, burst: 1.1, bn: e.rage ? 12 : 9 }); yield 0.35; } },
    function* grumbling(e) {
      floatText(e.x, e.y - 62, pick(['Bah!', 'So noisy!', 'In my day...', 'Hmph!']), '#ffe27a'); yield* tell(e, 0.5); e.mv = 'chase';
      for (let i = 0; i < 36; i++) { const a = aimAt(e) + Math.sin(i * 0.42) * 0.85; fire(e, a, 112, { r: 4 }); fire(e, a + Math.PI, 90, { r: 4 }); if (i % 12 === 11) fire(e, aimAt(e), 135, { r: 10 }); yield 0.1; }
    },
    function* badweather(e) { floatText(e.x, e.y - 62, 'My knees say storm!', '#ffe27a'); yield* tell(e, 0.5); e.mv = 'chase'; for (let k = 0; k < (e.rage ? 7 : 5); k++) { const o = rnd(0, 6); zone(G.p.x, G.p.y, 26, 0.95); for (let i = 0; i < 4; i++) zone(G.p.x + Math.cos(o + i * TAU / 4) * 64, G.p.y + Math.sin(o + i * TAU / 4) * 64, 24, 1.3); yield 0.95; } },
    function* offmybeach(e) { floatText(e.x, e.y - 62, 'Off my beach!', '#ffe27a'); yield* tell(e, 0.6); e.mv = 'chase'; for (let k = 0; k < (e.rage ? 6 : 4); k++) { wall(e, k % 3, 100, 4); yield 0.6; fire(e, aimAt(e), 120, { r: 10 }); yield e.rage ? 0.5 : 0.75; } },
  ] },
);
// finished but not on a floor right now: move one into BOSSES to use it
const SPARE_BOSSES = [
  { id: 'cumula', name: 'Queen Cumula', title: 'The Storm Behind It All', hp: 5200, spd: 42, r: 24, fly: 1, patterns: [
    function* tempest(e) { yield* tell(e, 0.5); let a = rnd(0, 6); const d = pick([-1, 1]); for (let i = 0; i < 54; i++) { a += 0.075 * d; ring(e, e.rage ? 6 : 5, 94, { r: 4 }, a); if (i % 9 === 8) zone(G.p.x, G.p.y, 22, 0.85); yield 0.085; } },
    function* strikes(e) { e.mv = 'wander'; for (let k = 0; k < (e.rage ? 5 : 4); k++) { const o = rnd(0, 1); zone(G.p.x, G.p.y, 24, 0.85); for (let i = 0; i < 6; i++) zone(G.p.x + Math.cos(o + i * TAU / 6) * 62, G.p.y + Math.sin(o + i * TAU / 6) * 62, 22, 1.25); yield 0.6; fan(e, 5, 0.9, 112, { r: 4 }); yield 0.75; } },
    function* squall(e) { yield* tell(e, 0.5); for (let k = 0; k < (e.rage ? 6 : 5); k++) { wall(e, k % 3, 104, 4); yield e.rage ? 1 : 1.2; } },
    function* crown(e) { yield* tell(e, 0.5); for (let k = 0; k < 4; k++) { ring(e, e.rage ? 16 : 13, 130, { r: 4, shape: 'star', stop: 0.5, go: 1, gs: 175 }, k * 0.17); yield 0.6; } yield 0.7; },
    function* bloom(e) { yield* tell(e, 0.5); for (let i = 0; i < (e.rage ? 9 : 7); i++) { const s = i % 2 ? 1 : -1; ring(e, 14, 86, { r: 4, w: 0.55 * s }, i * 0.13); if (i % 3 === 2) fan(e, 3, 0.3, 130, { r: 4, shape: 'star' }); yield 0.4; } },
  ] },
];
const LAST_FLOOR = BOSSES.length - 1;

// --- looks: storybook style, same sizes and ground lines as cast.js ---------------------------------
Object.assign(CAST, {
  pengu(g, f, eye) {
    const b = BOB[f], w = [0, 2, 0, -2][f];
    for (const [x, up] of [[14, f === 1], [22, f === 3]]) g.form(oval(x, 30.8 - up, 3.4, 1.6), '#f2a654', { flat: 1 });
    g.form([[9, 17 + b], [4, 21 + b - w], [4, 27 + b - w], [9, 24 + b]], '#4d6296').form([[28, 17 + b], [33, 21 + b + w], [33, 26 + b + w], [28, 24 + b]], '#4d6296');
    g.form([[18, 5 + b], [26, 8 + b], [30, 17 + b], [29, 26 + b], [24, 31 + b], [12, 31 + b], [8, 26 + b], [7, 17 + b], [11, 8 + b]], '#5f78b0', { d: 3 });
    g.curve([[14, 12 + b], [19, 14 + b], [24, 11 + b], [28, 16 + b], [27, 26 + b], [20, 30 + b], [13, 27 + b], [11, 18 + b]], '#f7f2ea');
    g.form([[9, 8 + b], [14, 3 + b], [22, 3 + b], [27, 8 + b], [18, 10 + b]], '#ee86a6', { d: 2 }).ell(18, 2.6 + b, 2, 1.8, '#fff6ea');
    dots(g, 20, 14 + b, eye, { mouth: 'none' }); g.form([[18, 17 + b], [23, 17 + b], [20.5, 20.5 + b]], '#f2a654', { flat: 1 });
  },
  flurry(g, f, eye) {
    const b = BOB[f], w = [0, 1, 0, -1][f];
    g.form([[13, 10 + b], [10, 2 + b + w], [13, -1 + b + w], [17, 3 + b], [17, 10 + b]], '#bfe0f2').form([[21, 9 + b], [22, 1 + b - w], [26, 0 + b - w], [27, 5 + b], [25, 11 + b]], '#bfe0f2');
    g.form(oval(18, 25, 11, 7), '#cfe9f6', { d: 3, lo: '#8fb6d8' }).form(oval(19, 14.5 + b, 9, 7.6), '#d8eef8', { d: 3, lo: '#97bddc' });
    g.form([[10, 19 + b], [19, 21 + b], [28, 19 + b], [28, 22 + b], [19, 24 + b], [10, 22 + b]], '#e0607a', { flat: 1 }).form([[12, 21 + b], [9, 28 + b + w], [13, 29 + b + w], [15, 22 + b]], '#e0607a', { flat: 1 });
    g.ell(20, 27, 1, 1, '#5a6a9a').ell(20, 30, 1, 1, '#5a6a9a'); dots(g, 21, 12 + b, eye, { mouth: 'cat' });
  },
  marsh(g, f, eye) {
    const s = [0, 1, 2, 1][f];
    g.form([[8, 13 + s], [18, 10 + s], [28, 13 + s], [30 + s * 0.5, 22], [29, 30], [18, 32], [7, 30], [6 - s * 0.5, 22]], '#fbeee0', { d: 4, lo: '#d9b8b0' });
    g.form([[8, 13 + s], [18, 10 + s], [28, 13 + s], [27, 17 + s], [23, 16 + s], [20, 20 + s], [16, 17 + s], [12, 19 + s], [9, 16 + s]], '#c98a58', { d: 2 }).curve([[12, 13 + s], [18, 11.6 + s], [22, 12.6 + s], [16, 14 + s]], '#e6b482');
    g.curve([[16, 10 + s], [14, 5 + s], [18, 0 + s - (f % 2)], [22, 5 + s], [20, 10 + s]], '#f58a4a').curve([[17, 10 + s], [16, 6 + s], [18, 3 + s], [20, 7 + s], [19, 10 + s]], '#ffd76a');
    dots(g, 20, 21 + s, eye);
  },
  marshling(g, f, eye) {
    const s = [0, 1, 1, 0][f];
    g.form([[12, 20 + s], [19, 18 + s], [26, 20 + s], [27, 27], [25, 32], [13, 32], [11, 27]], '#fbeee0', { d: 2, lo: '#d9b8b0' }).form([[12, 20 + s], [19, 18 + s], [26, 20 + s], [23, 22.4 + s], [18, 21.6 + s], [14, 23 + s]], '#c98a58', { flat: 1 });
    g.curve([[18, 18 + s], [17, 15 + s], [19, 12 + s - (f % 2)], [21, 15 + s], [20, 18 + s]], '#f58a4a').set(19, 15 + s, '#ffd76a'); dots(g, 20, 24 + s, eye, { gap: 2 });
  },
  kettle(g, f, eye) {
    const b = BOB[f], w = f % 2;
    for (const x of [13, 23]) g.form(oval(x, 31, 2.6, 1.4), '#4d7a78', { flat: 1 });
    g.form([[9, 16 + b], [3, 15 + b], [1, 21 + b], [4, 27 + b], [10, 26 + b], [9, 23 + b], [6, 23 + b], [5, 20 + b], [9, 19 + b]], '#5f9a95');
    g.form([[27, 24 + b], [31, 20 + b], [31, 14 + b], [35, 12 + b], [34, 21 + b], [29, 28 + b]], '#5f9a95').ell(34 - w, 7 + b, 1.8, 1.6, '#ffffff').ell(32 + w, 3 + b, 1.4, 1.3, '#f4e8e0');
    g.form([[18, 11 + b], [26, 14 + b], [30, 21 + b], [27, 29 + b], [18, 31 + b], [10, 29 + b], [7, 21 + b], [11, 14 + b]], '#74b3ab', { d: 3 });
    g.form([[10, 14 + b], [18, 9 + b], [26, 14 + b], [18, 16 + b]], '#8fcabf', { d: 2 }).form(oval(18, 8 + b, 2.6, 2.2), '#f2b24e');
    for (const x of [11, 26]) g.ell(x, 26 + b, 1.2, 1.2, '#fbeec8'); dots(g, 19, 18 + b, eye, { mouth: 'o' });
  },
  grumble(g, f, eye) {
    const b = [0, -1, -1, 0][f];
    g.form([[5, 22 + b], [6, 16 + b], [11, 14 + b], [14, 8 + b], [21, 7 + b], [25, 12 + b], [31, 14 + b], [33, 20 + b], [29, 25 + b], [22, 25 + b], [16, 27 + b], [10, 26 + b]], '#7f86b4', { d: 4, lo: '#5a5f90', hi: '#b4badc' });
    const z = f % 2 ? 1 : 0; g.poly([[17, 26 + b], [22, 26 + b], [20, 29 + b], [23, 29 + b], [17, 34 + b + z], [18, 30.5 + b], [15, 30.5 + b]], '#ffd94f');
    dots(g, 20, 15 + b, eye, { mouth: 'none', blush: '#d88aa8' }); g.line(15, 13 + b, 17, 14 + b, '#33243c').line(25, 13 + b, 23, 14 + b, '#33243c').rect(19, 20 + b, 3, 1, '#33243c');
  },
  comet(g, f, eye) {
    const b = [0, -1, 0, 1][f], w = [0, 1, 2, 1][f];
    g.form([[17, 12 + b], [8, 8 + b - w], [1, 9 + b - w], [6, 13 + b], [0, 17 + b], [6, 19 + b], [2, 25 + b + w], [11, 24 + b], [17, 25 + b]], '#8fd6f0', { lo: '#64a8dc' }).curve([[16, 15 + b], [8, 13 + b], [5, 17 + b], [9, 20 + b], [16, 22 + b]], '#d6f4fc');
    g.form([[22, 5 + b], [25.5, 13 + b], [34, 14 + b], [28, 20 + b], [30, 29 + b], [22, 24.5 + b], [14, 29 + b], [16, 20 + b], [10, 14 + b], [18.5, 13 + b]], '#f8d866', { d: 3, lo: '#dba444' });
    dots(g, 22, 15 + b, eye);
  },
});
Object.assign(BIG, {
  sorbet(g, f, eye) {
    const s = [0, 1, 2, 1][f];
    g.form(oval(36, 60, 18, 3.6), '#c8dcec', { flat: 1 }).form([[33, 50], [39, 50], [40, 60], [32, 60]], '#dcebf5', { flat: 1 });
    g.form([[8, 38], [64, 38], [60, 48], [48, 55], [24, 55], [12, 48]], '#d4e8f5', { d: 4, lo: '#9dbcdc' });
    g.form(oval(21, 31 + s, 14, 12.5), '#a8dcc0', { d: 4 }).form(oval(52, 31 + s, 14, 12.5), '#f7dd92', { d: 4 }).form([[36, 8 + s], [48, 12 + s], [55, 24 + s], [53, 38 + s], [44, 45 + s], [28, 45 + s], [19, 38 + s], [17, 24 + s], [24, 12 + s]], '#f5a3bd', { d: 5, lo: '#d4789c' });
    g.curve([[23, 21 + s], [28, 14 + s], [33, 13 + s], [28, 20 + s], [25, 26 + s]], '#fcd3de');
    g.form([[10, 38], [62, 38], [61, 41], [11, 41]], '#f4fafd', { flat: 1 });
    g.form([[22, 13 + s], [28, 8 + s], [36, 6 + s], [45, 8 + s], [51, 14 + s], [47, 18 + s], [43, 14 + s], [38, 19 + s], [33, 14 + s], [27, 18 + s]], '#fffaf2', { d: 2, lo: '#d9cfe4' });
    g.line(38, 5 + s, 43, 0, '#8a5a4a').form(oval(36, 5 + s, 4, 3.8), '#e0455f', { d: 2 }).set(34, 3 + s, '#ffffff');
    g.form([[53, 12 + s], [62, 2 + s], [66, 5 + s], [57, 15 + s]], '#e0aa68', { d: 2 }).line(56, 11 + s, 62, 5 + s, '#b87c44');
    bigDots(g, 37, 24 + s, eye, { gap: 8, mouth: 'cat' });
  },
  toasty(g, f, eye) {
    const s = [0, 1, 2, 1][f], w = [0, 3, 5, 3][f];
    for (const d of [-1, 1]) { const X = v => 36 + d * v; g.form([[X(18), 34 + s], [X(27), 16 + s - w], [X(34), 18 + s - w], [X(32), 27 + s], [X(34), 34 + s], [X(27), 36 + s], [X(22), 42 + s]], '#f2a65a', { lo: '#cf7a3e' }); }
    g.form([[52, 54], [62, 52], [66, 44 + w * 0.4], [70, 46 + w * 0.4], [68, 56], [60, 61], [50, 60]], '#d9694c').curve([[66, 46 + w * 0.4], [67, 38 + w * 0.4], [71, 42 + w * 0.4], [70, 48 + w * 0.4]], '#ffcf5e');
    for (const x of [25, 47]) g.form(oval(x, 59, 7, 3.4), '#d9694c', { d: 2 });
    g.form([[36, 26 + s], [50, 32 + s], [55, 46], [50, 58], [36, 61], [22, 58], [17, 46], [22, 32 + s]], '#e37a58', { d: 5, lo: '#b9524a' }).curve([[36, 40 + s], [44, 43 + s], [46, 52], [36, 59], [26, 52], [28, 43 + s]], '#fbe0ac');
    for (const y of [46, 51, 55]) g.rect(30, y + (y < 50 ? s : 0), 12, 1, '#ebbf80');
    for (const d of [-1, 1]) { const X = v => 37 + d * v; g.form([[X(10), 13 + s], [X(13), 4 + s], [X(18), 2 + s], [X(17), 9 + s], [X(16), 16 + s]], '#fbe0ac', { d: 2, lo: '#d9a868' }); }
    g.form([[37, 7 + s], [51, 11 + s], [58, 22 + s], [54, 34 + s], [45, 39 + s], [29, 39 + s], [20, 34 + s], [16, 22 + s], [23, 11 + s]], '#e98662', { d: 5, lo: '#c05a50' }).curve([[22, 20 + s], [26, 13 + s], [32, 11 + s], [27, 18 + s], [24, 25 + s]], '#f9bc98');
    g.form([[28, 8 + s], [27, 1 + s], [33, 3 + s], [37, -1 + s], [41, 3 + s], [47, 1 + s], [46, 8 + s], [37, 10 + s]], '#fffaf2', { d: 2, lo: '#d9cfe4' }); // a tiny chef hat
    bigDots(g, 37, 19 + s, eye, { gap: 9 });
  },
  // short, round and fed up: open Hawaiian shirt, peach beach shorts, bald head, gray brows and big old glasses
  algo(g, f, eye) {
    const b = BOB[f], skin = '#cf9a6c', skinLo = '#a86f50', shirt = '#2f9fa6', sl = { flat: 1 };
    for (const [x, up, d] of [[27, f === 1 ? 2 : 0, -1], [45, f === 3 ? 2 : 0, 1]]) {
      g.form([[x - 4, 51 - up], [x + 4, 51 - up], [x + 4, 60 - up], [x - 4, 60 - up]], skin, { lo: skinLo }).form(oval(x + d, 61 - up, 6, 2.2), skin, sl).rect(x + d - 6, 62 - up, 12, 2, '#7a4c3c').line(x + d - 3, 60 - up, x + d, 59 - up, '#e0607a').line(x + d, 59 - up, x + d + 3, 60 - up, '#e0607a');
    }
    g.form([[19, 46 + b], [53, 46 + b], [54, 52 + b], [52, 57 + b], [38, 57 + b], [36, 53 + b], [34, 57 + b], [20, 57 + b], [18, 52 + b]], '#ffb995', { d: 2, lo: '#dd8a72' }); // shorts
    g.line(22, 55 + b, 32, 55 + b, '#fff0dc').line(40, 55 + b, 50, 55 + b, '#fff0dc');
    for (const d of [-1, 1]) { const X = v => 36 + d * v, w = d * [0, 1, 0, -1][f]; g.form([[X(17), 37 + b], [X(22), 41 + b], [X(23), 48 + b + w], [X(19), 50 + b + w], [X(16), 45 + b]], skin, { lo: skinLo }); } // arms
    g.form([[36, 31 + b], [47, 34 + b], [51, 42 + b], [49, 49 + b], [36, 51.5 + b], [23, 49 + b], [21, 42 + b], [25, 34 + b]], skin, { d: 4, lo: '#b9805a' }); // tummy
    g.rect(36, 46 + b, 1, 2, skinLo).line(31, 38 + b, 34, 39 + b, '#b9805a').line(38, 39 + b, 41, 38 + b, '#b9805a');
    for (const d of [-1, 1]) { // shirt, open down the middle
      const X = v => 36 + d * v;
      g.form([[X(5), 31 + b], [X(14), 32 + b], [X(21), 37 + b], [X(24), 43 + b], [X(18), 45 + b], [X(18), 51 + b], [X(11), 52.5 + b], [X(10), 43 + b], [X(8), 36 + b]], shirt, { d: 2, lo: '#22757f', hi: '#5cc4c4' });
      g.curve([[X(3), 31 + b], [X(10), 31 + b], [X(11), 37 + b], [X(6), 36 + b]], '#7fd6d0');
      for (const [x, y, c] of [[15, 37, '#ff8fa8'], [20, 41, '#ffe27a'], [14, 47, '#ffe27a'], [13, 42, '#ffffff']]) { const u = X(x); for (const [i, j] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) g.set(u + i, y + j + b, c); g.set(u, y + b, '#e8604a'); }
      g.line(X(16), 50 + b, X(14), 49 + b, '#8fdc86').line(X(18), 34 + b, X(17), 36 + b, '#8fdc86');
    }
    // head
    for (const x of [18, 54]) g.form(oval(x, 20 + b, 3, 3.6), skin, { lo: skinLo });
    g.form([[36, 2 + b], [47, 5 + b], [53, 14 + b], [52, 26 + b], [45, 32 + b], [36, 33.5 + b], [27, 32 + b], [20, 26 + b], [19, 14 + b], [25, 5 + b]], skin, { d: 3, lo: '#b9805a' });
    g.curve([[25, 11 + b], [29, 6 + b], [36, 4.5 + b], [34, 7 + b], [28, 11 + b]], '#f3cfa4').rect(39, 5 + b, 2, 1, '#f3cfa4'); // shiny bald head
    g.line(32, 12 + b, 40, 12 + b, '#b9805a');
    bigDots(g, 36, 18 + b, eye, { gap: 8, mouth: 'none', blush: '#dd7f66' });
    g.rect(30, 26 + b, 13, 3, skin); if (eye === 'hurt') g.ell(36.5, 28 + b, 1.8, 2, '#a83d58'); else g.rect(34, 27 + b, 5, 1, '#33243c').set(33, 28 + b, '#33243c').set(39, 28 + b, '#33243c'); // a proper frown
    g.ell(36.5, 23.5 + b, 2.4, 1.9, '#dda97b').rect(35, 25 + b, 3, 1, skinLo);
    for (const x of [28, 44]) for (let i = 0; i < 40; i++) g.set(x + 0.5 + Math.cos(i * TAU / 40) * 6, 21 + b + Math.sin(i * TAU / 40) * 5.4, i > 22 && i < 32 ? '#a8785a' : '#5c3f3a'); // glasses
    g.rect(34, 20 + b, 5, 1, '#5c3f3a').line(19, 19 + b, 22, 20 + b, '#5c3f3a').line(50, 20 + b, 53, 19 + b, '#5c3f3a').set(25, 18 + b, '#ffffff').set(24, 19 + b, '#ffffff').set(41, 18 + b, '#ffffff').set(40, 19 + b, '#ffffff');
    g.line(23, 12 + b, 31, 15 + b, '#6b6672', 2).line(41, 15 + b, 48, 12 + b, '#6b6672', 2); // bushy brows
  },
  cumula(g, f, eye) {
    const s = [0, -1, -2, -1][f], z = f % 2 ? 2 : 0;
    for (const [x, h] of [[18, 0], [54, 1]]) g.poly([[x, 50 + s], [x + 7, 50 + s], [x + 4, 55 + s], [x + 8, 55 + s], [x - 2, 65 + s - (h ? z : 2 - z)], [x + 1, 58 + s], [x - 3, 58 + s]], '#ffd94f');
    g.form([[5, 44 + s], [4, 34 + s], [12, 28 + s], [15, 17 + s], [27, 12 + s], [38, 10 + s], [51, 14 + s], [58, 25 + s], [67, 31 + s], [69, 42 + s], [61, 51 + s], [49, 51 + s], [40, 56 + s], [29, 52 + s], [15, 53 + s]], '#969cd0', { d: 7, lo: '#646aa4', hi: '#c9cdee' });
    g.curve([[16, 27 + s], [22, 18 + s], [31, 15 + s], [25, 22 + s], [20, 31 + s]], '#c3c8ec').curve([[56, 33 + s], [63, 35 + s], [64, 41 + s], [58, 43 + s]], '#b0b6e0');
    g.form([[24, 14 + s], [21, 2 + s], [30, 8 + s], [37, -1 + s], [44, 8 + s], [53, 2 + s], [50, 14 + s], [37, 17 + s]], '#f2c24e', { d: 3 }).ell(37, 10 + s, 2.2, 2.4, '#6fe0ff').ell(28, 11 + s, 1.4, 1.4, '#e0557a').ell(46, 11 + s, 1.4, 1.4, '#e0557a');
    bigDots(g, 38, 29 + s, eye, { gap: 10, mouth: 'cat' }); if (eye === 'big') g.line(24, 26 + s, 29, 28 + s, '#33243c').line(52, 26 + s, 47, 28 + s, '#33243c');
  },
});
Object.assign(FOE_ANIM, {
  pengu:     { amp: 0.09, rate: 6.4, hop: 1.4, waddle: 0.16, emit: ['flake', 2] },
  flurry:    { amp: 0.1, rate: 6, hop: 2.4, emit: ['flake', 3] },
  marsh:     { amp: 0.12, rate: 5.6, hop: 2, emit: ['ember', 2.4] },
  marshling: { amp: 0.14, rate: 8, hop: 3, emit: ['ember', 1.4] },
  kettle:    { amp: 0.08, rate: 5, hop: 1, waddle: 0.08, emit: ['puffball', 2.4] },
  grumble:   { amp: 0.07, rate: 4, float: 8, drift: 3, sway: 0.06, emit: ['volt', 3] },
  comet:     { amp: 0.06, rate: 5, float: 6, drift: 3, sway: 0.16, emit: ['twinkle', 5] },
  sorbet:    { amp: 0.05, rate: 4.6, sway: 0.03, emit: ['flake', 6] },
  toasty:    { amp: 0.05, rate: 4.4, emit: ['ember', 8] },
  algo:      { amp: 0.035, rate: 3.6, waddle: 0.045, emit: ['puffball', 2] },
  cumula:    { amp: 0.035, rate: 2.8, float: 8, drift: 5, sway: 0.04, orbit: [4, 42, 'volt'], emit: ['volt', 5] },
});
MOTE.leaf = { vy: 15, sway: 24, life: 1.8, spin: 1.6 };
function buildUpper() {
  const mk = (w, h, fn) => { const g = new Pix(w, h); fn(g); return g; };
  SPR.fx.leaf = mk(8, 6, g => g.ell(4, 3, 3.4, 2.2, '#e8704a').line(1, 3, 6, 3, '#ffc27a').set(7, 3, '#a8563e')).canvas();
  for (const id in CAST) { // where a champion's crown sits: the highest pixel of each monster, measured from its feet
    const c = SPR.foe[id].f[0], d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let i = 3; while (!d[i]) i += 4;
    const y = Math.floor(i / 4 / c.width); let n = 0, sum = 0; for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { sum += x; n++; }
    SPR.foe[id].top = [sum / n + 0.5 - c.width / 2, c.height - y];
  }
  SPR.fx.crown = mk(13, 9, g => g.poly([[1, 8], [1, 2], [4, 5], [6.5, 0.5], [9, 5], [12, 2], [12, 8]], '#ffd94f').rect(2, 6, 9, 1, '#fff3b0').set(6, 4, '#ff7ab4')).outline(true).canvas();
}
