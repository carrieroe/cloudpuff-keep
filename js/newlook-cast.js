'use strict';
// The new look, part 1: turns the sprite drawings (newlook-v5.js, newlook-v6.js) into animated game sprites.
// The new art is drawn on a finer grid than the old. A = screen pixels per art pixel, always whole, so nothing blurs.
const artA = () => Math.max(1, Math.round(S * 2 / 3)), artK = () => artA() / S;
const art = (w, h, f) => { const g = new Pix(w, h); f(g); const c = g.canvas(); c.art = true; return c; };

// the same shape filling as js/sprites.js, pixel for pixel, but worked out once per row: the finer art has far more pixels to fill
Pix.prototype.poly = function (p, c) {
  const n = p.length; let top = Infinity, low = -Infinity; for (const q of p) { if (q[1] < top) top = q[1]; if (q[1] > low) low = q[1]; }
  for (let y = Math.max(0, Math.floor(top) - 1), end = Math.min(this.h - 1, Math.ceil(low)); y <= end; y++) {
    const Y = y + 0.5, cuts = []; for (let i = 0, j = n - 1; i < n; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > Y) !== (yj > Y)) cuts.push((xj - xi) * (Y - yi) / (yj - yi) + xi); }
    cuts.sort((a, b) => a - b); for (let x = 0, k = 0; x < this.w; x++) { while (k < cuts.length && cuts[k] <= x + 0.5) k++; if (k === cuts.length) break; if ((cuts.length - k) % 2) this.d[y * this.w + x] = c; }
  }
  return this;
};

