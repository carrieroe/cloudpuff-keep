'use strict';
// Style study only: nothing in the game loads this file.
// Crisp chibi pixels: big heads and hats, hard-edged shadows that shift in hue, bright colours, real eyes, small gold details.

const C = { // [light, base, shade, deep]
  navy: ['#6a82ea', '#4250b4', '#2d3085', '#1e1c58'], red: ['#ff8a8c', '#ec4463', '#b42a5e', '#7c1c50'],
  hair: ["#7f7ac8", "#433c72", "#2e2856", "#211c40"], skin: ['#fbdca8', '#e9bb80', '#c08350', '#8f5638'],
  gold: ['#fff3a8', '#ffcb3d', '#e58a2b', '#a9521f'], fur: ['#ffffff', '#fff3ea', '#d6c3ea', '#a58fcb'],
  pink: ['#ffc2d6', '#ff86ae', '#d9528f', '#9a3378'], cat: ['#ffd27a', '#fb9f3f', '#d8662c', '#993c2b'],
  bear: ['#d49a63', '#a9683f', '#7b4236', '#532b30'], cream: ['#fffbe6', '#ffeac0', '#e8b98c', '#b57d68'],
  teal: ['#8ff0cf', '#36bfa4', '#1f8793', '#1d5675'], leaf: ['#c9f27a', '#63c25c', '#2b8f65', '#1d5f5c'],
  plum: ['#c79aff', '#8f5fe0', '#6339b0', '#3f2380'], bolt: ['#ffffff', '#b8f6ff', '#3cc8ff', '#2a78e0'],
  tan: ['#f5c08e', '#d99362', '#ab6448', '#7a4038'], clay: ['#ffab78', '#e8744a', '#b34a40', '#78303c'], ink: '#231a38',
};

// one body part: a smooth shape (or [cx, cy, rx, ry]), then shading that can never leave it
function part(g, shape, base, shade) {
  const q = new Pix(g.w, g.h), fill = p => typeof shape[0] === 'number' ? p.ell(...shape, base) : p.curve(shape, base);
  fill(q); const mask = q.d.slice(); if (shade) shade(q);
  mask.forEach((m, i) => { if (m) g.d[i] = q.d[i]; });
  return g;
}
function stamp(g, x, y, rows, pal) { rows.forEach((r, j) => [...r].forEach((k, i) => { if (pal[k]) g.set(x + i, y + j, pal[k]); })); return g; }
function lay(g, src, dx, dy) { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const c = src.get(x, y); if (c) g.set(x + dx, y + dy, c); } }
// painterly finish: neighbouring tones melt into each other by one pixel, then every edge gets a deeper, warmer shade of the colour it touches. Never black
const soft = c => { const [r, g, b] = rgb(c); const m = mix(mix("#" + [r, g, b].map(v => Math.round(v * 0.58).toString(16).padStart(2, "0")).join(""), "#7a3f86", 0.24), c, 0.12); return m; };
const gap = (a, b) => { const p = rgb(a), q = rgb(b); return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]); };
// brushwork: soft dabs of warm light and lilac shadow drift across every colour; whites and ink stay clean so eyes keep their sparkle
function dab(g) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = g.get(x, y); if (!c) continue; const [r, q, b] = rgb(c), l = r + q + b; if (l < 190) continue; if (l > 745) { if (g.get(x - 2, y) && g.get(x + 2, y) && g.get(x, y + 2) && l === 765 && rgb(g.get(x, y + 2))[0] > 150) g.set(x, y, mix(c, "#ffe9dc", 0.3)); continue; }
    const v = noise(x / 5.5, y / 3.2, 3) * 0.7 + noise(x / 2.3, y / 1.8, 8) * 0.3; if (v > 0.6) g.set(x, y, mix(c, "#ffe6b8", 0.17)); else if (v < 0.4) g.set(x, y, mix(c, r > b + 30 ? "#d45fa8" : "#a48ff5", 0.17)); }
  return g;
}
function melt(g) {
  const s = g.d.slice(), at = (x, y) => y < g.h && x < g.w ? s[y * g.w + x] : null;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = at(x, y), d = at(x, y + 1); if (c && d && c !== d && at(x, y + 2) === d && gap(c, d) > 20 && gap(c, d) < 190 && (at(x - 1, y) === c || at(x + 1, y) === c)) g.set(x, y, mix(c, d, 0.5)); }
  return g;
}
function rim(g, clean) {
  melt(g); if (!clean) dab(g); const add = [], lum = q => { const r = rgb(q); return r[0] + r[1] + r[2]; };
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (!g.get(x, y)) { const n = [g.get(x - 1, y), g.get(x + 1, y), g.get(x, y - 1), g.get(x, y + 1)].filter(Boolean); if (n.length) add.push([x, y, soft(n.sort((a, b) => lum(a) - lum(b))[0])]); }
  for (const [x, y, c] of add) g.set(x, y, c); return g;
}

