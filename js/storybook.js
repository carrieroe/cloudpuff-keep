'use strict';
// "Storybook" art: no outlines, soft curved shapes, two or three painted tones per colour, tiny simple faces.

// a closed smooth shape through the given points
Pix.prototype.curve = function (p, c) {
  const out = [], n = p.length;
  for (let i = 0; i < n; i++) {
    const [a, b, d, e] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    for (let t = 0; t < 1; t += 0.125) out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t)));
  }
  return this.poly(out, c);
};
const CARRIE = { navy: '#333a66', navyLo: '#262b50', navyHi: '#4d588e', red: '#d9485f', redLo: '#a83450', hair: '#2b2638', hairLo: '#1d1a29', hairHi: '#4b4260', skin: '#d6ad78', skinLo: '#b98a5c', blush: '#dd8465', ink: '#241a2a', glow: '#35b4f5', glowHi: '#c4f2ff' };

// the floppy hat, leaning back; (x, y) is the middle of the brim
function floppyHat(g, x, y, s = 1, K = CARRIE) {
  const P = C => C.map(([a, b]) => [x + a * s, y + b * s]);
  g.curve(P([[-15, 5], [-8, 1], [3, -3], [13, -7], [17, -5], [16, 0], [10, 5], [2, 5], [-6, 5]]), K.red);
  g.curve(P([[-8, 5], [2, 3], [10, 3], [13, 1], [10, 5], [2, 6]]), K.redLo);
  g.curve(P([[-16, 6], [-11, 0], [0, -5], [12, -9], [17, -6], [12, -5], [3, 0], [-7, 4]]), K.navy);
  g.curve(P([[-9, 0], [-9, -8], [-14, -11], [-21, -8], [-18, -14], [-10, -18], [-2, -17], [4, -11], [8, -6], [0, -3]]), K.navy);
  g.curve(P([[-9, 0], [-9, -8], [-13, -11], [-6, -10], [-3, -3]]), K.navyLo);
  g.curve(P([[-12, -15], [-6, -17], [-1, -15], [2, -10], [-4, -13]]), K.navyHi);
  g.curve(P([[-9, 0], [0, -4], [8, -7], [7, -5], [0, -2], [-8, 2]]), K.red);
}
function wisp(g, x, y) { g.ell(x, y, 3, 2.6, CARRIE.glow).ell(x + 0.5, y + 0.4, 1.5, 1.2, CARRIE.glowHi).set(x - 4, y - 1, CARRIE.glow).set(x + 1, y - 4, CARRIE.glow); }

// side-on, dozing along on her broom: 64 x 50, the handle is at y = 40
function carrieRide(g) {
  const K = CARRIE;
  g.curve([[21, 40], [14, 36], [6, 35], [0, 37], [4, 40], [1, 43], [7, 46], [15, 45]], '#dca06a').curve([[19, 41], [12, 42], [2, 43], [7, 46], [15, 45]], '#b9764a').line(4, 37, 14, 39, '#f3c795').line(5, 41, 14, 41, '#c4824f');
  g.rect(20, 40, 43, 2, '#a9623f').rect(20, 40, 43, 1, '#cf8f5e').rect(19, 38, 2, 5, K.red);
  // hair streaming behind her
  g.curve([[31, 13], [24, 17], [22, 23], [17, 27], [18, 31], [13, 35], [20, 37], [28, 36], [34, 32], [36, 22]], K.hair);
  g.curve([[19, 30], [13, 35], [20, 37], [28, 36], [25, 32]], K.hairLo).line(27, 19, 24, 26, K.hairHi).line(29, 22, 27, 30, K.hairHi);
  // dress, tucked leg and shoe
  g.curve([[31, 27], [37, 25], [43, 28], [46, 34], [46, 39], [39, 40], [31, 39], [28, 35]], K.navy).curve([[28, 35], [33, 34], [32, 39], [29, 39]], K.navyLo).curve([[38, 27], [42, 29], [44, 33], [40, 31]], K.navyHi);
  g.curve([[33, 38], [38, 35], [43, 37], [40, 41], [35, 43], [32, 43]], K.skin).curve([[33, 40], [38, 39], [35, 43], [32, 43]], K.skinLo).curve([[31, 43], [35, 42], [36, 46], [31, 46]], K.red).rect(31, 45, 4, 1, K.redLo);
  g.curve([[42, 31], [46, 35], [49, 39], [46, 40], [42, 36]], K.navyLo).ell(48.5, 39.5, 1.6, 1.5, K.skin);
  // face
  g.ell(39, 21.4, 7, 6.6, K.skin).curve([[33, 25], [38, 27], [44, 26], [39, 28], [34, 28]], K.skinLo);
  g.set(37, 22, K.ink).rect(38, 23, 2, 1, K.ink).rect(43, 23, 2, 1, K.ink).rect(36, 25, 3, 1, K.blush).rect(43, 25, 2, 1, K.blush);
  g.curve([[31, 13], [40, 13], [46, 17], [46, 20], [42, 18], [38, 20], [35, 23], [35, 28], [31, 32], [29, 22]], K.hair).line(33, 17, 32, 25, K.hairHi);
  floppyHat(g, 35, 14.6, 0.82); wisp(g, 14, 8);
}

