'use strict';
// The whole cast in the storybook style: the other heroes, every monster and the bosses.

// a painted shape: lit from the upper left, with a cool crescent of shade on the lower right. No outline.
Pix.prototype.form = function (p, c, o = {}) {
  const t = new Pix(this.w, this.h).curve(p, '#000000'), d = o.d || 2, lo = o.lo || mix(c, '#5b4590', 0.27), hi = o.hi || mix(c, '#fff8e6', 0.42);
  for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (t.get(x, y)) this.set(x, y, !t.get(x + d - 1, y + d) ? lo : !t.get(x - 1, y - 1) && !o.flat ? hi : c);
  return this;
};
const oval = (x, y, rx, ry) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [x + Math.cos(i * TAU / 8) * rx, y + Math.sin(i * TAU / 8) * ry]);
const shift = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
// tiny face: two dots and a whisper of a mouth; x is the middle of the face
function dots(g, x, y, eye, o = {}) {
  const { gap = 3, blush = '#ee8c8c', ink = '#33243c', mouth = 'smile' } = o, L = x - gap, R = x + gap;
  if (eye === 'big') g.rect(L, y, 1, 3, ink).rect(R, y, 1, 3, ink);
  else if (eye === 'happy') for (const e of [L, R]) g.set(e - 1, y + 2, ink).set(e, y + 1, ink).set(e + 1, y + 2, ink);
  else if (eye === 'hurt') g.set(L - 1, y, ink).set(L, y + 1, ink).set(L - 1, y + 2, ink).set(R + 1, y, ink).set(R, y + 1, ink).set(R + 1, y + 2, ink);
  else g.rect(L - 1, y + 2, 2, 1, ink).rect(R, y + 2, 2, 1, ink);
  if (blush) g.rect(L - 2, y + 4, 2, 1, blush).rect(R + 1, y + 4, 2, 1, blush);
  if (eye === 'hurt' || mouth === 'o') g.rect(x, y + 4, 1, 2, '#b34a62');
  else if (mouth === 'smile') g.set(x - 1, y + 3, ink).set(x, y + 4, ink).set(x + 1, y + 3, ink);
  else if (mouth === 'cat') g.set(x - 2, y + 4, ink).set(x - 1, y + 5, ink).set(x, y + 4, ink).set(x + 1, y + 5, ink).set(x + 2, y + 4, ink);
}

