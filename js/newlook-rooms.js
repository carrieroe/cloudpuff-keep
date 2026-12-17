'use strict';
// The new look: things to hide behind, hide in and watch out for. Unlike the other art files, this one does change how rooms play.
// Cover stops everybody's shots. Ruined walls crumble, and can be hopped over. Tall grass hides whoever keeps quiet. Water differs per floor.

// Kuma's popcorn reaches about 40% further than its entry in data.js says: it flies faster, in a tighter puff, so shots from further back still land
Object.assign(GUNS.popcorn, { spd: 300, life: 0.69, spread: 0.28 });

// stone: light to deep, then outline. moss: what grows (or settles) on it. grass: deep to light, then the tips. water: rim, deep, middle, light
const KITS = [
  { stone: ['#f4f0e8', '#d0cadc', '#a09cc4', '#7470a4', '#46407c'], moss: ['#b4dc70', '#5cb474', '#2e7c84'], grass: ['#2e7c74', '#42a07c', '#7cc86c', '#c4e478', '#fff0f8'], water: ['#e8fcf0', '#5c9cd4', '#7cc4e4', '#b0e8f0'], pool: 'wade', who: 'bunny' },
  { stone: ['#fff4dc', '#f4d0a8', '#d09c8c', '#9c6c80', '#6c4060'], moss: ['#dcf08c', '#4cb07c', '#2c8478'], grass: ['#2c7c70', '#3ca078', '#84cc68', '#dcf08c', '#ffb08c'], water: ['#fffbe8', '#34a8c8', '#5cd0dc', '#b0f4ec'], pool: 'wade', who: 'bear' },
  { stone: ['#d4ccf8', '#9c94dc', '#6c64b4', '#443c84', '#221c50'], moss: ['#d8c0fc', '#7c58c0', '#543494'], grass: ['#2c2868', '#48449c', '#746cc8', '#aca0ec', '#ffe890'], water: ['#b8a8f4', '#342c78', '#5448a8', '#9c88e8'], pool: 'wade', who: 'cat' },
  { stone: ['#ffffff', '#dcecff', '#a8c0ec', '#7c88cc', '#4c5498'], moss: ['#ffffff', '#f4f8ff', '#cfe0fa'], grass: ['#5c90c0', '#84c0d8', '#b4e4e4', '#ecfff8', '#ffb4cc'], water: ['#ffffff', '#a4ccf4', '#c4e4fc', '#f0fcff'], pool: 'ice', who: 'bear' },
  { stone: ['#fff0dc', '#dcbcb4', '#a88494', '#74587c', '#482c54'], moss: ['#d4e880', '#6ca85c', '#44805c'], grass: ['#a0484c', '#d87448', '#f4a854', '#ffdc84', '#fff4d0'], water: ['#fff0dc', '#5ca0a8', '#80c8c0', '#c4f0dc'], pool: 'wade', who: 'fox' },
  { stone: ['#e8ecff', '#b0b4e4', '#7c7cc0', '#504c90', '#28245c'], moss: ['#88d4d8', '#4ca0bc', '#2c6c94'], grass: ['#24486c', '#347898', '#58a8bc', '#a0e0dc', '#fff4a0'], water: ['#c8d4ff', '#343c80', '#4c60b0', '#84a4e8'], pool: 'spark', who: 'star' },
];