// three-quarter eyes looking right; (x, y) = top left of the near eye
function eyes(g, x, y, gap, iris, mood = 'open') {
  const P = { k: C.ink, w: '#ffffff', i: iris[1], d: iris[2] };
  const art = { open: ['kkk', 'wik', 'wdk', 'wd.'], shut: ['...', '...', 'k.k', '.k.'], happy: ['...', '.k.', 'k.k', '...'], cross: ['k..', 'kkk', 'wdk', '.d.'] }[mood];
  stamp(g, x, y, art, P); stamp(g, x + gap, y, mood === 'cross' ? ['..k', 'kkk', 'wdk', '.d.'] : art, P);
}
const bob = f => [0, -1, 0, -1][f], stepL = f => f === 1 ? 2 : 0, stepR = f => f === 3 ? 2 : 0;

function thunderKnife(g, x, y) {
  stamp(g, x, y, ['.......b.', '......bb.', '.....bWb.', '....bWcb.', '...bWcb..', '..bWcb...', 'ggbcb....', '.gGb.....', 'rrgg.....', 'Rr.g.....'], { b: C.bolt[2], W: C.bolt[0], c: C.bolt[1], g: C.gold[1], G: C.gold[0], r: C.red[1], R: C.red[2] });
}
// the witch's hat: huge tilted brim, a crown that flops back, a red band with a lightning buckle
function hat(g, x, y) {
  const P = a => a.map(([i, j]) => [x + i * 0.88, y + j * 0.9]), N = C.navy;
  part(g, P([[-25, 7], [-17, 1], [0, 0], [16, -4], [25, -5], [26, 0], [19, 6], [6, 5], [-7, 8], [-18, 12]]), N[3]);
  part(g, P([[-26, 6], [-19, -1], [-6, -5], [10, -10], [22, -10], [26, -7], [26, -3], [20, 0], [7, 0], [-6, 3], [-18, 9]]), N[1], q => q
    .curve(P([[-26, 7], [-18, 9], [-6, 3], [7, 0], [20, 0], [27, -5], [20, -3], [7, -3], [-7, 0], [-18, 5]]), N[2])
    .curve(P([[-22, 3], [-17, -1], [-10, -3], [-12, 0], [-18, 3]]), N[0]));
  part(g, P([[-12, -1], [-11, -9], [-14, -14], [-20, -14], [-25, -10], [-24, -17], [-17, -22], [-7, -22], [2, -18], [8, -12], [12, -7], [2, -3]]), N[1], q => q
    .curve(P([[-12, 0], [-11, -9], [-14, -14], [-25, -9], [-20, -16], [-12, -17], [-7, -11], [-5, 0]]), N[2])
    .curve(P([[-12, 0], [-11, -9], [-14, -14], [-10, -13], [-8, -7], [-9, 0]]), N[3])
    .curve(P([[-9, -21], [-2, -19], [4, -14], [2, -13], [-4, -17]]), N[0]));
  part(g, P([[-13, 1], [-12, -5], [-2, -7], [10, -11], [14, -7], [4, -3], [-5, -1]]), C.red[1], q => q.curve(P([[-14, 2], [-12, -5], [-7, -6], [-7, 0]]), C.red[2]).curve(P([[4, -9], [10, -11], [12, -9], [5, -7]]), C.red[0]));
  stamp(g, x - 2, y - 10, ['.ggggg.', 'gGnnWng', 'GnnWnng', 'gnWWWng', 'gnnWnno', 'gnWnngo', '.ggooo.'], { g: C.gold[1], G: C.gold[0], o: C.gold[2], n: N[3], W: C.bolt[1] });
  part(g, [x - 21, y - 8, 2.6, 2.6], C.bolt[2], q => q.rect(x - 22, y - 10, 2, 2, C.bolt[1])); g.set(x - 22, y - 10, '#ffffff').set(x - 25, y - 12, C.bolt[2]).set(x - 18, y - 5, C.bolt[1]);
}
// Carrie from the neck up; (x, y) is the middle of her face
function carrieHead(g, x, y, mood) {
  const P = a => a.map(([i, j]) => [x + i, y + j]), H = C.hair, K = C.skin;
  part(g, [x + 0.5, y + 0.3, 9.4, 8.2], K[1], q => q.curve(P([[-9, 3], [-3, 6], [5, 6], [9, 2], [9, 9], [-9, 9]]), K[2]).curve(P([[-9, -8], [9, -8], [9, -5], [0, -5], [-5, -1], [-6, 5], [-11, 5]]), K[2]));
  eyes(g, x - 3, y - 2, 8, ['', '#b8622e', '#6a2f2c'], mood);
  g.rect(x - 5, y + 3, 2, 1, '#e07a5e').rect(x + 6, y + 3, 2, 1, '#e07a5e').rect(x + 1, y + 4, 2, 1, C.red[3]).set(x + 2, y + 1, K[2]);
  part(g, P([[-12, -8], [0, -9], [9, -8], [11, -3], [11, 2], [9, -3], [6, -5], [3, -3], [1, -5], [-3, -2], [-6, 1], [-6, 8], [-8, 13], [-11, 10], [-13, 2]]), H[1], q => q
    .curve(P([[-13, -2], [-10, -1], [-8, 6], [-6, 12], [-12, 13], [-14, 4]]), H[2]).line(x - 8, y - 4, x - 7, y + 4, H[0], 1).line(x - 4, y - 5, x - 5, y - 1, H[0], 1).line(x + 3, y - 6, x + 5, y - 5, H[0], 1));
}
function carrieCoat(g) {
  const N = C.navy;
  part(g, [[21, 41], [30, 40], [36, 43], [39, 51], [38, 54], [28, 55], [17, 54], [16, 50]], N[1], q => q.curve([[14, 48], [21, 41], [23, 46], [21, 56], [14, 56]], N[2]).curve([[33, 42], [37, 47], [38, 52], [35, 50]], N[0]).line(29, 43, 30, 56, N[3]).rect(14, 53, 28, 2, C.red[1]).rect(14, 53, 9, 2, C.red[2]));
  part(g, [[18, 43], [24, 39], [33, 39], [37, 42], [32, 45], [27, 46], [21, 46]], C.red[1], q => q.curve([[17, 44], [23, 40], [25, 46], [20, 47]], C.red[2]).line(30, 41, 34, 42, C.red[0]));
  stamp(g, 28, 42, ['.gg.', 'gGgo', 'gggo', '.oo.'], { g: C.gold[1], G: C.gold[0], o: C.gold[2] });
}
function carrie(g, f, mood) {
  const H = C.hair, N = C.navy, u = new Pix(g.w, g.h), sw = [0, 1, 0, -1][f];
  const leg = (x, up, far) => { g.rect(x, 53, 4, 5 - up, N[far ? 3 : 2]).rect(x, 55 - up, 4, 1, C.red[far ? 2 : 1]); part(g, [[x - 1, 58 - up], [x + 4, 57 - up], [x + 7, 60 - up], [x + 6, 62 - up], [x - 1, 62 - up]], C.red[far ? 2 : 1], q => q.rect(x - 2, 61 - up, 10, 1, C.red[3]).rect(x, 57 - up, 3, 1, C.red[0])); };
  leg(29, stepR(f), 1); leg(21, stepL(f));
  part(u, [[19, 24], [13, 30], [12, 37], [7, 42], [9 - sw, 47], [5 - sw, 51], [12, 54], [20, 52], [27, 46], [30, 30]], H[1], q => q.curve([[12, 37], [7, 42], [9 - sw, 47], [4 - sw, 51], [12, 55], [22, 52], [16, 48], [14, 42]], H[2]).line(16, 32, 14, 40, H[0]).line(18, 36, 15, 46, H[0]));
  carrieCoat(u); thunderKnife(u, 41, 40 + sw);
  part(u, [[33, 43], [37, 43], [43, 47 + sw], [43, 51 + sw], [38, 50 + sw], [34, 48]], N[1], q => q.curve([[33, 46], [38, 48 + sw], [43, 52 + sw], [36, 52]], N[2]).rect(41, 44 + sw, 2, 10, C.red[1])); u.ell(43.5, 49.5 + sw, 1.9, 1.9, C.skin[1]).set(43, 50 + sw, C.skin[2]);
  carrieHead(u, 28, 34, mood); hat(u, 27, 25); lay(g, u, 0, bob(f));
}
function carrieBroom(g) {
  const H = C.hair, T = C.tan, u = new Pix(g.w, g.h);
  part(g, [[22, 55], [16, 50], [6, 48], [1, 51], [4, 54], [0, 57], [5, 59], [2, 62], [12, 63], [20, 60]], C.gold[2], q => q.curve([[2, 50], [10, 49], [20, 54], [12, 54], [5, 53]], C.gold[1]).curve([[0, 60], [10, 59], [20, 57], [18, 62], [4, 65]], C.gold[3]).line(5, 57, 16, 57, C.gold[3]).line(6, 50, 13, 51, C.gold[0]));
  g.rect(20, 56, 44, 3, T[2]).rect(20, 56, 44, 1, T[0]).rect(20, 57, 44, 1, T[1]).rect(19, 53, 3, 8, C.red[1]).rect(19, 58, 3, 3, C.red[2]).set(19, 54, C.red[0]);
  part(u, [[22, 24], [15, 28], [13, 33], [6, 34], [9, 38], [3, 42], [11, 45], [20, 45], [28, 40], [31, 30]], H[1], q => q.curve([[6, 34], [9, 38], [2, 42], [11, 46], [22, 45], [16, 41], [13, 37]], H[2]).line(17, 31, 12, 37, H[0]).line(20, 34, 15, 41, H[0]));
  carrieCoat(u); lay(g, u, 3, 2); const v = new Pix(g.w, g.h);
  part(g, [[30, 55], [38, 54], [41, 58], [37, 63], [32, 62]], C.navy[2], q => q.rect(30, 59, 12, 1, C.red[1])); part(g, [[31, 62], [37, 62], [39, 66], [30, 66]], C.red[1], q => q.rect(29, 65, 12, 2, C.red[3]));
  part(g, [[37, 46], [42, 47], [47, 54], [45, 58], [40, 53]], C.navy[1], q => q.curve([[36, 48], [41, 52], [45, 59], [38, 56]], C.navy[2])); g.ell(47, 57, 2.2, 2, C.skin[1]).set(46, 58, C.skin[2]);
  carrieHead(v, 28, 34, 'happy'); hat(v, 27, 25); lay(g, v, 4, 2);
  g.set(1, 46, C.bolt[1]).rect(8, 41, 1, 3, C.bolt[1]).rect(7, 42, 3, 1, C.bolt[1]).set(8, 42, '#ffffff');
}