// --- heroes: 38 x 42, feet at 41, turned a little to the right like Carrie --------------
const FUR = { bunny: ['#f7e9e4', '#e98aa8'], cat: ['#e9a55f', '#4c7fb8'], bear: ['#ab7553', '#8c4a52'] };
const critter = kind => (g, f, eye) => {
  const [fur, cloth] = FUR[kind], b = [0, -1, 0, -1][f], w = [0, 1, 0, -1][f], fl = { flat: 1 };
  if (kind === 'cat') { g.form([[13, 36], [7, 36], [3, 31], [4, 25 + w], [2, 22 + w], [6, 21 + w], [7, 26], [8, 31], [14, 33]], fur).ell(4, 22.5 + w, 2, 2, '#f7e2c2'); }
  if (kind === 'bear') g.form([[15, 28 + b], [8, 28 + b + w], [3, 31 + b - w], [5, 34 + b], [11, 33 + b], [16, 31 + b]], '#dfac48');
  if (kind === 'bunny') g.form(oval(10.5, 34, 2.8, 2.6), '#fffaf4');
  for (const [x, up] of [[15.5, f === 1 ? 2 : 0], [23, f === 3 ? 2 : 0]]) g.form([[x - 3, 37 - up], [x + 1, 36 - up], [x + 4, 39 - up], [x + 3, 41 - up], [x - 3, 41 - up]], fur, fl);
  if (kind === 'bunny') g.form([[18, 13 + b], [12, 5 + b], [6, 5 + b - w], [3, 12 + b - w], [5, 19 + b], [9, 17 + b], [12, 14 + b]], fur).curve([[12, 9 + b], [7, 8 + b - w], [5, 13 + b], [7, 16 + b], [9, 13 + b]], '#eaaab4').form([[20, 13 + b], [19, 5 + b], [24, 1 + b], [28, 4 + b], [27, 11 + b], [25, 14 + b]], fur).curve([[22, 11 + b], [22, 6 + b], [25, 4 + b], [25, 10 + b]], '#eaaab4');
  if (kind === 'cat') g.form([[11, 17 + b], [10, 7 + b], [13, 7 + b], [19, 12 + b]], fur).curve([[12, 14 + b], [12, 9 + b], [16, 13 + b]], '#f0b8a8').form([[22, 12 + b], [28, 6 + b], [30, 8 + b], [30, 16 + b]], fur).curve([[25, 12 + b], [28, 9 + b], [29, 14 + b]], '#f0b8a8');
  if (kind === 'bear') g.form(oval(12, 12 + b, 4, 4), fur).ell(12.4, 12.4 + b, 1.8, 1.8, '#d9a184').form(oval(28, 11 + b, 3.6, 3.8), fur).ell(28.2, 11.6 + b, 1.6, 1.6, '#d9a184');
  g.form([[16, 26 + b], [23, 26 + b], [27, 33], [27, 37], [19, 39], [11, 37], [12, 32]], cloth);
  g.form(oval(27, 32 + b + w * 0.5, 2, 2), fur, fl);
  g.form([[10, 19 + b], [13, 12 + b], [20, 10 + b], [28, 12 + b], [32, 19 + b], [29, 26 + b], [21, 28 + b], [12, 26 + b]], fur);
  if (kind === 'bear') { g.form([[13, 26 + b], [21, 28 + b], [28, 26 + b], [27, 29 + b], [20, 31 + b], [14, 29 + b]], '#dfac48', fl); g.ell(22.5, 23.4 + b, 4, 2.9, '#ead0ae').rect(22, 21 + b, 2, 1, '#4a2c34'); }
  if (kind === 'cat') { g.rect(18, 11 + b, 1, 3, '#c97f42').rect(21, 11 + b, 1, 4, '#c97f42').rect(24, 11 + b, 1, 3, '#c97f42').ell(22.5, 23.6 + b, 4, 2.4, '#f7e2c2'); g.rect(15, 27 + b, 10, 2, '#d9566a').ell(22.5, 29 + b, 1.5, 1.5, '#f2c84f'); }
  if (kind === 'bunny') { g.ell(22, 23.4 + b, 3, 2, '#fffaf4').form(oval(13, 13 + b, 2.6, 2.2), '#e98aa8', fl).form(oval(17, 11 + b, 2.6, 2.2), '#e98aa8', fl).set(15, 12 + b, '#fbe0e6'); }
  dots(g, 22, 18 + b, eye, { gap: 4, mouth: kind === 'bear' ? 'none' : 'cat', blush: '#e88f80' });
  if (kind === 'bear') g.set(22, 24 + b, '#4a2c34').set(23, 24 + b, '#4a2c34');
};