// --- drawing the pieces ---------------------------------------------------------------------------------------------------
const rock5 = (g, pts, K, o = {}) => form(g, P5(pts), K.stone.slice(0, 4), K.stone[4], { cuts: [-0.4, 0.1, 0.6], ...o });
// moss, or snow, lying on whatever is already drawn: flat on top, ragged underneath
function mossy(g, K, list) {
  const [a, b, c] = K.moss, line = K.stone[4];
  for (const [x, y, w, h] of list) for (let i = 0; i < w; i++) {
    const d = Math.round(h * (0.45 + 0.55 * Math.sin((i + 0.5) / w * Math.PI)) + hash(i + x, y, 41) * 2.4 - 1);
    for (let j = 0; j < d; j++) { const q = g.get(x + i, y + j); if (q && q !== line) g.set(x + i, y + j, j >= d - 1 ? c : j < 1 || (i + j) % 7 === 0 ? a : b); }
  }
}
const PIECE = {
  statue: K => art(64, 92, g => { // a little guardian on a plinth
    const S = K.stone, up = S.slice(0, 4), L = S[4], c3 = { cuts: [-0.3, 0.2, 0.7] };
    rock5(g, [[6, 70], [12, 64], [52, 64], [58, 70], [58, 89], [54, 91], [10, 91], [6, 89]], K, { cuts: [-0.9, -0.1, 0.5] }); form(g, P5([[4, 69], [13, 61], [51, 61], [60, 69], [56, 74], [8, 74]]), S.slice(0, 3), L, { cuts: [0, 0.6] });
    g.rect(18, 79, 28, 8, S[3]).rect(19, 80, 27, 7, S[2]).rect(24, 83, 16, 1, L);
    if (K.who === 'bunny') for (const s of [-1, 1]) form(g, C5(mir(32, s, [[5, 22], [4, 8], [8, 1], [13, 4], [14, 14], [11, 24]])), up, L, c3);
    else if (K.who === 'bear') for (const x of [19, 45]) form(g, R5(x, 17, 6, 6, 2), up, L, c3);
    else if (K.who === 'star') form(g, P5([[32, 0], [42, 19], [50, 22], [32, 27], [14, 22], [22, 19]]), up, L, c3);
    else { const f = K.who === 'fox'; for (const s of [-1, 1]) form(g, P5(mir(32, s, [[4, 17], [f ? 14 : 13, f ? 1 : 6], [17, 24]])), up, L, c3); }
    form(g, C5([[32, 32], [46, 38], [51, 54], [52, 67], [32, 70], [12, 67], [13, 54], [18, 38]]), up, L, { cuts: [-0.4, 0.05, 0.6], on: q => { for (const x of [21, 27, 38, 44]) q.line(x, 50, x + (x < 32 ? -3 : 3), 68, S[3]); } }); // robe
    form(g, R5(32, 27, 16, 13.5, 2.2), up, L, { cuts: [-0.4, 0.2, 0.7] });
    for (const x of [24, 36]) g.rect(x, 28, 4, 1, L).set(x - 1, 27, L).set(x + 4, 27, L);
    g.rect(31, 31, 2, 1, L).set(30, 32, L).set(33, 32, L).rect(20, 31, 3, 2, S[2]).rect(41, 31, 3, 2, S[2]);
    for (const s of [-1, 1]) form(g, C5(mir(32, s, [[14, 42], [17, 50], [3, 55], [0, 49], [8, 47]])), S.slice(0, 3), L, { cuts: [-0.1, 0.5] });
    form(g, P5([[32, 42], [36, 48], [35, 55], [29, 55], [28, 48]]), S.slice(0, 3), L, { cuts: [-0.1, 0.5] });
    mossy(g, K, [[8, 61, 17, 6], [42, 64, 16, 8], [14, 42, 10, 7], [20, 14, 13, 5], [6, 76, 9, 6]]);
  }),
  rocks: K => art(66, 48, g => { // three flat-topped boulders leaning together
    for (const [x, y, w, h, t] of [[22, 4, 30, 30, 12], [3, 18, 30, 28, 12], [34, 22, 29, 24, 10]]) {
      rock5(g, [[x, y + t * 0.6], [x + w, y + t * 0.5], [x + w - 1, y + h - 4], [x + w * 0.7, y + h], [x + w * 0.25, y + h], [x + 1, y + h - 5]], K, { cuts: [-1, -0.25, 0.4] });
      form(g, P5([[x, y + t * 0.6], [x + w * 0.28, y], [x + w * 0.74, y - 1], [x + w, y + t * 0.5], [x + w * 0.76, y + t], [x + w * 0.26, y + t + 1]]), K.stone.slice(0, 2), K.stone[3], { cuts: [0.3] });
      g.line(Math.round(x + w * 0.4), y + t + 2, Math.round(x + w * 0.36), y + h - 3, K.stone[3]);
    }
    mossy(g, K, [[28, 4, 15, 6], [8, 19, 12, 8], [44, 24, 14, 5], [4, 38, 8, 5]]);
  }),
  stone: K => art(32, 62, g => { // a standing stone with a rune
    rock5(g, [[5, 12], [10, 3], [22, 1], [28, 8], [29, 54], [25, 60], [6, 60], [2, 54]], K, { cuts: [-0.7, 0.05, 0.6] }); form(g, P5([[6, 12], [11, 4], [22, 2], [27, 9], [22, 14], [11, 16]]), K.stone.slice(0, 2), null, { cuts: [0.3] });
    for (const [x, y, w, h] of [[12, 24, 8, 2], [12, 24, 2, 7], [12, 29, 8, 2], [18, 29, 2, 8], [12, 36, 8, 2], [15, 42, 2, 2]]) g.rect(x, y, w, h, K.stone[4]).rect(x, y + h - 1, w, 1, K.moss[1]);
    mossy(g, K, [[6, 6, 13, 8], [20, 44, 8, 8], [3, 50, 9, 7]]);
  }),
  wall: K => art(78, 40, g => { // what is left of an old wall
    rock5(g, [[1, 14], [8, 12], [9, 6], [24, 4], [26, 9], [44, 8], [46, 2], [60, 1], [62, 8], [76, 10], [77, 37], [73, 39], [4, 39], [1, 36]], K, { cuts: [-0.9, 0.05, 0.75], on: q => {
      for (const y of [16, 24, 32]) q.rect(0, y, 78, 1, K.stone[3]);
      for (let j = 0; j < 4; j++) for (let x = (j % 2) * 8 + 5; x < 78; x += 17) q.rect(x, 9 + j * 8, 1, 7, K.stone[3]).rect(x + 1, 9 + j * 8, 1, 6, K.stone[0]);
    } });
    for (const [x, y, w] of [[10, 7, 14], [47, 3, 13], [27, 10, 17], [63, 10, 12], [2, 14, 6]]) g.rect(x, y, w, 2, K.stone[0]);
    mossy(g, K, [[8, 6, 14, 9], [50, 2, 10, 6], [64, 10, 12, 12], [26, 30, 12, 6]]);
  }),
  wallV: K => art(30, 78, g => { // the same, running away from you
    rock5(g, [[3, 8], [8, 2], [24, 3], [28, 9], [28, 74], [25, 77], [5, 77], [2, 74]], K, { cuts: [-1.4, 0.2, 0.8], on: q => q.rect(0, 60, 30, 1, K.stone[4]).rect(0, 68, 30, 1, K.stone[3]).rect(14, 61, 1, 7, K.stone[3]).rect(8, 69, 1, 9, K.stone[3]).rect(21, 69, 1, 9, K.stone[3]) });
    for (const y of [18, 33, 47]) g.rect(4, y, 23, 1, K.stone[2]).rect(4, y + 1, 23, 1, K.stone[0]);
    g.rect(4, 59, 23, 1, K.stone[0]); mossy(g, K, [[4, 10, 13, 9], [14, 36, 13, 14], [3, 62, 8, 7]]);
  }),
  lantern: K => art(34, 54, g => { // a stone lantern, lit
    rock5(g, [[7, 46], [27, 46], [30, 53], [4, 53]], K); rock5(g, [[12, 34], [22, 34], [23, 47], [11, 47]], K); rock5(g, [[6, 18], [28, 18], [26, 35], [8, 35]], K);
    g.rect(11, 21, 12, 10, K.stone[4]).rect(12, 22, 10, 8, '#ffd868').rect(12, 22, 10, 3, '#fff8c8').rect(16, 22, 1, 8, K.stone[4]);
    rock5(g, [[17, 1], [23, 8], [33, 17], [28, 21], [6, 21], [1, 17], [11, 8]], K, { cuts: [-0.2, 0.3, 0.8] }); mossy(g, K, [[8, 9, 10, 8], [21, 15, 9, 5], [5, 48, 9, 4]]);
  }),
  tree: (K, look) => { // a trunk with roots, and a crown of the same leaves as the bushes
    if (look === 1) { const t = palmTree(), c = newCanvas(t.w, t.h); c.getContext('2d').drawImage(t.canvas(), 0, 0); c.art = true; return c; }
    const W = 92, H = 104, b = new Buf(W, H), T = look === 2 ? ['#a078b8', '#684490', '#3c2868', '#20184c'] : look === 5 ? ['#b0a4e0', '#6c60a8', '#403870', '#221c50'] : ['#e8b088', '#b06c5c', '#784058', '#482844'];
    b.stamp(prop5(W, H, g => { form(g, P5([[39, 58], [53, 58], [53, 84], [60, 92], [66, 98], [58, 99], [52, 97], [48, 102], [43, 98], [34, 101], [26, 99], [32, 93], [39, 84]]), T.slice(0, 3), T[3], { cuts: [-0.2, 0.4], on: q => q.line(44, 64, 42, 96, T[2]).line(49, 70, 51, 96, T[2]) }); }), 0, 0);
    const list = look === 4 ? [[24, 48, 20], [68, 46, 20], [46, 54, 21], [34, 26, 21], [60, 27, 20], [46, 36, 22]] : [[22, 50, 18], [70, 49, 18], [46, 56, 20], [33, 29, 21], [59, 28, 21], [46, 22, 18], [46, 40, 23]], P = PLANTS[look].inner;
    for (const _ of leafSteps(b, list, look === 4 ? LOOKS[4].wall : LOOKS[look].inner, { ...P, trim: look === 4 ? null : P.trim }));
    return b.done();
  },
};
// footprint on the ground (w, h). low: can be hopped over. hp: can be broken
const COVER = { statue: { w: 30, h: 16 }, rocks: { w: 34, h: 13 }, stone: { w: 15, h: 9 }, lantern: { w: 13, h: 8 }, tree: { w: 13, h: 9 }, wall: { w: 42, h: 11, low: 1, hp: 170 }, wallV: { w: 14, h: 34, low: 1, hp: 170 } };
const _pieces = {}, pieceOf = (kind, look) => _pieces[kind + look] || (_pieces[kind + look] = PIECE[kind](KITS[look], look));