// shared plush-animal body: boots, coat, near arm
function outfit(g, u, f, coat, boot, fur) {
  const leg = (x, up, far) => part(g, [[x, 53 - up], [x + 5, 53 - up], [x + 8, 58 - up], [x + 7, 62 - up], [x - 1, 62 - up], [x - 1, 57]], boot[far ? 2 : 1], q => { q.rect(x - 2, 60 - up, 12, 3, boot[far ? 3 : 2]); if (!far) q.rect(x + 1, 56 - up, 2, 2, boot[0]); });
  leg(29, stepR(f), 1); leg(19, stepL(f));
  part(u, [[20, 39], [32, 39], [38, 45], [40, 53], [38, 56], [28, 57], [17, 56], [15, 52], [16, 44]], coat[1], q => q.curve([[13, 46], [20, 39], [21, 48], [26, 55], [40, 54], [38, 59], [14, 59]], coat[2]).curve([[33, 41], [37, 46], [38, 50], [35, 49]], coat[0]));
}
function paw(u, f, coat, fur) { const s = [0, 1, 0, -1][f]; part(u, [[33, 43], [38, 43], [43, 47 + s], [42, 51 + s], [37, 50 + s], [33, 48]], coat[1], q => q.curve([[32, 46], [38, 49 + s], [44, 51 + s], [36, 54]], coat[2])); part(u, [43.5, 49 + s, 2.6, 2.4], fur[1], q => q.rect(40, 50 + s, 8, 3, fur[2])); }