// --- monsters: 36 x 34, ground at y = 32 ---------------------------------------------------
const CAST = {
  gummy(g, f, eye) {
    const s = [0, 1, 2, 1][f];
    g.form([[18, 13 + s], [25, 14 + s], [29 + s * 0.5, 22 + s], [29 + s, 29], [24, 32], [12, 32], [7 - s, 29], [7 - s * 0.5, 22 + s], [11, 14 + s]], '#f08fb0', { d: 3 });
    g.curve([[11, 18 + s], [14, 15 + s], [16, 16 + s], [12, 20 + s]], '#fbd0dc').form([[18, 14 + s], [17, 10 + s], [22, 6 + s], [27, 7 + s], [24, 11 + s]], '#79c07e').rect(17, 11 + s, 1, 3, '#5a9c68');
    dots(g, 20, 20 + s, eye);
  },
  onigiri(g, f, eye) {
    const b = BOB[f];
    for (const [x, up] of [[13, f === 1], [22, f === 3]]) g.form([[x - 2, 30 - up], [x + 2, 30 - up], [x + 3, 32 - up], [x - 2, 32 - up]], '#df9078', { flat: 1 });
    g.form([[18, 6 + b], [23, 9 + b], [30, 22 + b], [29, 28 + b], [18, 30 + b], [7, 28 + b], [6, 22 + b], [13, 9 + b]], '#f7f1e4', { lo: '#d3cbe0', d: 3 });
    g.form([[13, 23 + b], [25, 23 + b], [26, 30 + b], [19, 30.6 + b], [12, 30 + b]], '#42605a', { flat: 1 }).set(15, 11 + b, '#d3cbe0').set(22, 13 + b, '#d3cbe0').set(10, 21 + b, '#d3cbe0');
    dots(g, 20, 15 + b, eye);
  },
  boo(g, f, eye) {
    const b = [0, -1, -2, -1][f], w = [0, 1, 0, -1][f];
    g.form([[19, 7 + b], [27, 10 + b], [29, 18 + b], [29, 27 + b], [25 + w, 29 + b], [21, 26 + b], [17 + w, 30 + b], [13, 27 + b], [8 + w, 31 + b], [4, 30 + b - w], [8, 24 + b], [10, 15 + b], [13, 9 + b]], '#ebe3f8', { lo: '#b9a9de', d: 3 });
    g.form([[26, 18 + b], [31, 17 + b], [32, 20 + b], [27, 22 + b]], '#ebe3f8', { lo: '#b9a9de' });
    g.form(oval(13, 9 + b, 3, 2.4), '#9c7edb', { flat: 1 }).form(oval(18, 6.5 + b, 3, 2.4), '#9c7edb', { flat: 1 }).set(15, 8 + b, '#e6d8ff');
    dots(g, 21, 14 + b, eye, { mouth: 'o' });
  },
  shroom(g, f, eye) {
    const b = BOB[f];
    for (const [x, up] of [[14, f === 1], [22, f === 3]]) g.form(oval(x, 30.6 - up, 3, 1.8), '#d9b48c', { flat: 1 });
    g.form([[12, 19 + b], [24, 19 + b], [27, 26 + b], [24, 31 + b], [13, 31 + b], [10, 26 + b]], '#f4e2c6', { d: 3 });
    g.curve([[3, 18 + b], [12, 17 + b], [26, 16 + b], [34, 17 + b], [27, 22 + b], [11, 23 + b]], '#a83d52');
    g.form([[3, 19 + b], [5, 12 + b], [13, 5 + b], [22, 4 + b], [30, 9 + b], [34, 17 + b], [26, 18 + b], [12, 20 + b]], '#d95a60', { d: 3 });
    g.ell(12, 12 + b, 2.8, 2.2, '#fbeedb').ell(21, 8.5 + b, 3, 2.2, '#fbeedb').ell(28, 13.5 + b, 1.8, 1.5, '#fbeedb').ell(19, 15 + b, 1.6, 1.2, '#fbeedb');
    dots(g, 20, 22 + b, eye);
  },
  batty(g, f, eye) {
    const u = [-5, 0, 4, 0][f];
    for (const s of [-1, 1]) { const X = v => 18 + s * v; g.form([[X(5), 15], [X(11), 8 + u], [X(17), 7 + u], [X(16), 14 + u], [X(13), 15 + u * 0.7], [X(12), 20 + u * 0.4], [X(9), 19], [X(6), 23]], '#7d62bd', { lo: '#5c4697' }); }
    g.form([[11, 15], [10, 5], [13, 5], [18, 11]], '#a98ce0').curve([[12, 11], [12, 7], [15, 11]], '#e8a8c8').form([[20, 10], [25, 4], [27, 5], [27, 14]], '#a98ce0').curve([[23, 10], [25, 7], [25, 12]], '#e8a8c8');
    g.form(oval(18.5, 17.5, 9, 8.4), '#b598e8', { d: 3 }).curve([[14, 22], [19, 20], [24, 22], [19, 26]], '#d6c4f4');
    dots(g, 20, 15, eye); if (eye !== 'hurt') g.set(21, 20, '#ffffff');
    g.rect(16, 26, 1, 2, '#5c4697').rect(21, 26, 1, 2, '#5c4697');
  },
  cacti(g, f, eye) {
    const b = f === 2 ? 1 : 0, w = [0, 0.6, 0, -0.6][f];
    g.form([[11, 20 + b], [5, 20 + b], [3, 14 + b + w], [6, 12 + b + w], [8, 16 + b], [12, 16 + b]], '#6fb883').form([[24, 18 + b], [28, 14 + b], [28, 10 + b - w], [32, 9 + b - w], [33, 15 + b], [29, 20 + b], [24, 21 + b]], '#6fb883');
    g.form([[18, 4 + b], [24, 6 + b], [27, 14 + b], [26, 25], [10, 25], [9, 14 + b], [12, 6 + b]], '#7cc48d', { d: 3 });
    for (const [x, y] of [[13, 9], [23, 8], [11, 17], [25, 18], [17, 7]]) g.set(x, y + b, '#dff2cf');
    for (let i = 0; i < 5; i++) g.ell(15 + Math.cos(i * TAU / 5) * 2.2, 4.4 + b + Math.sin(i * TAU / 5) * 1.8, 1.6, 1.4, '#ee86ae'); g.ell(15, 4.4 + b, 1.2, 1, '#f8dc7a');
    g.form([[9, 25], [27, 25], [25, 32], [11, 32]], '#cf7d58').form([[7, 22.6], [29, 22.6], [29, 26], [7, 26]], '#e29a72', { d: 1 });
    dots(g, 19, 12 + b, eye);
  },
  chick(g, f, eye) {
    const b = BOB[f], w = (f % 2) * 2;
    for (const [x, up] of [[15, f === 1 ? 2 : 0], [21, f === 3 ? 2 : 0]]) g.rect(x, 29 - up, 1, 3, '#d98438').rect(x, 31 - up, 3, 1, '#d98438');
    g.form([[10, 23 + b], [4, 19 + b], [5, 24 + b], [8, 28 + b]], '#e6b03f');
    g.form([[18, 10 + b], [26, 12 + b], [29, 19 + b], [27, 26 + b], [19, 30 + b], [10, 28 + b], [7, 21 + b], [11, 13 + b]], '#f6d562', { d: 3 });
    g.form([[10, 19 + b], [17, 21 + b], [15, 26 + b - w], [9, 25 + b - w]], '#e9b748');
    g.line(19, 10 + b, 21, 6 + b, '#6f5560').ell(22, 5 + b, 1.8, 1.8, f % 2 ? '#e8504e' : '#f7a640').set(22, 4 + b, '#fff3c0');
    dots(g, 22, 15 + b, eye, { mouth: 'none' }); g.form([[21, 18 + b], [26, 19 + b], [22, 22 + b]], '#e88a3c', { flat: 1 });
  },
  wizpuff(g, f, eye) {
    const b = [0, -1, -1, 0][f];
    g.form([[6, 24 + b], [9, 19 + b], [14, 19 + b], [20, 16 + b], [27, 19 + b], [32, 23 + b], [31, 28 + b], [25, 30 + b], [20, 32 + b], [14, 30 + b], [8, 30 + b]], '#f5f4ee', { lo: '#bcc4e4', d: 3 });
    floppyHat(g, 19, 17 + b, 0.74, { navy: '#6a76cc', navyLo: '#4f59a6', navyHi: '#8f9ae6', red: '#f2cf62', redLo: '#c99a3e' }); g.star(5, 11 + b, 2.6, '#f8dc7a');
    dots(g, 21, 22 + b, eye, { mouth: 'cat' });
  },
  narwhal(g, f, eye) {
    const b = [0, 0, 1, 1][f], w = [0, 1, 0, -1][f];
    g.form([[9, 22 + b], [5, 17 + b + w], [1, 16 + b + w], [2, 11 + b + w], [6, 13 + b + w], [10, 10 + b + w], [11, 15 + b + w], [13, 18 + b]], '#6aaedb');
    g.form([[8, 22 + b], [14, 14 + b], [23, 12 + b], [31, 16 + b], [33, 23 + b], [28, 29 + b], [18, 31 + b], [11, 28 + b]], '#7dbde6', { d: 3 });
    g.curve([[14, 28 + b], [22, 26 + b], [32, 24 + b], [28, 29 + b], [19, 31 + b]], '#eef3ea').form([[16, 25 + b], [20, 25 + b], [18, 31 + b + w], [13, 30 + b + w]], '#5b9ccb');
    g.poly([[25, 13 + b], [29, 14 + b], [32, 2 + b]], '#f4dfa8').line(27, 11 + b, 29, 12 + b, '#d0a868').line(29, 7 + b, 31, 8 + b, '#d0a868').ell(17, 16 + b, 1.6, 1, '#b8dff2');
    dots(g, 25, 19 + b, eye);
  },
  donut(g, f, eye) {
    g.form(oval(18, 20, 12.4, 11.6), '#d99f63', { d: 3 });
    g.form([[18, 9], [27, 12], [30, 19], [27, 26], [23, 25], [20, 29], [15, 26], [11, 28], [7, 22], [8, 14]], '#ee8fb4', { d: 2 });
    const cols = ['#8fd6ec', '#f8e08a', '#a9dc9c', '#fff6ea'];
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + f * 0.4; g.rect(18 + Math.cos(a) * 8.4, 18 + Math.sin(a) * 7, i % 2 ? 2 : 1, i % 2 ? 1 : 2, cols[i % 4]); }
    dots(g, 20, 16, eye, { blush: '#d45f8a' });
  },
};