// a pool, seen from above, with a soft shore. Painted again when the pixel size changes
function poolArt(q, K) {
  const k = artK(), w = Math.round(q.rx / k), h = Math.round(q.ry / k), P = 6, sd = q.seed * 10 | 0, b = new Buf((w + P) * 2, (h + P) * 2), C = [mix(K.grass[0], K.water[1], 0.35), ...K.water].map(u32), X = w + P, Y = h + P, WH = u32('#ffffff');
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const u = (x + 0.5 - X) / w, v = (y + 0.5 - Y) / h, a = Math.atan2(v, u), d = Math.hypot(u, v) + Math.sin(a * 3 + q.seed) * 0.05 + Math.sin(a * 5 - q.seed * 2) * 0.035, e = (1 - d) * h; if (e <= -3) continue;
    b.d[y * b.w + x] = e < -1 ? C[0] : e < 1.5 ? C[1] : e < 5 && v < 0 ? C[2] : d + Math.sin(x * 0.12 + y * 0.35) * 0.05 + v * 0.25 < 0.42 ? C[4] : C[3];
  }
  const at = i => [X + Math.cos(i * 2.4 + q.seed) * w * 0.62, Y + Math.sin(i * 2.4 + q.seed) * h * 0.58].map(Math.round), n = Math.max(2, Math.round(w / 16));
  if (K.pool === 'ice') for (let i = 0; i < n + 2; i++) { const [x, y] = at(i); for (let j = 0; j < 12; j++) b.put(x + j, Math.round(y - j * 0.5), C[1]); for (let j = 0; j < 6; j++) b.put(x + j + 4, Math.round(y - j * 0.5 + 2), C[2]); }
  else if (K === KITS[2]) for (let i = 0; i < n + 3; i++) { const [x, y] = at(i); b.ell(x, y, 3, 2, C[4]); b.put(x, y, u32('#ffe890')); } // stars in the water
  else if (K.pool === 'wade') for (let i = 0; i < n; i++) { // lily pads
    const [x, y] = at(i), g = K.moss, f = u32(K.grass[4]); b.ell(x, y + 1, 6, 3.6, C[2]); b.ell(x, y, 6, 3.6, u32(g[2])); b.ell(x - 0.5, y - 0.5, 5, 2.8, u32(g[1])); b.rect(x - 3, y - 2, 4, 1, u32(g[0])); for (let j = 0; j < 4; j++) b.put(x + j + 1, y + (j >> 1), C[3]);
    if (i % 2 === 0) { b.rect(x - 3, y - 4, 3, 3, f); b.put(x - 2, y - 5, f); b.put(x - 2, y - 3, u32('#ffd257')); }
  } else for (let i = 0; i < n; i++) { const [x, y] = at(i); b.put(x, y, WH); b.put(x + 1, y, C[4]); }
  for (let i = 0, m = Math.round(w * 0.9); i < m; i++) { // grass on the bank
    if (hash(i, 7, sd) < 0.45) continue; const a = i / m * TAU, r = 1 + hash(i, sd, 3) * 0.06, x = Math.round(X + Math.cos(a) * (w + 2) * r), y = Math.round(Y + Math.sin(a) * (h + 2) * r), c = u32(K.grass[hash(i, 5) > 0.5 ? 1 : 2]); b.rect(x, y - 2, 1, 3, c); b.put(x + (i % 2 ? 1 : -1), y - 3, c);
  }
  return b.done();
}
// tall grass: rows of blades, each a strip of its own, so whoever stands inside is covered up to the chest by the rows in front
function grassArt(q, K) {
  const k = artK(), rows = [], T = K.grass.map(u32), tall = Math.round(17 / k);
  for (let y = -q.ry + 2; y <= q.ry; y += 5) {
    const half = Math.round(q.rx * Math.sqrt(Math.max(0.06, 1 - (y / q.ry) ** 2)) / k), w = half * 2 + 12, H = tall + 6, b = new Buf(w, H), s = Math.round(y + q.seed * 50);
    for (let pass = 0; pass < 3; pass++) for (let x = 6 + pass * 2; x < w - 6; x += 5) { // broad leaves that bend over and taper to a point, dark ones behind, light ones in front
      const h = hash(x, s, pass), h2 = hash(x, s, pass + 4), edge = Math.min(1, 0.5 + Math.min(x - 6, w - 6 - x) / 16), len = Math.round(tall * (0.6 + 0.4 * h) * edge * (1 - pass * 0.16)), lean = (h2 - 0.5) * 15, base = H - 1 - Math.floor(h2 * 4) - pass, side = lean > 0 ? -1 : 1;
      for (let j = 0; j < len; j++) { const f = j / len, X = Math.round(x + lean * f * f), Y = base - j, wd = f < 0.2 ? 2 : f < 0.65 ? 3 : f < 0.88 ? 2 : 1; for (let i = 0; i < wd; i++) b.put(X + i - 1, Y, T[i === (side < 0 ? 0 : wd - 1) && f > 0.15 ? pass + 1 : f < 0.22 ? Math.max(0, pass - 1) : pass]); if (pass) b.put(X + (side < 0 ? wd - 1 : -2), Y, T[0]); }
      if (h > 0.86 && pass === 2) { const X = Math.round(x + lean), Y = base - len; b.rect(X - 1, Y, 3, 1, T[4]); b.rect(X, Y - 1, 1, 3, T[4]); }
    }
    rows.push({ y: q.y + y, c: b.done(), s });
  }
  return rows;
}
const inside = (q, x, y, m = 0) => ((x - q.x) / (q.rx + m)) ** 2 + ((y - q.y) / (q.ry + m)) ** 2 < 1;
function softAt(type, x, y, m) { const tx = x / TS, ty = y / TS; for (const r of G.L.rooms) if (r.soft && tx > r.x && tx < r.x + r.w && ty > r.y && ty < r.y + r.h) return r.soft.find(q => q.type === type && inside(q, x, y, m)); }