function mochi(g, f, mood) {
  const F = C.fur, K = C.pink, u = new Pix(g.w, g.h), s = [0, 1, 0, -1][f];
  part(u, [14, 50, 4, 4], F[1], q => q.rect(8, 51, 12, 5, F[2]));
  outfit(g, u, f, K, C.plum, F);
  part(u, [[16, 51], [40, 51], [41, 56], [36, 58], [33, 56], [29, 59], [25, 56], [21, 58], [15, 56]], F[0], q => q.rect(12, 55, 34, 6, F[2])); u.rect(18, 50, 21, 1, K[2]);
  // ears: one up, one folded
  part(u, [[17, 21], [14, 10], [15, 2], [20, 1], [24, 8], [26, 19]], F[1], q => q.curve([[13, 0], [16, 3], [17, 12], [20, 22], [12, 22]], F[2]).curve([[19, 18], [18, 8], [19, 4], [22, 10], [23, 18]], K[0]).curve([[19, 18], [18, 8], [20, 10], [21, 18]], K[1]));
  part(u, [[29, 19], [31, 10], [37, 5], [45, 6], [49, 13], [47, 18], [42, 14], [38, 14], [36, 21]], F[1], q => q.curve([[42, 14], [47, 18], [50, 12], [44, 10], [38, 12], [35, 20]], F[2]));
  part(u, [[12, 31], [15, 22], [23, 17], [34, 17], [42, 23], [43, 33], [38, 40], [28, 42], [17, 40]], F[1], q => q.curve([[10, 26], [15, 30], [18, 37], [28, 39], [39, 37], [44, 31], [44, 44], [10, 44]], F[2]).curve([[19, 22], [24, 19], [29, 19], [24, 22], [20, 25]], F[0]));
  gloss(u, 23, 26, 12, '#ff6fa5', mood); u.rect(20, 32, 4, 2, K[0]).rect(39, 32, 3, 2, K[0]).rect(31, 31, 2, 1, K[2]).set(30, 33, C.ink).set(31, 34, C.ink).set(32, 33, C.ink).set(33, 34, C.ink).set(34, 33, C.ink);
  // carrot brooch collar and a big bow
  part(u, [[19, 40], [28, 42], [38, 39], [39, 43], [28, 46], [18, 44]], F[0], q => q.line(18, 44, 39, 44, F[2], 2)); stamp(u, 28, 42, ['.l.l', '.ll.', 'oOo.', 'oOc.', '.o..'], { l: C.leaf[1], o: C.cat[1], O: C.cat[0], c: C.cat[2] });
  part(u, [[19, 20], [12, 13], [8, 17], [9, 25], [13, 26]], K[1], q => q.curve([[8, 20], [14, 21], [19, 20], [13, 27], [7, 27]], K[2]).line(11, 17, 14, 18, K[0])); part(u, [[20, 20], [27, 13], [31, 17], [29, 25], [25, 25]], K[1], q => q.curve([[20, 20], [26, 21], [31, 20], [29, 27], [23, 26]], K[2]).line(25, 17, 28, 16, K[0])); part(u, [20, 20.5, 2.8, 2.8], K[2], q => q.rect(18, 18, 3, 2, K[1]));
  paw(u, f, K, F); // carrot popper
  part(u, [[42, 45 + s], [47, 42 + s], [52, 43 + s], [58, 46 + s], [52, 49 + s], [45, 50 + s]], C.cat[1], q => q.curve([[42, 48 + s], [50, 47 + s], [59, 46 + s], [50, 52 + s]], C.cat[2]).line(47, 43 + s, 51, 44 + s, C.cat[0]).line(49, 46 + s, 49, 47 + s, C.cat[3]).line(53, 45 + s, 53, 46 + s, C.cat[3]));
  stamp(u, 37, 40 + s, ['.l..l', 'll.l.', '.lLll', 'dlLL.', '.dll.'], { l: C.leaf[1], L: C.leaf[0], d: C.leaf[2] }); lay(g, u, 0, bob(f));
}