// --- bosses: 72 x 66, ground at y = 62 -----------------------------------------------------------
function bigDots(g, x, y, eye, o = {}) {
  const { gap = 8, blush = '#e88484', ink = '#33243c', mouth = 'smile' } = o;
  for (const s of [-1, 1]) {
    const e = x + s * gap;
    if (eye === 'big') g.rect(e - 1, y, 2, 6, ink).rect(e - 1, y + 1, 1, 1, '#ffffff');
    else if (eye === 'hurt') g.line(e + s * 2, y, e - s * 1, y + 3, ink).line(e + s * 2, y + 6, e - s * 1, y + 3, ink);
    else { const d = eye === 'happy' ? -1 : 1; g.rect(e - 1, y + 4 + d, 3, 1, ink).set(e - 2, y + 4, ink).set(e + 2, y + 4, ink); }
    g.ell(e + s * 3.5, y + 8.5, 2.6, 1.3, blush);
  }
  if (eye === 'hurt' || mouth === 'o') g.ell(x + 0.5, y + 9, 1.6, 2, '#a83d58');
  else if (mouth === 'cat') g.line(x - 3, y + 8, x - 2, y + 9, ink).set(x - 1, y + 9, ink).set(x, y + 8, ink).set(x + 1, y + 9, ink).line(x + 2, y + 9, x + 3, y + 8, ink);
  else g.rect(x - 1, y + 9, 3, 1, ink).set(x - 2, y + 8, ink).set(x + 2, y + 8, ink);
}
const BIG = {
  pudding(g, f, eye) {
    const s = [0, 1, 2, 1][f];
    g.form(oval(36, 58, 34, 5.4), '#eef2f2', { lo: '#b8c0dc' });
    g.form([[18 - s, 25 + s], [54 + s, 25 + s], [61, 42], [66, 54], [52, 60], [20, 60], [6, 54], [11, 42]], '#f5d584', { d: 5, lo: '#d9a45e' });
    g.form([[18 - s, 23 + s], [36, 19 + s], [54 + s, 23 + s], [59, 34 + s], [55, 38 + s], [51, 32 + s], [46, 41 + s], [41, 33 + s], [35, 34 + s], [30, 40 + s], [25, 33 + s], [20, 43 + s], [14, 34 + s]], '#a8623e', { d: 3 }).curve([[22, 25 + s], [32, 22 + s], [38, 23 + s], [28, 27 + s]], '#d29564');
    g.form([[25, 21 + s], [28, 15 + s], [36, 12 + s], [45, 15 + s], [47, 21 + s], [36, 24 + s]], '#fbf5e6', { lo: '#d0c6dc' });
    g.form([[26, 13 + s], [25, 3 + s], [31, 8 + s], [36, 1 + s], [41, 8 + s], [47, 3 + s], [46, 13 + s], [36, 15 + s]], '#f2c24e', { d: 2 }).ell(36, 10 + s, 1.8, 1.8, '#d9566a').ell(29.5, 10 + s, 1.2, 1.2, '#59b4dc').ell(42.5, 10 + s, 1.2, 1.2, '#59b4dc');
    bigDots(g, 37, 43 + s, eye, { mouth: 'cat' });
  },
  octo(g, f, eye) {
    const s = [0, 1, 1, 0][f];
    for (let i = 0; i < 6; i++) { const x = 10 + i * 10.4, o = i < 3 ? -1 : 1, w = Math.sin(i * 2 + f * Math.PI / 2) * 2; const c = i % 2 ? '#e58372' : '#ee9482'; g.form(oval(x + o * 2 + w, 59, 5.6, 3), c, { flat: 1 }).form(oval(x + w * 0.4, 50, 5.6, 10), c, { d: 3 }).ell(x + w * 0.5, 55, 1.4, 1.2, '#f9d0c0'); }
    g.form([[36, 8 + s], [52, 12 + s], [61, 27 + s], [58, 43 + s], [46, 51 + s], [26, 51 + s], [14, 43 + s], [11, 27 + s], [20, 12 + s]], '#f09a86', { d: 5, lo: '#cf6f72' }).curve([[18, 22 + s], [24, 14 + s], [30, 13 + s], [23, 20 + s], [20, 27 + s]], '#fbc6b4');
    g.form([[24, 10 + s], [26, 4 + s], [36, 1 + s], [46, 4 + s], [49, 10 + s], [36, 14 + s]], '#c98a52', { d: 3 }).curve([[27, 6 + s], [36, 3 + s], [45, 6 + s], [36, 8 + s]], '#75432f').rect(31, 4 + s, 3, 1, '#8fce86').rect(38, 5 + s, 3, 1, '#8fce86').rect(35, 6 + s, 2, 1, '#f8e6b0');
    g.form([[53, 14 + s], [46, 9 + s], [46, 18 + s]], '#6fb9e0').form([[53, 14 + s], [61, 8 + s], [62, 18 + s]], '#6fb9e0').ell(53.5, 14 + s, 2, 2, '#e8f6f8');
    bigDots(g, 37, 29 + s, eye, { gap: 9, mouth: 'o' });
  },
  luna(g, f, eye) {
    const s = [0, -1, -2, -1][f];
    g.form(oval(38, 37 + s, 25, 24), '#f7e4a4', { d: 6, lo: '#d9b46c' });
    g.ell(21, 46 + s, 4, 2.6, '#e8cc84').ell(53, 50 + s, 4, 2.4, '#d0a862').ell(47, 57 + s, 2.4, 1.4, '#d0a862');
    g.form([[14, 27 + s], [13, 20 + s], [8, 18 + s], [6, 24 + s], [2, 20 + s], [6, 10 + s], [18, 4 + s], [36, 4 + s], [52, 11 + s], [62, 24 + s], [40, 22 + s]], '#6c6fc0', { d: 4, lo: '#4b4c96', hi: '#8f93dc' });
    g.star(26, 14 + s, 3.4, '#f8dc7a').star(41, 13 + s, 2.6, '#f8dc7a').star(51, 19 + s, 2, '#f8dc7a');
    g.form([[12, 27 + s], [24, 22 + s], [40, 20 + s], [56, 22 + s], [64, 27 + s], [56, 29 + s], [40, 27 + s], [22, 30 + s]], '#fbf5e6', { lo: '#cfc4dc' }).form(oval(5.5, 24 + s, 4.4, 4.2), '#fbf5e6', { lo: '#cfc4dc' });
    bigDots(g, 40, 38 + s, eye);
  },
};
function buildCast() {
  for (const k in FUR) SPR.hero[k] = frames(38, 42, critter(k));
  for (const k in CAST) SPR.foe[k] = frames(36, 34, CAST[k]);
  for (const k in BIG) SPR.boss[k] = frames(72, 66, BIG[k]);
  SPR.palm = SPR.palms[1];
}
