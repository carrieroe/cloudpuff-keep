'use strict';
// New-look title sky, the castle, softer panels and the heads-up display. Positions on the title screen are the game's own.
const FLOAT = {};
function buildIslands() {
  FLOAT.puff = [0, 1, 2].map(n => { const w = 70 + n * 34, h = 40 + n * 10, b = new Buf(w, h), list = []; for (let i = 0; i < 5 + n; i++) { const t = i / (4 + n); list.push([14 + t * (w - 28), h - 12 - Math.sin(t * Math.PI) * h * 0.34, 9 + Math.sin(t * Math.PI) * (6 + n * 3)]); } puffs(b, list, PUFF_BACK, ['#a8a0ec', '#d4c8fa', '#f4e4f8', '#fffaf6']); return b.done(); });
}
// The home page flies over a sky world: every layer is a strip that wraps around, and nearer strips pass faster.
const SKY = { key: '', tile: 720, calm: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1, lean: 0 };
function buildScenery(w, h, ty, big, tall) {
  const T = SKY.tile, k = artK(), name = (ty + big * 9) / k, g = clamp(h / 520, 1, 2.2), H0 = Math.round(tall ? tall.ground / k + 8 : Math.min(h - 144, Math.max(name + 130, h * 0.6))), tallest = Math.round(clamp((H0 - name) * 0.5, 92, 230)), up = tallest / 92, U = list => list.map(c => u32(c.toLowerCase())), strip = (hh, f) => { const b = new Buf(T, hh); f(b); return b.done(); }, L = SKY.layers = [];
  const turn = n => TAU * n / T; SKY.H0 = H0; SKY.peak = tallest;
  // sky: streaky bands of dawn colour
  L.push({ y: 0, v: 4, img: strip(H0 + 50, b => { const C = U(['#6c8cf0', '#7c9cf6', '#92b0fa', '#b0bcfc', '#d0c0fa', '#f0c8f0', '#ffd4dc', '#ffe6d0']); for (let y = 0; y < b.h; y++) { const r = Math.floor(y / 3), j = (hash(r, 7) - 0.5) * 46; for (let x = 0; x < T; x++) { const s = y / H0 * 7.6 + Math.sin((x + j) * turn(2) + r * 0.09) * 0.55 + Math.sin((x - j) * turn(5) - r * 0.05) * 0.25 - 0.2; b.d[y * T + x] = C[Math.max(0, Math.min(7, Math.floor(s)))]; } } }) });
  SKY.stars = Array.from({ length: 26 }, (_, i) => [hash(i, 5) * w, hash(i, 6) * H0 * 0.45, i]);
  // a low sun with pale rings, half behind the peaks
  SKY.sun = (() => { const b = new Buf(132, 132); [['#ffdce0', 64], ['#ffe6da', 48], ['#fff0d4', 35], ['#fffbe8', 26]].forEach(([c, r]) => b.ell(66, 66, r, r, u32(c))); return b.done(); })();
  // mountains: peaks with a lit side, a shaded side and snow that runs down in fingers
  const range = (n, lo, hi, slope, seed, C, v, sink) => { hi = Math.round(hi); const hh = hi + sink + 30, P = Array.from({ length: n }, (_, i) => [(i + 0.2 + hash(i, seed) * 0.6) * T / n, lo + hash(i, seed + 1) * (hi - lo)]); C = U(C); L.push({ y: H0 - hi, v, img: strip(hh, b => { for (let x = 0; x < T; x++) { let top = 0, at = 0, pk = 0; for (const [px, ph] of P) for (const q of [px - T, px, px + T]) { const e = ph - Math.abs(x - q) * slope - hash(Math.floor(x / 3), seed + 4) * 2; if (e > top) { top = e; at = x - q; pk = ph; } } for (let y = Math.max(0, Math.round(hi - top)); y < hh; y++) { const d = y - (hi - top), row = Math.floor(y / 4), zig = (hash(row, seed + 5) - 0.5) * 9 + (y - hi + pk) * 0.16, snow = y - (hi - pk) < (15 + hash(Math.floor(x / 4), seed + 6) * 16) * up && pk > lo + (hi - lo) * 0.25; b.d[y * T + x] = snow ? (at < zig ? C[0] : C[1]) : y > hi - 6 + hash(Math.floor(x / 9), seed + 7) * 8 ? C[4] : at < zig ? C[2] : C[3]; } } }) }); };
  range(Math.max(4, Math.round(7 / Math.sqrt(up))), 46 * up, tallest, 0.95, 21, ['#f6f2ff', '#d4d0fc', '#b4bcfa', '#9ca4f2', '#c8c8fc'], 7, 20); range(Math.max(5, Math.round(9 / Math.sqrt(up))), 22 * up, 56 * up, 0.72, 41, ['#f0ecff', '#c4c4fa', '#98a8f0', '#8090e4', '#b4b8f8'], 11, 30);
  // wooded hills in the haze
  L.push({ y: H0 - 34, v: 16, img: strip(110, b => { const l = []; for (let i = 0; i < 44; i++) { const x = i * T / 44, r = 9 + hash(i, 61) * 8; l.push([x, 40 - Math.sin(x * turn(3)) * 10 - Math.sin(x * turn(7) + 2) * 5, r]); } for (const [dx, dy, g, c] of [[0, 1, 1, '#5c94b8'], [0, -1, -1, '#78bcc0'], [-1, -3, -4, '#a0dcc0'], [-2, -5, -8, '#d0f0c4']]) for (const [x, y, r] of l) if (r + g > 1) b.ell(x + dx, y + dy, r + g, (r + g) * 0.86, u32(c), true); for (let x = 0; x < T; x++) { let y = 40; while (y < 110) { if (!b.d[y * T + x] || y > 52) b.d[y * T + x] = u32('#78bcc0'); y++; } } }) });
  // a sea of clouds, bank after bank down to the bottom edge
  const A = ['#8c88e0', '#b0a8f0', '#d4c8fa', '#f0dff8', '#fff6f8'], Z = ['#7a6cc4', '#b8a0e8', '#ecc8e6', '#ffece4', '#fffcf2'], n = Math.max(2, Math.round((h - 40 - H0) / (95 * g)) + 1);
  SKY.banks = L.length; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = Math.round(H0 + (h - 40 - H0) * t), r0 = (17 + t * 9) * Math.sqrt(g) * (1 + (g - 1) * 0.3), m = Math.round(T / (r0 * 1.15)), tone = A.map((c, j) => mix(c, Z[j], t)), top = Math.round(46 * g), next = i < n - 1 ? (h - 40 - H0) / (n - 1) : 60;
    L.push({ y: y - top, v: 22 + 30 * t, img: strip(Math.ceil(top + next + 30), b => { const l = []; for (let q = 0; q < m; q++) { const x = q * T / m; l.push([x + (hash(q, 3 + i) - 0.5) * 10, top - (Math.sin(x * turn(2) + i * 2) * 5 + Math.sin(x * turn(5) + i) * 3) * g * g + (hash(q, 4 + i) - 0.5) * 12, r0 * (0.8 + hash(q, 5 + i) * 0.45)]); } puffs(b, l, PUFF, tone, true); const body = u32(tone[2]), sag = x => top + r0 * 0.3 - (Math.sin(x * turn(2) + i * 2) * 5 + Math.sin(x * turn(5) + i) * 3) * g * g, lite = u32(tone[3]), deep = u32(tone[1]); for (let x = 0; x < T; x++) for (let yy = Math.round(sag(x)); yy < b.h; yy++) b.d[yy * T + x] = body; for (let q = 0; q < 34; q++) { const x = Math.floor(hash(q, 72 + i) * T), yy = Math.round(sag(x) + r0 * 0.4 + hash(q, 71 + i) * next), l2 = 10 + Math.floor(hash(q, 73 + i) * 34); b.rect(x, yy, l2, 2, q % 3 ? lite : deep, true); b.rect(x + 5, yy - 1, l2 - 14, 1, q % 3 ? lite : deep, true); } }) }); }
  // the tall cloud the name rests on
  const C = 170, tb = new Buf(340, 170), tower = [[0, -6, 40], [-44, 14, 38], [46, 12, 40], [-92, 40, 36], [94, 42, 38], [0, 34, 50], [-60, 60, 44], [62, 62, 44], [-130, 66, 28], [132, 68, 28]].map(([dx, dy, r]) => [C + dx, 52 + dy, r]);
  puffs(tb, tower, [[0, 2, 1.5], [0, 1, 0], [-2, -4, -5], [-4, -10, -13]], ['#9c94ec', '#c8c0fa', '#e4daff', '#f6eeff']); SKY.tower = tb.done();
  const name0 = ty / k; SKY.ground = tall ? H0 - 8 : Math.round(Math.min(H0 - 8, (VH - 121) / k + 20)); const ch = tall ? Math.round(clamp(SKY.ground - tall.end / k + 10, 130, 560)) : Math.round(clamp(SKY.ground - name0 + 44, 130, 470)); SKY.castle = buildCastle(Math.round(Math.max(w * 0.27, Math.min(w * 0.42, ch * 0.64))), ch);
  // little islands that drift by, one with a waterfall
  const isle = (fall, tree) => { const c = prop5(46, 62, g => { if (fall) { g.rect(29, 25, 5, 34, '#c8ecff').rect(30, 25, 2, 34, '#ffffff'); for (let i = 0; i < 6; i++) g.rect(28 + (i * 3) % 7, 54 + i, 3, 1, '#ffffff'); } form(g, P5([[3, 25], [43, 25], [35, 33], [27, 36], [22, 45], [17, 37], [9, 33]]), ['#e4c4e0', '#b898d4', '#8870bc', '#6450a0'], '#5c4c9c', { cuts: [-0.4, 0.2, 0.7] }); form(g, R5(23, 24, 21, 5, 2.2), ['#e0f49c', '#a8e08c', '#68bc94'], '#3c8088', { cuts: [-0.2, 0.5] }); if (tree) { trunk5(g, 16, 14, 24, 3); form(g, circ([11, 12, 7, 6], [20, 11, 7, 7], [16, 6, 7, 6]), tree, '#8c3c74', { cuts: [-0.3, 0.3, 0.8] }); } }).canvas(); c.art = true; return c; };
  SKY.isles = [isle(1, ['#ffe4ec', '#ffb4cc', '#ec84b0', '#b060a0']), isle(0, ['#ecf8b0', '#a8e08c', '#5cb494', '#3c8088'])];
}
// Cloudpuff Keep itself: a castle on a floating island. W is half its width, H its height from the ground to the tallest tip, in art pixels.
function buildCastle(W, H) {
  const X = Math.round(W + 34), Y = Math.round(H + 8), b = new Buf(X * 2, Y + 104), U = l => l.map(u32), a = W / 170;
  const stone = U(['#fffaf4', '#f0e8fc', '#d4ccf6', '#aea6e6', '#8c84d0']), blue = U(['#b4c8ff', '#8ca0f8', '#6874e0', '#4a50b4']), rose = U(['#ffd0dc', '#fca0bc', '#dc70a4', '#a44c94']), line = u32('#544c9c'), gold = u32('#ffe490'), warm = u32('#ffd070'), lit = u32('#fff8d0');
  const tone = (t, y) => { const j = t + (hash(Math.floor(y / 3), 17) - 0.5) * 0.14; return j < -0.36 ? 1 : j < -0.08 ? 0 : j < 0.16 ? 1 : j < 0.34 ? 2 : 3; };
  const block = (x, w, up, lo, seed) => { const x0 = Math.round(X + x - w / 2), y0 = Math.round(Y - up), y1 = Math.round(Y - lo); b.rect(x0 - 1, y0 - 1, w + 2, y1 - y0 + 1, line); for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) { const n = tone((i + 0.5) / w - 0.5, y), low = y1 - y < 10 ? 1 : 0; b.put(x0 + i, y, stone[Math.min(4, n + low)]); } for (let i = 0; i < w * (y1 - y0) / 150; i++) { const y = y0 + 5 + Math.floor(hash(i, seed) * (y1 - y0 - 9)), q = 2 + Math.floor(hash(i, seed + 1) * (w - 9)); b.rect(x0 + q, y, 5, 1, stone[Math.min(4, tone(q / w - 0.5, y) + 1)]); } };
  const teeth = (x, w, up) => { const x0 = Math.round(X + x - w / 2), y = Math.round(Y - up), n = Math.max(3, Math.round(w / 8)) * 2 - 1; b.rect(x0 - 3, y - 1, w + 6, 5, line); b.rect(x0 - 2, y, w + 4, 3, stone[1]); b.rect(x0 - 2, y + 2, w + 4, 1, stone[3]); for (let i = 0; i < n; i += 2) { const p = Math.round(x0 - 2 + (w + 4) * i / n), q = Math.round(x0 - 2 + (w + 4) * (i + 1) / n) - p; b.rect(p - 1, y - 5, q + 2, 5, line); b.rect(p, y - 4, q, 5, stone[i / n < 0.6 ? 0 : 2]); } };
  const flags = [], roof = (x, w, up, h, C) => { const cx = X + x, y0 = Math.round(Y - up); for (const pad of [1, 0]) for (let i = 0; i <= h; i++) { const t = i / h, r = (w / 2 + 4) * (0.12 * t + 0.88 * Math.pow(t, 1.25)) + pad, y = y0 - h + i; for (let p = Math.round(cx - r); p < Math.round(cx + r); p++) { const s = (p - cx) / r + (hash(Math.floor(i / 3), 23) - 0.5) * 0.16; b.put(p, y, pad ? line : i % 9 === 8 && i > 8 ? C[Math.min(3, (s < -0.2 ? 0 : s < 0.35 ? 1 : 2) + 1)] : C[s < -0.2 ? 0 : s < 0.35 ? 1 : 2]); } } b.rect(Math.round(cx - w / 2 - 5), y0 + 1, w + 10, 3, line); b.rect(Math.round(cx - w / 2 - 4), y0 + 1, w + 8, 2, C[3]); b.rect(Math.round(cx) - 1, y0 - h - 5, 2, 6, gold); flags.push([Math.round(cx), y0 - h - 5]); };
  const pane = (x, up, w = 6, h = 10) => { const x0 = Math.round(X + x - w / 2), y = Math.round(Y - up); b.rect(x0 - 1, y, w + 2, h + 1, line); b.rect(x0, y - 1, w, 1, line); b.rect(x0, y, w, h, warm); b.rect(x0, y, w >> 1, h - 3, lit); b.rect(x0 + (w >> 1) - 1, y, 1, h, u32('#c87c74')); };
  const tower = (x, w, up, rh, C, lo = 0) => { w = Math.max(12, Math.round(w * a)); block(x * a, w, up * H, lo, Math.round(x + 300)); roof(x * a, w, up * H, Math.round(rh * H), C); for (let y = up * H - 11; y > 40 * H / 200 + lo; y -= 34) pane(x * a, y, w > 24 ? 8 : 6, w > 24 ? 13 : 9); };
  const wall = (x, w, up) => { w = Math.round(w * a); block(x * a, w, up * H, 0, Math.round(x + 600)); teeth(x * a, w, up * H); };
  // the rock it stands on: a lit left face, a shaded right one, long roots in the middle
  const rock = U(['#e8c4e4', '#c098d8', '#9474c4', '#6c58ac']), R = W + 22; for (let x = -R; x < R; x++) { const t = x / R, e = Math.sqrt(1 - t * t), col = Math.floor((x + R) / 7), d = 6 + e * 20 + Math.pow(1 - Math.abs(t), 1.4) * 44 * (0.55 + hash(col, 81) * 0.6) + hash(Math.floor(x / 2), 82) * 4; for (let y = 0; y < d; y++) { const s = t * 0.9 + (hash(col, 83) - 0.5) * 0.9 + y / d * 0.7; b.put(X + x, Y + y + 2, y > d - 2 ? line : rock[s < -0.15 ? 0 : s < 0.35 ? 1 : s < 0.85 ? 2 : 3]); } }
  // back to front: far spires, the great keep, side towers, then the walls and the gate
  tower(-40, 26, 0.6, 0.2, rose); tower(40, 26, 0.6, 0.2, rose); tower(-92, 24, 0.46, 0.18, blue); tower(92, 24, 0.46, 0.18, blue); tower(0, 46, 0.7, 0.28, blue); wall(-62, 70, 0.36); wall(62, 70, 0.36);
  for (const s of [-1, 1]) { pane(s * 52 * a, H * 0.28, 8, 13); pane(s * 74 * a, H * 0.28, 8, 13); tower(s * 112, 30, 0.42, 0.2, rose); wall(s * 134, 34, 0.2); tower(s * 154, 22, 0.28, 0.17, blue); tower(s * 30, 22, 0.42, 0.16, blue); }
  wall(0, 44, 0.38); const gw = Math.round(13 * a) + 2, gh = Math.round(H * 0.2); b.ell(X, Y - gh, gw + 3, gw + 3, line); b.rect(X - gw - 3, Y - gh, gw * 2 + 6, gh, line); b.ell(X, Y - gh, gw + 2, gw + 2, stone[1]); b.rect(X - gw - 2, Y - gh, gw * 2 + 4, gh, stone[1]); b.ell(X, Y - gh, gw, gw, line); b.rect(X - gw, Y - gh, gw * 2, gh, line); b.ell(X, Y - gh + 1, gw - 1, gw - 1, u32('#8858b0')); b.rect(X - gw + 1, Y - gh + 1, gw * 2 - 2, gh, u32('#8858b0')); b.rect(X - gw + 3, Y - gh, 3, gh, u32('#b080d0')); b.rect(X, Y - gh - gw + 1, 1, gh + gw, line); b.rect(X - 4, Y - Math.round(gh * 0.45), 2, 3, gold); b.rect(X + 3, Y - Math.round(gh * 0.45), 2, 3, gold);
  const sy = Math.round(Y - H * 0.335); b.rect(X - 1, sy - 4, 3, 9, gold); b.rect(X - 4, sy - 1, 9, 3, gold); b.rect(X - 2, sy - 2, 5, 5, lit); // a star over the gate
  // lawn, path and round bushes
  for (const [r, dy, c] of [[R + 1, 2, '#3c8088'], [R, 0, '#68bc94'], [R - 2, -1, '#a8e08c'], [R - 12, -2, '#d4f498']]) b.ell(X, Y + 2 + dy, r, r > R - 3 ? 6 : 3, u32(c)); for (let i = 0; i < 70; i++) { const x = Math.floor((hash(i, 91) - 0.5) * R * 1.9); b.rect(X + x, Y + 6, 2, 2 + Math.floor(hash(i, 92) * 5), u32(i % 3 ? '#68bc94' : '#3c8088')); } b.ell(X, Y + 2, gw + 5, 4, u32('#fff0e4')); b.ell(X + 2, Y + 4, gw + 7, 3, u32('#e4ccec'));
  const bush = []; for (const s of [-1, 1]) for (const [x, r] of [[26, 6], [60, 8], [70, 6], [88, 7], [132, 8], [142, 6], [172, 8]]) bush.push([X + s * x * a, Y - r * 0.5 + 2, r]); puffs(b, bush, [[0, 1, 1], [0, 0, 0], [-1, -2, -2], [-2, -3, -4]], ['#2c6c80', '#54b08c', '#98d884', '#dcf8a0']);
  b.done(); return { img: b.c, X, Y, flags, falls: [-0.82, 0.8].map(t => Math.round(X + t * R)) };
}
function drawCastle(k, t) {
  const c = SKY.castle, x0 = VW / 2 - c.X * k - SKY.lean * 9, y0 = (SKY.ground - c.Y) * k + Math.sin(G.t * 0.7) * 2.5, at = (x, y, w, h, color) => { cx.fillStyle = color; cx.fillRect(snap(x0) + x * k, snap(y0) + y * k, w * k, h * k); };
  for (const x of c.falls) { for (let i = 0; i < 64; i += 4) { cx.globalAlpha = 1 - i / 68; at(x, c.Y + 7 + i, 7, 4, '#bce4ff'); } cx.globalAlpha = 0.9; for (let i = 0; i < 9; i++) { const y = (i * 7.3 + t * 46) % 60; at(x + i * 3 % 6, c.Y + 7 + Math.floor(y), 1, 6, '#ffffff'); } cx.globalAlpha = 1; } // water running off the edge
  cx.drawImage(c.img, snap(x0), snap(y0), c.img.width * k, c.img.height * k);
  for (const x of c.falls) { at(x, c.Y + 5, 7, 3, '#e4f6ff'); for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i / 5) % 1; cx.globalAlpha = (1 - q) * 0.8; at(x - 3 + Math.round(i * 3 - q * 4), c.Y + 62 + Math.round(q * 10), 3, 2, '#ffffff'); } cx.globalAlpha = 1; }
  for (const [dx, dy, i, f] of [[-1, 12, 0, 1], [0.98, 16, 1, -1], [-0.5, 34, 1, -1], [0.52, 30, 0, 1]]) { const q = FLOAT.puff[i]; cx.drawImage(q, snap(x0 + (c.X * (1 + dx * 0.86) - q.width / 2) * k + Math.sin(G.t * 0.5 + dx * 3) * 4 * f), snap(y0 + (c.Y + dy - q.height / 2) * k), q.width * k, q.height * k); }
  c.flags.forEach(([x, y], i) => { for (let j = 0; j < 9; j++) at(x + 1 + j, y - 3 + Math.round(Math.sin(t * 5 - j * 0.7 + i) * j * 0.16), 1, 5 - (j >> 1), i % 2 ? '#ffd47c' : '#ff9cbc'); });
}
function drawNewSky(tall) {
  const k = artK(), w = Math.ceil(VW / k), h = Math.ceil(VH / k), big = tall ? tall.big : VW > 390 ? 4 : 3, q = VH < 360 ? 1 : 2, ty = tall ? tall.end - big * 9 : Math.max(4, Math.min(VH - 130 - q * 38 - big * 9, VH * 0.3)), key = [w, h, S, !!tall].join(), t = G.t * SKY.calm;
  if (!FLOAT.puff) buildIslands(); if (SKY.key !== key) { SKY.key = key; buildScenery(w, h, ty, big, tall); }
  if (!In.touch && In.mx >= 0 && In.mx <= VW) SKY.lean += ((In.mx / VW - 0.5) * SKY.calm - SKY.lean) * 0.05; // the view leans a little after the mouse
  const put = (img, x, y) => { const iw = img.width * k; if (x < VW && x + iw > 0) cx.drawImage(img, snap(x), snap(y), iw, img.height * k); };
  const roll = l => { const iw = l.img.width * k; let x = -(((t * l.v * k + SKY.lean * l.v * 0.5) % iw) + iw) % iw; for (; x < VW; x += iw) put(l.img, x, l.y * k); }, wrap = (i, iw, v, gap) => VW - ((i * gap + t * v) % (VW + iw + 80) + VW + iw + 80) % (VW + iw + 80);
  cx.fillStyle = '#ecc8e6'; cx.fillRect(0, 0, VW, VH); const [sky, far, near, hills] = SKY.layers; roll(sky);
  for (const [x, y, i] of SKY.stars) { const a = 0.5 + 0.5 * Math.sin(G.t * 1.6 + i * 1.7); cx.globalAlpha = a; cx.fillStyle = '#fffbe0'; const X = snap(x * k), Y = snap(y * k); cx.fillRect(X, Y, k, k); if (i % 3 === 0) { cx.fillRect(X - k, Y, 3 * k, k); cx.fillRect(X, Y - k, k, 3 * k); } } cx.globalAlpha = 1;
  put(SKY.sun, VW * 0.24 - 66 * k - SKY.lean * 3, (SKY.H0 - SKY.peak - 36) * k + Math.sin(G.t * 0.2) * 2); if (!tall) put(SKY.tower, VW / 2 - 170 * k - SKY.lean * 5, ty - 44 * k + Math.sin(G.t * 0.7) * 1.5); roll(far);
  for (let i = 0; i < 4; i++) { const img = FLOAT.puff[i % 3]; put(img, wrap(i, img.width * k, 5 + i % 3, 173), (14 + i * 47 % 150) * k + i * VH * 0.02); }
  roll(near);
  // a small flock, wings beating
  const fx = wrap(0, 60, 15, 0), fy = (SKY.H0 - 92) * k; cx.fillStyle = '#6c64b8'; for (let i = 0; i < 5; i++) { const X = snap(fx + i * 9 * k * 1.4), Y = snap(fy + Math.abs(i - 2) * 5 * k + Math.sin(G.t + i) * 2), u = Math.sin(G.t * 7 + i * 1.3) > 0 ? -1 : 1; cx.fillRect(X, Y, k, k); cx.fillRect(X - 2 * k, Y + u * k, 2 * k, k); cx.fillRect(X + k, Y + u * k, 2 * k, k); }
  roll(hills); for (let i = 0; i < 3; i++) { const img = SKY.isles[i % 2]; put(img, wrap(i, img.width * k, 13 + i * 2, VW * 0.45 + 37), (SKY.H0 - 66 + i % 2 * 20) * k + Math.sin(G.t * 0.9 + i * 2) * 2); }
  const banks = SKY.layers.slice(SKY.banks); banks.forEach((l, i) => { roll(l); if (!i) drawCastle(k, t); if (i < banks.length - 2) { const img = SKY.isles[i % 2], z = 1 + i % 2; cx.save(); cx.translate(snap(wrap(i + 1, img.width * k * z, l.v + 3, VW * 0.4 + 23)), snap((l.y + banks[0].img.height * 0.28) * k + Math.sin(G.t * 0.8 + i) * 2)); cx.scale(k * z, k * z); cx.drawImage(img, 0, 0); cx.restore(); } });
}