// --- laying out rooms -------------------------------------------------------------------------------------------------------
function furnish(L, r, look, plan) {
  const X = (r.mx + 0.5) * TS, Y = (r.my + 0.5) * TS, hw = r.w * 8, hh = r.h * 8, x0 = r.x * TS, y0 = r.y * TS, x1 = x0 + r.w * TS, y1 = y0 + r.h * TS, tile = (x, y) => L.map[Math.floor(y / TS) * L.W + Math.floor(x / TS)]; r.soft = []; r.plan = plan;
  const clear = () => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) L.map[y * L.W + x] = 1; };
  const byDoor = (x, y, w, h) => r.doors.some(([dx, dy]) => Math.abs(dx * TS + 8 - x) < w / 2 + 34 && Math.abs(dy * TS + 8 - y) < h / 2 + 34);
  const fits = (x, y, w, h, gap) => {
    if (x - w / 2 < x0 + 14 || x + w / 2 > x1 - 14 || y - h / 2 < y0 + 20 || y + h / 2 > y1 - 10 || byDoor(x, y, w, h)) return false;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (tile(x + i * (w / 2 + gap * 0.7), y + j * (h / 2 + gap * 0.7)) !== 1) return false;
    return !r.props.some(q => q.cover && overlap(q, x, y, w / 2 + gap, h / 2 + gap));
  };
  const put = (kind, dx, dy, o = {}) => {
    const C = COVER[kind], x = Math.round(X + dx), y = Math.round(Y + dy), hp = o.hp || C.hp; if (!fits(x, y, C.w, C.h, o.gap === undefined ? 17 : o.gap)) return false;
    r.props = r.props.filter(q => q.cover || !overlap(q, x, y, C.w / 2 + 10, C.h / 2 + 10)); r.props.push({ kind, cover: 1, look, room: r, x, y, w: C.w, h: C.h, low: C.low, ...(hp ? { hp, max: hp } : {}) }); return true;
  };
  const soft = (type, dx, dy, rx, ry) => {
    const x = X + dx, y = Y + dy; if (x - rx < x0 + 10 || x + rx > x1 - 10 || y - ry < y0 + 12 || y + ry > y1 - 6) return false;
    if ([[0, 0], [-rx, 0], [rx, 0], [0, -ry], [0, ry]].some(([a, b]) => tile(x + a, y + b) !== 1) || r.soft.some(q => Math.hypot((q.x - x) / (q.rx + rx + 8), (q.y - y) / (q.ry + ry + 8)) < 1)) return false;
    r.soft.push({ type, x, y, rx, ry, seed: rnd(0, 9), t: rnd(0, 4) }); return true;
  };
  const some = (n, f) => { for (let i = 0, t = 0; i < n && t < 60; t++) if (f(rnd(-0.86, 0.86) * hw, rnd(-0.84, 0.84) * hh)) i++; }, grass = (n, k = 1) => some(n, (x, y) => soft('grass', x, y, rnd(26, 36) * k, rnd(16, 21) * k)), s = pick([-1, 1]), four = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  if (plan === 'shrine') {
    clear(); put('statue', 0, -4); for (const [a, b] of four) put('lantern', a * hw * 0.42, b * hh * 0.5);
    for (const a of [-1, 1]) { soft('grass', a * s * hw * 0.74, -a * hh * 0.58, 36, 21); put('rocks', a * s * hw * 0.74, a * hh * 0.6); }
  } else if (plan === 'ruins') {
    clear(); for (const [a, b] of four) { put('wall', a * hw * 0.5, b * hh * 0.5, { gap: 3 }); put('wallV', a * (hw * 0.5 + 33), b * (hh * 0.5 - 12) + 2, { gap: 1 }); if (a * b === s) soft('grass', a * hw * 0.5, b * (hh * 0.5 + 24), 34, 16); else put('stone', a * hw * 0.2, b * hh * 0.6); }
    put('rocks', 0, 0);
  } else if (plan === 'pond') {
    clear(); soft('pool', 0, 0, Math.min(82, hw * 0.36), Math.min(50, hh * 0.34)); four.forEach(([a, b], i) => put(i % 3 ? 'rocks' : 'tree', a * hw * 0.5, b * hh * 0.54));
    soft('grass', s * hw * 0.2, -hh * 0.66, 34, 18); soft('grass', -s * hw * 0.2, hh * 0.7, 34, 18);
  } else if (plan === 'circle') {
    clear(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; put('stone', Math.cos(a) * hw * 0.48, Math.sin(a) * hh * 0.56); } put('lantern', 0, -2); for (const a of [-1, 1]) soft('grass', a * hw * 0.78, a * s * hh * 0.6, 32, 20);
  } else if (plan === 'meadow') { clear(); grass(5, 1.15); some(3, (x, y) => put('rocks', x, y, { gap: 26 })); some(2, (x, y) => put('tree', x, y, { gap: 26 })); some(1, (x, y) => soft('pool', x, y, 34, 20)); }
  else if (plan === 'grove') { some(6, (x, y) => put('tree', x, y, { gap: 24 })); some(1, (x, y) => put('rocks', x, y)); grass(3); }
  else { for (const [a, b] of four) put(a * b === s ? 'rocks' : 'wall', a * hw * 0.5, b * hh * 0.52, { hp: 110 }); return; } // a boss room: shelter that the boss can flatten
  if (plan !== 'pond' && plan !== 'meadow' && Math.random() < 0.5) some(1, (x, y) => soft('pool', x, y, rnd(26, 38), rnd(16, 22)));
  r.props = r.props.filter(q => q.cover || !r.soft.some(z => inside(z, q.x, q.y, z.type === 'pool' ? 14 : 6))); // no furniture in the water or the tall grass
  r.soft = r.soft.filter(z => !r.props.some(q => q.cover && (z.type === 'pool' ? inside(z, q.x, q.y, 16) : inside(z, q.x, q.y + 6, -4))));
}
const _genFloor = genFloor;
genFloor = function (floor) {
  const L = _genFloor(floor); if (L.dressed) return L; L.dressed = 1; let bag = [];
  for (const r of L.rooms) if (r.type === 'fight') { if (!bag.length) bag = shuffle(['shrine', 'ruins', 'pond', 'circle', 'meadow', 'grove']); furnish(L, r, floor, bag.pop()); } else if (r.type === 'boss') furnish(L, r, floor, 'boss');
  return L;
};