// on her feet, turned a little to the right: 38 x 42
function carrieWalk(g, f, eye) {
  const K = CARRIE, b = [0, -1, 0, -1][f], sw = [0, 1, 0, -1][f];
  const leg = (x, up) => g.rect(x, 34, 2, 5 - up, K.skinLo).curve([[x - 1, 38 - up], [x + 3, 38 - up], [x + 4, 41 - up], [x - 1, 41 - up]], K.red);
  leg(15, f === 1 ? 2 : 0); leg(21, f === 3 ? 2 : 0);
  g.curve([[14, 15 + b], [9, 19 + b], [8, 24 + b], [4, 28 + b], [5, 31 + b], [2 - sw, 34 + b], [8, 36 + b], [15, 34 + b], [20, 30 + b]], K.hair);
  g.curve([[5, 31 + b], [2 - sw, 34 + b], [8, 36 + b], [14, 34 + b], [10, 31 + b]], K.hairLo).line(11, 21 + b, 9, 28 + b, K.hairHi);
  g.curve([[16, 27 + b], [23, 27 + b], [27, 34], [27, 37], [19, 38], [12, 37], [13, 32]], K.navy).curve([[13, 32], [16, 31], [16, 37], [12, 37]], K.navyLo).curve([[22, 28 + b], [25, 32], [26, 35], [23, 33]], K.navyHi);
  g.ell(27, 32 + b + sw * 0.5, 1.8, 1.8, K.skin);
  g.ell(21, 22.4 + b, 7.4, 6.4, K.skin).curve([[15, 26 + b], [20, 28 + b], [26, 27 + b], [21, 29 + b]], K.skinLo);
  const y = 23 + b, ink = K.ink;
  if (eye === 'big') g.rect(19, y - 1, 1, 3, ink).rect(25, y - 1, 1, 3, ink);
  else if (eye === 'happy') for (const x of [18, 24]) g.set(x, y + 1, ink).set(x + 1, y, ink).set(x + 2, y + 1, ink);
  else if (eye === 'hurt') { g.set(18, y - 1, ink).set(19, y, ink).set(18, y + 1, ink).set(26, y - 1, ink).set(25, y, ink).set(26, y + 1, ink).rect(22, y + 3, 1, 1, K.redLo); }
  else g.rect(18, y, 2, 1, ink).rect(24, y, 2, 1, ink);
  g.rect(16, y + 2, 2, 1, K.blush).rect(26, y + 2, 2, 1, K.blush);
  g.curve([[13, 15 + b], [22, 13 + b], [28, 17 + b], [28, 21 + b], [25, 19 + b], [20, 20 + b], [17, 23 + b], [16, 30 + b], [12, 33 + b], [10, 24 + b]], K.hair).line(15, 18 + b, 13, 27 + b, K.hairHi);
  floppyHat(g, 19, 15.6 + b, 0.76); g.ell(2.6, 10 + b, 1.8, 1.6, K.glow).set(2, 9 + b, K.glowHi);
}