// panels and buttons: flat and soft. Round corners, one pastel fill, a thin line in a deeper tone of the same colour, nothing raised.
const SOFT = { '#fff9e2': '#fffaf4', '#f08a9c': '#ffb0c4', '#5a64a8': '#b8b0f4', '#8a7fa8': '#a49cdc', '#ffe27a': '#ffe6a4', '#ffe9a0': '#fff0c4', '#7cc48d': '#aee0bc', '#f08a5c': '#ffc0a0', '#8f6fd0': '#c4acf0' };
const deepOf = c => mix(c, '#5c3c9c', 0.62), EDGE = '#7c6cc0';
const newPanel = function (x, y, w, h, fill = '#fff9e2', edge = INK) {
  fill = SOFT[fill] || fill; edge = edge === '#d9485a' ? '#ff94b0' : mix(fill, '#7c5cc4', 0.38);
  const u = artK(), r = Math.min(VH > VW * 1.2 ? 16 : 9, Math.floor(h / u / 4.5)); x = snap(x); y = snap(y); w = Math.round(w / u) * u; h = Math.round(h / u) * u;
  const body = (a, b, c, d, q, f) => { cx.fillStyle = f; for (let j = 0; j < q; j++) { const n = Math.round(q - Math.sqrt(q * q - (q - j - 0.5) ** 2)); cx.fillRect(a + n * u, b + j * u, c - 2 * n * u, u); cx.fillRect(a + n * u, b + d - (j + 1) * u, c - 2 * n * u, u); } cx.fillRect(a, b + q * u, c, d - 2 * q * u); };
  body(x, y, w, h, r, edge); body(x + u, y + u, w - 2 * u, h - 2 * u, r - 1, fill);
};
const newButton = function (label, x, y, w, f, o = {}) {
  const h = o.h || 20, k = o.k || 1, base = SOFT[o.fill || '#f08a9c'] || o.fill, c = over(x, y, w, h) ? mix(base, '#ffffff', 0.4) : base; // pointing at it only makes it lighter
  newPanel(x, y, w, h, c); text(label, x + w / 2, y + h / 2 - 5 * k, { a: 1, k, o: deepOf(base) }); btns.push({ x, y, w, h, f });
};
const newXpBar = function (x, y) {
  const p = G.p, w = 84, need = XP.need(p.lvl), full = G.state === 'levelup', pop = G.t - (G.xpT === undefined ? -9 : G.xpT), u = artK();
  G.xpShow = full ? 1 : G.xpShow > p.xp / need + 0.5 ? 0 : (G.xpShow || 0) + (Math.min(1, p.xp / need) - (G.xpShow || 0)) * 0.2;
  panel(x, y, w, 12, '#8a7fa8'); const q = snap((w - 4 * u) * clamp(G.xpShow, 0, 1)), X = snap(x) + 2 * u, Y = snap(y) + 2 * u, h = 12 - 4 * u;
  cx.fillStyle = pop < 0.12 ? '#ffffff' : '#ffc850'; cx.fillRect(X, Y, q, h); cx.fillStyle = '#fff0a0'; cx.fillRect(X, Y, q, 3 * u); cx.fillStyle = '#f49c54'; cx.fillRect(X, Y + h - 2 * u, q, 2 * u);
  center(SPR.fx.star, X + q, y + 6, 0, 1 + Math.max(0, 0.25 - pop) * 3); text('Lv ' + p.lvl, x + w / 2, y + 1.5, { a: 1 });
};
const newDrawHud = function () {
  const p = G.p, I = SPR.icon, u = artK(), W = 27 * u, put = (img, x, y) => cx.drawImage(img, snap(x), snap(y), img.width * u, img.height * u);
  let x = 4; const g = W - 1; for (let i = 0; i < p.maxhp; i += 2, x += g) put(p.hp >= i + 2 ? I.heart : p.hp > i ? I.halfheart : I.noheart, x, 3);
  for (let i = 0; i < p.armor; i++, x += g) put(I.armor, x, 3);
  for (let i = 0; i < p.blanks; i++) put(I.blank, 4 + i * (g - 2), 4 + W);
  const y = 5 + W * 2; put(I.key, 4, y); text(p.keys, 6 + W, y + W / 2 - 5); put(I.candy, 22 + W, y); text(p.candy, 24 + W * 2, y + W / 2 - 5); drawXpBar(5, y + W + 2);
  p.items.forEach((id, i) => put(I[id], 4 + (i % 5) * g, y + W + 17 + Math.floor(i / 5) * g));
  // weapon card, bottom right (raised above the touch buttons on phones)
  const w = p.guns[p.gi], gw = 74, gx = VW - gw - 6, gy = In.touch ? 76 : VH - 42; panel(gx, gy, gw, 36); cx.drawImage(SPR.gun[w.id], snap(gx + 5), snap(gy + 5), 42, 27);
  text(w.mag, gx + gw - 6, gy + 6, { a: 2, c: p.rel > 0 ? '#ffb0c0' : '#ffffff' }); text(w.g.ammo ? w.ammo : 'inf', gx + gw - 6, gy + 19, { a: 2, c: '#8fe6ff' });
  if (p.guns.length > 1) for (let i = 0; i < p.guns.length; i++) { cx.fillStyle = EDGE; cx.fillRect(gx + 4 + i * 7, gy - 6, 5, 5); cx.fillStyle = i === p.gi ? '#ffe27a' : '#fffaf0'; cx.fillRect(gx + 5 + i * 7, gy - 5, 3, 3); }
  if (G.boss) {
    const bw = Math.min(240, VW - 190), bx = (VW - bw) / 2, by = In.touch ? 24 : VH - 22, q = (bw - 4 * u) * clamp(G.boss.hp / G.boss.max, 0, 1), X = snap(bx) + 2 * u, Y = snap(by) + 2 * u, h = 12 - 4 * u;
    panel(bx, by, bw, 12, '#8a7fa8'); cx.fillStyle = '#fc6488'; cx.fillRect(X, Y, q, h); cx.fillStyle = '#ffb4b8'; cx.fillRect(X, Y, q, 2 * u); cx.fillStyle = '#c03c80'; cx.fillRect(X, Y + h - 2 * u, q, 2 * u); text(G.boss.d.name, VW / 2, by - 12, { a: 1 });
  }
  if (!In.k.Tab) drawMap(VW - 72, 6, 66, 50, 1);
};
drawItem = function (it) {
  const small = it.id === 'candy' && it.kind !== 'gun', img = small ? SPR.small.candy : iconOf(it), j = jig(it.t * 5), b = -Math.max(0, j) * 2.6, sq = j * 0.09;
  if (it.ped) { spr(SPR.prop.pedestal, it.x, it.y + 10); jelly(img, it.x, it.y - 4 + b, sq); } else { shadow(it.x, it.y + 3, small ? 4 : 6); jelly(img, it.x, it.y + 2 + b, sq); }
  if (it.price) { const s = String(it.price), w = textWidth(s) + 13; center(SPR.small.candy, it.x - w / 2 + 4, it.y + 17); text(s, it.x - w / 2 + 12, it.y + 12, { c: G.p.candy >= it.price ? '#ffffff' : '#ffa0a8' }); }
};