function purrin(g, f, mood) {
  const F = C.cat, B = C.navy, W = C.cream, u = new Pix(g.w, g.h), s = [0, 1, 0, -1][f];
  part(u, [[19, 54], [11, 54], [5, 48], [6, 40 + s], [2, 35 + s], [5, 30 + s], [11, 33 + s], [12, 41], [13, 47], [20, 49]], F[1], q => q.curve([[20, 55], [10, 55], [4, 47], [7, 46], [12, 50], [20, 51]], F[2]).rect(0, 28, 14, 7 + s, W[1]).rect(5, 40, 9, 2, F[3]).rect(4, 45, 8, 2, F[3]));
  outfit(g, u, f, B, C.bear, F);
  u.line(29, 45, 30, 55, B[3]); for (const y of [47, 51]) u.rect(26, y, 2, 2, C.gold[1]).set(26, y, C.gold[0]);
  for (const [a, c, d] of [[[[14, 27], [12, 14], [15, 10], [26, 18]], F[1], [[15, 23], [15, 14], [22, 19]]], [[[32, 18], [42, 9], [45, 13], [43, 27]], F[1], [[36, 18], [42, 13], [42, 22]]]]) part(u, a, c, q => q.poly(d, C.pink[1]));
  part(u, [[11, 32], [13, 23], [21, 17], [34, 17], [43, 22], [45, 32], [40, 39], [28, 42], [16, 39]], F[1], q => q.curve([[8, 26], [13, 31], [18, 38], [28, 39], [40, 37], [46, 29], [46, 44], [8, 44]], F[2]).curve([[23, 33], [28, 30], [38, 30], [43, 34], [38, 40], [27, 40]], W[1]).curve([[22, 36], [30, 38], [43, 35], [38, 42], [26, 42]], W[2]).rect(27, 15, 2, 7, F[3]).rect(31, 15, 2, 8, F[3]).rect(35, 15, 2, 6, F[3]).rect(10, 30, 5, 2, F[3]).rect(11, 34, 5, 2, F[3]).curve([[17, 22], [21, 19], [25, 18], [20, 23]], F[0]));
  gloss(u, 23, 26, 13, '#4fe08a', mood); u.rect(31, 31, 3, 1, C.pink[2]).set(32, 32, C.pink[2]).set(30, 34, C.ink).set(31, 35, C.ink).set(32, 34, C.ink).set(33, 35, C.ink).set(34, 34, C.ink).rect(21, 32, 3, 2, C.clay[0]);
  // sailor collar, red tie, gold bell
  part(u, [[16, 41], [28, 43], [40, 39], [41, 45], [34, 46], [29, 49], [22, 47], [15, 47]], '#ffffff', q => q.curve([[15, 44], [28, 46], [41, 43], [40, 48], [29, 50], [14, 48]], C.fur[2]).line(16, 45, 23, 45, B[0]).line(34, 44, 41, 43, B[0]));
  part(u, [[28, 43], [24, 42], [22, 46], [28, 46], [34, 46], [34, 41]], C.red[1], q => q.line(22, 46, 34, 46, C.red[2])); part(u, [29, 45.5, 2.7, 2.7], C.gold[1], q => q.rect(26, 47, 8, 2, C.gold[2]).rect(27, 43, 2, 2, C.gold[0])); u.set(29, 46, C.ink);
  // small captain's cap, tipped over one ear
  part(u, [[17, 19], [15, 11], [22, 6], [33, 7], [38, 13], [35, 18], [26, 17]], '#ffffff', q => q.curve([[14, 14], [22, 15], [38, 13], [36, 20], [16, 21]], C.fur[2])); part(u, [[17, 20], [17, 15], [26, 14], [36, 15], [37, 19], [27, 18]], B[2], q => q.line(17, 16, 36, 15, B[1])); part(u, [[26, 18], [36, 17], [42, 20], [38, 22], [30, 21]], B[3]); stamp(u, 27, 11, ['.g.', 'gGg', '.g.', 'ogo'], { g: C.gold[1], G: C.gold[0], o: C.gold[2] });
  paw(u, f, B, F); // guppy gun
  part(u, [[43, 47 + s], [47, 42 + s], [54, 41 + s], [59, 45 + s], [55, 50 + s], [47, 50 + s]], C.teal[1], q => q.curve([[42, 48 + s], [50, 47 + s], [60, 46 + s], [54, 53 + s]], C.teal[2]).line(48, 43 + s, 53, 42 + s, C.teal[0])); part(u, [[44, 47 + s], [39, 43 + s], [38, 47 + s], [39, 51 + s]], C.teal[2]); part(u, [[48, 43 + s], [49, 38 + s], [53, 42 + s]], C.teal[2]); u.rect(54, 43 + s, 2, 2, '#ffffff').set(55, 44 + s, C.ink).rect(58, 45 + s, 2, 2, C.pink[1]); lay(g, u, 0, bob(f));
}