// --- cover stops shots; low walls can be hopped over -------------------------------------------------------------------------
const _hitProps = hitProps, _nearProps = nearProps, _move = move; let leaping = false;
nearProps = function (x, y) { const a = _nearProps(x, y); return leaping ? a.filter(q => !q.low) : a; };
hitProps = function (b, dmg) {
  for (const q of _nearProps(b.x, b.y)) if (q.cover && !q.hp && Math.abs(q.x - b.x) < q.w / 2 + 1 && b.y > q.y - q.h / 2 - 8 && b.y < q.y + q.h / 2 + 1) {
    if (b.ret) return; if (b.g && b.g.back) { b.t = Math.max(b.t, 0.43); return; } // boomerangs turn round early
    if (b.bounce > 0) { b.bounce--; const ax = Math.abs(q.x - b.x) / q.w > Math.abs(q.y - 4 - b.y) / (q.h + 8) ? 'x' : 'y', away = Math.sign(b[ax] - q[ax]) || 1; b['v' + ax] = Math.abs(b['v' + ax]) * away; b.hit.clear(); return; }
    b.life = 0; puff(b.x, b.y, 'dot', 2, 40, KITS[q.look].stone[1]); return;
  }
  _hitProps(b, dmg);
};
move = function (e, dx, dy, o = {}) {
  if (e === G.p) { leaping = e.roll > 0; const hit = _move(e, dx, dy, o); leaping = false; return hit; }
  if (!e.brain || e.boss || o.fly) return _move(e, dx, dy, o);
  if (KITS[G.L.look].pool !== 'ice' && softAt('pool', e.x, e.y)) { dx *= 0.6; dy *= 0.6; }
  if (G.L.wx && G.L.wx.kind === 'snow') { dx *= 1 - 0.2 * G.L.wx.k; dy *= 1 - 0.2 * G.L.wx.k; }
  const x = e.x, y = e.y, hit = _move(e, dx, dy, o), far = Math.hypot(dx, dy);
  if (hit && far > 0.05 && (e.mv === 'chase' || e.mv === 'keep') && Math.hypot(e.x - x, e.y - y) < far * 0.6) { // walk round whatever is in the way, instead of pushing against it
    if (!e.way || G.t > e.wayT) { e.way = e.wayT && G.t - e.wayT < 0.3 ? -e.way : Math.sign(hit & 1 ? G.p.y - e.y : G.p.x - e.x) || 1; e.wayT = G.t + 0.9; }
    _move(e, hit & 1 ? 0 : e.way * far, hit & 1 ? e.way * far : 0, o);
  }
  return hit;
};