// eyes: [left x, right x, y, height]; hip: first row of the legs; legs: their columns; hand: where a toy is held; wing: half width of a flyer's body
const RIG = {
  carrie: { eyes: [27, 35, 31, 4], hip: 59, legs: [[21, 29], [30, 39]], hand: [45, 47] },
  mochi: { eyes: [18, 30, 31, 3], hip: 60, legs: [[14, 23], [24, 34]], hand: [35, 48] },
  purrin: { eyes: [18, 32, 25, 4], hip: 57, legs: [[16, 25], [26, 35]], hand: [39, 45] },
  kuma: { eyes: [18, 35, 28, 3], hip: 60, legs: [[14, 25], [26, 38]], hand: [42, 56] },
  gummy: { eyes: [16, 29, 27, 3], hip: 43, legs: [[12, 22], [24, 34]] },
  onigiri: { eyes: [15, 29, 23, 4], hip: 42, legs: [[12, 22], [24, 34]] },
  shroom: { eyes: [18, 31, 30, 4], hip: 43, legs: [[14, 24], [25, 36]] },
  batty: { eyes: [26, 38, 18, 4], wing: 12 },
  chick: { eyes: [20, 31, 19, 4], hip: 43, legs: [[17, 23], [25, 32]] },
};
// Turning round mirrors a picture, which would put its bright side away from the sun. So each pose has a twin, lit from the other side,
// that is used only when mirrored. Twins are drawn in quiet moments; until one is ready the first picture stands in.
const TO_DRAW = [];
const litOther = f => { form.turned = true; try { return f(); } finally { form.turned = false; } };
const twin = (c, make) => { TO_DRAW.push(() => { c.twin = litOther(make); }); return c; };
const facing = (img, left) => left && img.twin || img;
const pose = (k, f, mood) => twin(paintPose(k, f, mood), () => paintPose(k, f, mood));
function paintPose(k, f, mood) {
  const [w, h, draw] = V5[k], R = RIG[k], src = new Pix(w, h), g = new Pix(w, h + 3), top = 3; V5.fr = f; V5.mood = mood; draw(src); V5.fr = 0; V5.mood = null;
  if (mood && R.eyes) {
    const [x1, x2, y, n] = R.eyes, ink = src.get(x1, y + 1);
    for (const [x, s] of [[x1, 1], [x2, -1]]) {
      const skin = src.get(s > 0 ? x - 1 : x + 2, y + 1); src.rect(x, y, 2, n, skin);
      if (mood === 'blink') src.rect(x, y + n - 2, 2, 1, ink);
      if (mood === 'happy') src.rect(x, y, 2, 1, ink).set(x - 1, y + 1, ink).set(x + 2, y + 1, ink);
      if (mood === 'hurt') { const a = s > 0 ? x : x + 1, b = s > 0 ? x + 1 : x; src.set(a, y, ink).set(b, y + 1, ink).set(a, y + 2, ink); }
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sx = x, sy = y;
    if (R.wing) { const d = Math.abs(x + 0.5 - w / 2) - R.wing; if (d > 0) sy = y - Math.round([0, -3, 0, 3][f] * Math.min(1, d / 14)); }
    if (R.squash) { const s = [0, 1, h > 80 ? 2 : 1, 1][f]; if (y < s) continue; sy = y < R.squash + s ? y - s : y; } // the body sinks a little onto its base
    const c = sy < h ? src.get(sx, sy) : null; if (!c) continue;
    g.set(x, y + top, c);
  }
  if (R.legs && f % 2) { // one foot up and forward, everything above the hips a pixel higher
    const [a, b] = R.legs[f === 1 ? 0 : 1];
    for (let y = R.hip; y < h; y++) for (let x = a; x <= b + 1; x++) g.set(x, y + top, null);
    for (let y = R.hip; y < h; y++) for (let x = a; x <= b; x++) { const c = src.get(x, y); if (c) g.set(x + 1, y + top - 2, c); }
    for (let y = 0; y < R.hip; y++) for (let x = 0; x < w; x++) { const c = src.get(x, y), q = src.get(x, y + 1); if (y + 1 < R.hip) g.set(x, y + top - 1, c); else { g.set(x, y + top - 1, c); if (c) g.set(x, y + top, c); } if (!c && q === null && y + 1 < R.hip) g.set(x, y + top, null); }
    for (let x = 0; x < w; x++) if (src.get(x, 0)) g.set(x, top - 1, src.get(x, 0));
  }
  const c = g.canvas(); c.art = true; const first = g.d.findIndex(Boolean), row = Math.floor(first / w), top0 = g.d.slice(row * w, row * w + w).flatMap((q, x) => q ? [x] : []);
  c.tall = h + 3 - row; c.crown = [top0.reduce((a, b) => a + b, 0) / top0.length + 0.5 - w / 2, c.tall]; return c; // crown: where a party hat or crown sits
}
const poses = k => ({ f: [0, 1, 2, 3].map(f => pose(k, f)), blink: pose(k, 0, 'blink'), hurt: pose(k, 0, 'hurt'), happy: pose(k, 0, 'happy'), w: V5[k][0], h: V5[k][1], key: k });
// monsters are drawn pose by pose while the title screen is up (or the moment they are needed), so the game opens quickly
function lazyPoses(k) {
  const o = { w: V5[k][0], h: V5[k][1], key: k, f: [], get top() { return o.f[0].crown.map(v => v * artK()); } }, add = (on, key, make) => { let c; Object.defineProperty(on, key, { get: () => c || (c = make()) }); TO_DRAW.push(() => on[key]); };
  for (let i = 0; i < 4; i++) add(o.f, i, () => pose(k, i)); for (const m of ['blink', 'hurt', 'happy']) add(o, m, () => pose(k, 0, m)); return o;
}
const drawAhead = () => { if (TO_DRAW.length) TO_DRAW.shift()(); };

// --- broom, starting toys, furniture -------------------------------------------------------------------
const broomArt = g => {
  form(g, P5([[26, 8], [70, 7], [71, 10], [26, 11]]), ['#e8b07c', '#b06c54'], '#5c2f3c', { cuts: [0] });
  form(g, P5([[27, 5], [27, 14], [16, 18], [4, 17], [7, 14], [1, 12], [5, 9], [1, 6], [7, 5], [5, 1], [16, 1]]), ['#ffe08a', '#f8b456', '#e07c50', '#b4506c'], '#7c3440', { cuts: [-0.4, 0.2, 0.7] });
  g.line(8, 6, 20, 7, '#e07c50').line(8, 12, 20, 11, '#b4506c'); form(g, P5([[23, 4], [28, 5], [28, 14], [23, 15]]), ['#ff9a84', '#ee4f68', '#b02f68'], '#701d4c', { cuts: [-0.2, 0.4] });
};
const TOYS = { // 42 x 27, held at (9, 15), pointing right
  knife(g) {
    form(g, P5([[3, 13], [12, 13], [12, 18], [3, 18]]), ['#b884ea', '#7a4cc0'], '#2d2a78', { cuts: [0] }); form(g, P5([[12, 9], [15, 9], [15, 22], [12, 22]]), ['#ffe890', '#ffc64a', '#e89440'], '#97482f', { cuts: [-0.3, 0.4] });
    form(g, P5([[15, 12], [31, 12], [39, 15], [31, 20], [15, 20]]), ['#ffffff', '#9af0f4', '#45a5d8'], '#3b4fb0', { cuts: [-0.25, 0.4] }); rows(g, 15, '#ffe23a', '20-25,24-28,26-31');
    g.set(36, 10, '#ffe23a').set(38, 11, '#9af0f4').set(33, 23, '#ffe23a').set(35, 22, '#9af0f4');
  },
  carrot(g) {
    leaf5(g, [[10, 14], [3, 7], [1, 10], [7, 15]]); leaf5(g, [[10, 15], [2, 14], [1, 18], [8, 18]]); leaf5(g, [[10, 17], [5, 20], [5, 24], [11, 20]]);
    form(g, C5([[10, 10], [16, 9], [28, 12], [40, 15], [28, 19], [16, 21], [10, 20]]), ['#ffd06c', '#ff9a3d', '#ea6440', '#c03c5c'], '#7c2c3c', { cuts: [-0.4, 0.25, 0.75] }); rows(g, 12, '#c8503c', '17,17,,24,24,,19,19');
  },
  fish(g) {
    form(g, P5([[11, 15], [2, 8], [1, 13], [3, 15], [1, 18], [2, 23]]), ['#9ad8f0', '#5a8ce0', '#6a56c0'], '#2c3a84', { cuts: [-0.2, 0.4] });
    form(g, C5([[9, 15], [17, 8], [28, 8], [37, 13], [39, 16], [34, 20], [24, 23], [15, 21]]), ['#c8f4f4', '#7cc0f0', '#5f80dc', '#8456c0'], '#2c3a84', { cuts: [-0.4, 0.2, 0.7] }); g.rect(31, 13, 2, 3, '#231a48').rect(28, 17, 2, 1, '#ff9fb4'); rows(g, 12, '#4c6ccc', '22,23,23,22');
  },
  popcorn(g) {
    for (const [x, y] of [[32, 9], [35, 14], [32, 19], [28, 12], [28, 18]]) form(g, R5(x, y, 4, 4, 2), ['#fffdf0', '#fff0c0', '#f4c47c'], '#97582f', { cuts: [-0.1, 0.5] });
    form(g, P5([[6, 11], [28, 6], [28, 24], [6, 20]]), ['#ffffff', '#f6dfe8'], '#70203f', { cuts: [0.2], on: q => { for (const x of [9, 16, 23]) q.rect(x, 4, 4, 22, '#ee4f68'); } }); g.rect(13, 14, 1, 2, '#4a1e30').rect(20, 14, 1, 2, '#4a1e30').rect(16, 17, 2, 1, '#4a1e30');
  },
};
const WOOD = ['#ffd9a0', '#f0aa74', '#cc7860', '#984c60'];
const tableArt = g => {
  for (const x of [9, 36]) form(g, P5([[x, 22], [x + 6, 22], [x + 5, 37], [x + 1, 37]]), WOOD.slice(1), '#70344c'); form(g, C5([[2, 15], [8, 8], [25, 5], [42, 8], [49, 15], [44, 25], [25, 29], [6, 25]]), WOOD.slice(1), '#70344c', { cuts: [-0.3, 0.2, 0.7] });
  form(g, R5(25.5, 14, 22, 9.5, 2), ['#ffe8bc', '#ffd29a', '#f0aa74'], null, { cuts: [-0.2, 0.6] }); form(g, R5(25.5, 14, 14, 6, 2), ['#ffffff', '#ffe4ec', '#f4bcd4'], null, { cuts: [0, 0.5] }); bloom5(g, 25, 13, '#ffa8bc', '#e0608c'); leaf5(g, [[29, 14], [34, 11], [37, 14], [33, 17]]);
};
const flipH = g => { form(g, R5(25.5, 16, 24, 14, 2), WOOD, '#70344c', { cuts: [-0.3, 0.3, 0.75] }); for (const r of [17, 10, 4]) for (let i = 0; i < 40; i++) { const a = i * TAU / 40; if (i % 7) g.set(25.5 + Math.cos(a) * r, 16 + Math.sin(a) * r * 0.55, '#b86458'); } };
const flipV = g => { form(g, R5(10.5, 25, 9.5, 24, 2), WOOD, '#70344c', { cuts: [-0.3, 0.3, 0.75] }); g.rect(8, 12, 1, 8, '#b86458').rect(11, 22, 1, 9, '#b86458').rect(8, 34, 1, 6, '#b86458'); };

function buildNewCast() {
  V5.bare = true; // heroes leave their toys to the game, which aims them
  SPR.hero = { witch: poses('carrie'), bunny: poses('mochi'), cat: poses('purrin'), bear: poses('kuma') };
  const rider = () => { V5.riding = true; const [w, h, draw] = V5.carrie, her = new Pix(w, h); draw(her); V5.riding = false; return art(78, 72, g => { const b = new Pix(78, 20); broomArt(b); b.d.forEach((c, i) => { if (c) g.set(i % 78, Math.floor(i / 78) + 48, c); }); her.d.forEach((c, i) => { if (c) g.set(i % w + 12, Math.floor(i / w), c); }); }); };
  SPR.ride = twin(rider(), rider);
  SPR.broom = art(78, 20, broomArt);
  for (const id in TOYS) SPR.gun[id] = art(42, 27, TOYS[id]);
  const P = SPR.prop, pix = q => { const c = q.canvas(); c.art = true; return c; };
  P.pot = [pix(pot5('#b8c4ff', '#8480e4')), pix(pot5('#ffb0c4', '#e8608c')), pix(pot5('#fff2d8', '#f4b48c'))];
  P.jar = pix(jar5(['#ff9c84', '#ee506c', '#b83478', '#803484'])); P.table = art(51, 39, tableArt); P.tableH = art(51, 32, flipH); P.tableV = art(21, 50, flipV);
}