function kuma(g, f, mood) {
  const F = C.bear, R = C.red, G = C.gold, W = C.cream, u = new Pix(g.w, g.h), s = [0, 1, 0, -1][f];
  outfit(g, u, f, R, F, F);
  part(u, [[14, 43], [20, 39], [34, 39], [41, 45], [43, 54], [39, 58], [28, 59], [15, 57], [12, 50]], R[1], q => { q.curve([[10, 46], [17, 41], [18, 50], [26, 56], [44, 54], [40, 62], [10, 62]], R[2]); for (let x = 14; x < 44; x += 4) q.set(x, 50, W[1]).set(x + 1, 49, W[1]).set(x + 2, 50, W[1]); q.rect(8, 52, 40, 1, W[1]).rect(8, 56, 40, 4, R[3]); });
  for (const [x, y] of [[14.5, 17], [40, 16]]) part(u, [x, y, 5.6, 5.6], F[1], q => q.ell(x + 0.5, y + 1, 3.2, 3.2, F[2]).ell(x + 0.5, y + 1.5, 2, 2, C.tan[1]));
  part(u, [[9, 31], [12, 21], [21, 15], [34, 15], [44, 21], [46, 32], [40, 40], [28, 42], [15, 40]], F[1], q => q.curve([[6, 25], [11, 30], [16, 37], [28, 39], [41, 37], [48, 28], [48, 44], [6, 44]], F[2]).curve([[16, 21], [22, 17], [28, 17], [21, 21], [17, 25]], F[0]).ell(34, 33.5, 7, 5, W[1]).curve([[26, 36], [34, 37], [42, 34], [40, 41], [28, 41]], W[2]));
  gloss(u, 21, 24, 14, '#ff9a4c', mood); u.rect(32, 30, 5, 2, C.ink).rect(33, 32, 3, 1, C.ink).set(33, 30, '#8c7aa8').set(34, 34, F[3]).set(32, 35, F[3]).set(33, 36, F[3]).set(34, 35, F[3]).set(35, 36, F[3]).set(36, 35, F[3]).rect(19, 31, 4, 2, C.clay[1]);
  // knitted hat
  part(u, [[14, 20], [15, 10], [23, 5], [33, 5], [40, 11], [41, 19], [28, 17]], C.teal[1], q => { q.curve([[12, 8], [17, 10], [19, 22], [12, 22]], C.teal[2]); for (let x = 18; x < 42; x += 5) q.line(x, 7, x, 16, C.teal[2]); q.curve([[22, 7], [28, 5], [31, 8], [24, 10]], C.teal[0]); });
  part(u, [[13, 21], [14, 16], [28, 14], [41, 15], [42, 20], [28, 19]], W[1], q => { for (let x = 13; x < 44; x += 3) q.line(x, 14, x, 22, W[2]); }); part(u, [28, 4.5, 4.2, 4], W[1], q => q.rect(22, 5, 12, 5, W[2]).rect(25, 2, 3, 2, W[0]));
  // scarf
  part(u, [[13, 44], [10, 50 + s], [5, 54 + s], [11, 58 + s], [17, 52], [19, 45]], G[2], q => q.line(5, 54 + s, 12, 57 + s, G[3], 2)); part(u, [[14, 40], [28, 43], [42, 39], [43, 44], [29, 48], [14, 46]], G[1], q => q.curve([[12, 43], [28, 46], [44, 42], [42, 49], [14, 49]], G[2]).line(20, 41, 19, 48, G[3]).line(34, 41, 35, 48, G[3]).line(24, 42, 31, 43, G[0]));
  paw(u, f, R, F); // popcorn tub
  part(u, [[43, 43 + s], [58, 43 + s], [56, 55 + s], [46, 55 + s]], '#ffffff', q => { for (const x of [44, 50, 56]) q.rect(x, 40, 3, 20, R[1]); q.rect(40, 53 + s, 20, 3, C.fur[2]); for (const x of [44, 50, 56]) q.rect(x, 53 + s, 3, 3, R[2]); });
  for (const [x, y] of [[45, 42], [50, 40], [55, 42], [48, 38], [53, 38], [51, 43]]) part(u, [x, y + s, 2.8, 2.5], W[0], q => q.rect(x - 3, y + 1 + s, 7, 2, G[1]).set(x, y - 1 + s, '#ffffff')); u.ell(45, 50 + s, 2.6, 2.3, F[1]).rect(43, 51 + s, 4, 1, F[2]); lay(g, u, 0, bob(f));
}
// only look inside the shape's own box, so big scenes paint quickly
Pix.prototype.poly = function (p, c) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(this.w - 1, Math.ceil(Math.max(...xs))), y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(this.h - 1, Math.ceil(Math.max(...ys)));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let inside = false; const X = x + 0.5, Y = y + 0.5;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside; }
    if (inside) this.set(x, y, c);
  }
  return this;
};
const _h = (x, y, s) => { let n = Math.imul(x + s * 131, 374761393) + Math.imul(y + s * 57, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), L = (p, q, t) => p + (q - p) * t; return L(L(_h(X, Y, s), _h(X + 1, Y, s), u), L(_h(X, Y + 1, s), _h(X + 1, Y + 1, s), u), v); };