// --- hiding: walk softly in tall grass and foes lose you; they search around where they last saw you ----------------------------------
function updateHiding(dt) {
  const p = G.p, W = G.L.wx, mist = W && W.kind === 'mist' ? W.k : 0, near = W && W.kind === 'rain' ? 30 - 12 * W.k : 30; p.loud = Math.max(0, (p.loud || 0) - dt); p.said = Math.max(0, (p.said || 0) - dt);
  const g = softAt('grass', p.x, p.y, -3); p.grass = g; let close = 999, who = null; for (const e of G.foes) if (!e.dead) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < close) { close = d; who = e; } }
  if (p.hid && close < near && who) { p.loud = 1.2; floatText(who.x, who.y - 30, '!', '#ffe27a'); }
  const can = (g && p.roll <= 0 || mist > 0.6 && close > 100) && p.loud <= 0 && close >= near && G.state === 'play' && !G.boss; p.calm = can ? (p.calm || 0) + dt : 0;
  if (!can || p.calm <= 0.3) { p.hid = false; return; }
  if (!p.hid) { p.hid = true; p.guess = { x: p.x, y: p.y, t: 2.2 }; if (G.foes.length) { if (!p.said) floatText(p.x, p.y - 40, 'Hidden!', '#c8f4b0'); p.said = 5; } }
  const q = p.guess; if ((q.t -= dt) <= 0) { const a = rnd(0, TAU), d = rnd(35, 95), r = G.room || G.L.start; q.t = rnd(1.6, 2.6); q.x = clamp(p.x + Math.cos(a) * d, (r.x + 1) * TS, (r.x + r.w - 1) * TS); q.y = clamp(p.y + Math.sin(a) * d, (r.y + 1) * TS, (r.y + r.h - 1) * TS); }
  for (const b of G.eb) if (b.hom) b.hom = 0; // seeking orbs lose the scent
}
const _updateFoes = updateFoes;
updateFoes = function (dt) {
  const p = G.p; if (!p.hid) return _updateFoes(dt);
  const x = p.x, y = p.y, inv = p.inv; p.x = p.guess.x; p.y = p.guess.y; p.inv = 9; _updateFoes(dt); p.x = x; p.y = y; p.inv = inv; // they aim and walk at their best guess
};