// a towering summer cloud: cream rim, pale sage heart, puffs budding off the bigger puffs
function bigCloud(w, h, [c1, c2], lobes) {
  const g = new Pix(w, h), all = [];
  for (const [x, y, r] of lobes) { all.push([x, y, r]); for (let i = 0; i < 7; i++) { const a = Math.PI * (0.95 + i * 0.185), q = r * (0.3 + ((i * 5 + Math.round(x)) % 4) * 0.05); all.push([x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, q]); } }
  for (const [x, y, r] of all) g.ell(x * w, y * h, r * w, r * w, c1);
  for (const [x, y, r] of lobes) { g.ell(x * w + r * w * 0.06, y * h + r * w * 0.34, r * w * 0.82, r * w * 0.78, c2); for (let i = 0; i < 4; i++) { const a = Math.PI * (1.1 + i * 0.27); g.ell((x + Math.cos(a) * r * 0.55) * w, y * h + r * w * 0.3 + Math.sin(a) * r * w * 0.55, r * w * 0.3, r * w * 0.26, c2); } }
  for (const [x, y, r] of lobes.slice(0, 3)) g.curve([[x * w - r * w * 0.5, y * h + r * w * 0.1], [x * w - r * w * 0.2, y * h - r * w * 0.12], [x * w + r * w * 0.1, y * h], [x * w - r * w * 0.2, y * h + r * w * 0.02]], c1);
  return g.canvas();
}
// chunky palm on its own little sandbank
function storyPalm(g, lean) {
  g.ell(22, 49, 21, 3.4, '#ecd3a0').ell(22, 48.4, 19, 2.2, '#f6e4b8');
  for (let i = 0; i < 27; i++) { const x = 21 + lean * Math.sin(i / 27 * 1.5) * 5; g.rect(x - 2, 47 - i, 4, 1, i % 5 === 4 ? '#8f5540' : '#b0704f').rect(x - 2, 47 - i, 1, 1, '#cf9068'); }
  const tx = 21 + lean * 5, leaf = (p, c) => g.curve(p.map(([a, b]) => [tx + a * lean, 20 + b]), c);
  leaf([[0, 0], [-8, -5], [-16, -2], [-19, 7], [-13, 4], [-6, 4]], '#4fae74'); leaf([[0, 0], [7, -5], [15, -1], [18, 8], [11, 5], [5, 4]], '#4fae74');
  leaf([[1, 0], [-6, -11], [-15, -11], [-18, -5], [-10, -5], [-4, 1]], '#86d07e'); leaf([[-1, 0], [5, -12], [14, -13], [19, -6], [11, -6], [4, 1]], '#86d07e');
  leaf([[0, 1], [-3, 4], [-6, 12], [-9, 8], [-6, 2]], '#6cc07a'); leaf([[-3, -6], [0, -15], [7, -18], [5, -10], [2, -3]], '#a8e08c');
}
function buildStorybook() {
  SPR.hero.witch = frames(38, 42, carrieWalk);
  const one = (w, h, fn) => { const g = new Pix(w, h); fn(g); return g.canvas(); };
  SPR.ride = one(64, 50, carrieRide);
  SPR.palms = [one(44, 54, g => storyPalm(g, -1)), one(44, 54, g => storyPalm(g, 1))];
  SPR.tower = bigCloud(250, 190, ['#f8f5df', '#e0e8da'], [[0.5, 0.3, 0.16], [0.36, 0.5, 0.17], [0.64, 0.52, 0.17], [0.24, 0.78, 0.17], [0.5, 0.75, 0.22], [0.77, 0.8, 0.17]]);
}