// --- the ground underfoot -------------------------------------------------------------------------------------------------------
const _updatePlayer = updatePlayer;
updatePlayer = function (dt) {
  const p = G.p, K = KITS[G.L.look], W = G.L.wx, pool = p.roll > 0 ? null : softAt('pool', p.x, p.y), wade = pool && K.pool !== 'ice', slip = p.roll > 0 ? 0 : pool && K.pool === 'ice' ? 0.9 : W && W.kind === 'snow' ? 0.72 * W.k : 0, vx = p.vx, vy = p.vy, spd = p.st.spd, kick = p.kick; p.pool = pool;
  if (wade) p.st.spd *= 0.62;
  _updatePlayer(dt); p.st.spd = spd; if (p.kick > kick && p.kick >= 3) p.loud = 1; // firing gives you away
  if (slip && p.roll <= 0) { const nx = p.vx + (vx - p.vx) * slip, ny = p.vy + (vy - p.vy) * slip; move(p, (nx - p.vx) * dt, (ny - p.vy) * dt); p.vx = nx; p.vy = ny; }
  if (wade && p.moving && Math.random() < dt * 9) puff(p.x, p.y + 4, 'dot', 1, 40, K.water[3]);
  updateHiding(dt);
};
function updatePools(dt) { // puddles in the Keep hold a charge: they flicker, then crackle
  const r = G.L.lock; if (!r || !r.soft || KITS[G.L.look].pool !== 'spark') return;
  for (const q of r.soft) if (q.type === 'pool') {
    q.t += dt; if (q.t < 5.2) continue; q.t = 0; Snd.play('thunk');
    for (let i = 0; i < 5; i++) { const a = rnd(0, TAU), b = a + rnd(1.5, 4); G.fx.push({ kind: 'arc', x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 0.25, x0: q.x + Math.cos(a) * q.rx * 0.9, y0: q.y + Math.sin(a) * q.ry * 0.9, x1: q.x + Math.cos(b) * q.rx * 0.9, y1: q.y + Math.sin(b) * q.ry * 0.9 }); }
    for (const e of [...G.foes]) if (!e.dead && !e.fly && !e.boss && inside(q, e.x, e.y)) hurtFoe(e, 20, 0, 0);
    if (inside(q, G.p.x, G.p.y)) hurtPlayer(1); if (G.state !== 'play') return;
  }
}

// --- drawing ---------------------------------------------------------------------------------------------------------------------
const seenBehind = q => { const f = e => e.y < q.y && e.y > q.y - 56 && Math.abs(e.x - q.x) < 30; return f(G.p) || G.foes.some(f); };
const _drawProp = drawProp;
drawProp = function (q) {
  if (!q.cover) return _drawProp(q);
  const base = q.y + q.h / 2 + 3, img = pieceOf(q.kind, q.look), hurt = q.max ? 1 - q.hp / q.max : 0; q.see = (q.see || 0) + ((q.kind === 'tree' && seenBehind(q) ? 1 : 0) - (q.see || 0)) * 0.15;
  shadow(q.x, q.y + q.h / 2, q.w / 2 + 4);
  if (q.see > 0.02) { // the crown turns see-through when somebody walks behind it
    const k = artK(), cut = 76, X = snap(q.x - img.width * k / 2), Y = snap(base - img.height * k), w = img.width * k; if (LIT.on && LIT.cast) castShadow(img, q.x, base, 1);
    cx.drawImage(img, 0, cut, img.width, img.height - cut, X, Y + cut * k, w, (img.height - cut) * k); cx.globalAlpha = 1 - q.see * 0.62; cx.drawImage(img, 0, 0, img.width, cut, X, Y, w, cut * k); cx.globalAlpha = 1; return;
  }
  spr(q.flash > 0 ? whiteOf(img) : img, q.x, base, 1, 1 - Math.round(hurt * 3) * 0.1); // crumbling walls sink lower
};
function drawPools(L, on) { // on the ground, under everyone
  const k = artK(), K = KITS[L.look];
  for (const r of L.rooms) if (r.seen && r.soft) for (const q of r.soft) if (q.type === 'pool' && on(q.x, q.y, q.rx + 20)) {
    if (q.a !== artA()) { q.a = artA(); q.c = poolArt(q, K); }
    const c = q.c, sd = q.seed * 9 | 0; cx.globalAlpha = 1 - r.fade; cx.drawImage(c, snap(q.x - c.width * k / 2), snap(q.y - c.height * k / 2), c.width * k, c.height * k); cx.globalAlpha = 1;
    cx.fillStyle = K.water[0]; for (let i = 0; i < 5; i++) { const t = (G.t * 0.22 + hash(i, 3, sd)) % 1, w = Math.round(Math.sin(t * Math.PI) * 9) * k, x = q.x + (hash(i, 1, sd) - 0.5) * q.rx * 1.2, y = q.y + (hash(i, 2, sd) - 0.4) * q.ry * 1.1; if (w > k) cx.fillRect(snap(x - w / 2), snap(y), w, k); } // glints
    if (K.pool === 'spark' && q.t > 4 && G.L.lock === r) { // about to crackle
      const n = Math.floor(G.t * 12); cx.fillStyle = '#fff4a0'; for (let i = 0; i < 12; i++) { const a = hash(i, n, 1) * TAU, d = Math.sqrt(hash(i, n, 2)) * 0.95; cx.fillRect(snap(q.x + Math.cos(a) * d * q.rx), snap(q.y + Math.sin(a) * d * q.ry), 3 * k, k); }
      cx.strokeStyle = Math.floor(G.t * 5) % 2 ? '#fff4a0' : '#ff2f6d'; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(q.x, q.y, q.rx, q.ry, 0, 0, TAU); cx.stroke();
    }
  }
}
function drawGrassRow({ q, r }) { // the roots stand still, the tips sway, and more so when you push through
  const k = artK(), c = r.c, w = c.width, near = G.p.grass === q && Math.abs(G.p.y - r.y) < 12 && G.p.moving, W = G.L.wx, gust = W && W.kind === 'wind' ? W.k : 0, s = Math.round(Math.sin(G.t * (near ? 11 : gust > 0.5 ? 5 : 1.6) + r.s) * (near || gust > 0.5 ? 2 : 1)), x = snap(q.x - w * k / 2), y = snap(r.y + 3 - c.height * k), a = Math.round(c.height * 0.36), b = Math.round(c.height * 0.7);
  cx.drawImage(c, 0, b, w, c.height - b, x, y + b * k, w * k, (c.height - b) * k); cx.drawImage(c, 0, a, w, b - a, x + Math.trunc(s / 2) * k, y + a * k, w * k, (b - a) * k); cx.drawImage(c, 0, 0, w, a, x + s * k, y, w * k, a * k);
}
function listGrass(L, on, list) {
  for (const r of L.rooms) if (r.seen && r.soft && r.fade < 0.5) for (const q of r.soft) if (q.type === 'grass' && on(q.x, q.y, q.rx + 20)) { if (q.a !== artA()) { q.a = artA(); q.rows = grassArt(q, KITS[L.look]); } for (const w of q.rows) list.push([w.y, drawGrassRow, { q, r: w }]); }
}
function drawHush() { // a leaf over your head while hidden, question marks over foes who lost you
  const p = G.p; if (!p.hid || G.state !== 'play') return; const k = artK(), x = snap(p.x), y = snap(p.y - 47 + Math.sin(G.t * 3) * 1.5), line = '#23605c', R = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a * k, y + b * k, w * k, h * k); };
  R(-6, -3, 12, 8, line); R(-4, -5, 12, 8, line); R(-5, -2, 9, 6, '#7cc86c'); R(-3, -4, 10, 6, '#7cc86c'); R(-2, -3, 8, 2, '#d4f08c'); R(-7, 4, 3, 2, line); for (let i = 0; i < 7; i++) R(-4 + i, 3 - i, 1, 1, '#2e8c74');
  for (const e of G.foes) if (!e.boss) text('?', e.x, e.y - 40 + Math.sin(G.t * 4 + e.x) * 1.5, { a: 1, c: '#ffe890', o: '#5c4498' });
}
const _beginLight = beginLight;
beginLight = function (L) {
  _beginLight(L); if (L.look === undefined) return; const N = MOODS[L.look].night;
  for (const r of L.rooms) if (r.seen) { const a = 1 - r.fade; for (const q of r.props) if (q.kind === 'lantern') addLight(q.x, q.y - 16, N ? 74 : 46, '#ffe0a0', ((N ? 0.75 : 0.4) + 0.04 * Math.sin(G.t * 7 + q.x)) * a, N ? 0.2 : 0.12); if (N && r.soft) for (const q of r.soft) if (q.type === 'pool') addLight(q.x, q.y, q.rx * 1.5, KITS[L.look].water[3], 0.4 * a, 0.08); }
};
