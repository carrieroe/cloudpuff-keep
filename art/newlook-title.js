'use strict';
// New-look title sky, floating islands, softer panels and the heads-up display. Positions on the title screen are the game's own.
const FLOAT = {};
function buildIslands() {
  const island = (w, h, f) => { const c = prop5(w, h, f).canvas(); c.art = true; return c; };
  const base = (g, cx, y, w) => { form(g, P5([[cx - w, y], [cx + w, y], [cx + w * 0.72, y + 12], [cx + w * 0.42, y + 15], [cx + w * 0.2, y + 27], [cx - w * 0.1, y + 20], [cx - w * 0.4, y + 22], [cx - w * 0.7, y + 10]]), ['#e8b8d0', '#b484c4', '#7c5cb0', '#54408c'], '#382c74', { cuts: [-0.4, 0.2, 0.7] }); form(g, R5(cx, y, w + 2, 7, 2.2), ['#e0f48c', '#a0dc74', '#54b07c'], '#23606a', { cuts: [-0.2, 0.5] }); };
  const lay = (g, q, x, y) => q.d.forEach((c, i) => { if (c) g.set(x + i % q.w, y + Math.floor(i / q.w), c); });
  FLOAT.left = island(96, 108, g => { base(g, 48, 72, 42); lay(g, hillHouse(), 11, 18); lay(g, toad5(['#ffd0b4', '#f894a4', '#d46098', '#9c50a4']), 60, 28); });
  FLOAT.right = island(106, 124, g => { base(g, 53, 92, 46); lay(g, keepDoor(), 5, 6); });
  FLOAT.puff = [0, 1, 2].map(n => { const w = 70 + n * 34, h = 40 + n * 10, b = new Buf(w, h), list = []; for (let i = 0; i < 5 + n; i++) { const t = i / (4 + n); list.push([14 + t * (w - 28), h - 12 - Math.sin(t * Math.PI) * h * 0.34, 9 + Math.sin(t * Math.PI) * (6 + n * 3)]); } puffs(b, list, PUFF_BACK, ['#a8a0ec', '#d4c8fa', '#f4e4f8', '#fffaf6']); return b.done(); });
}
// The home page flies over a sky world: every layer is a strip that wraps around, and nearer strips pass faster.
const SKY = { key: '', tile: 720, calm: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1, lean: 0 };
function buildScenery(w, h, ty, big) {
  const T = SKY.tile, k = artK(), name = (ty + big * 9) / k, g = clamp(h / 520, 1, 2.2), H0 = Math.round(Math.min(h - 144, Math.max(name + 130, h * 0.6))), tallest = Math.round(clamp((H0 - name) * 0.5, 92, 230)), up = tallest / 92, U = list => list.map(c => u32(c.toLowerCase())), strip = (hh, f) => { const b = new Buf(T, hh); f(b); return b.done(); }, L = SKY.layers = [];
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
  // little islands that drift by, one with a waterfall
  const isle = (fall, tree) => { const c = prop5(46, 62, g => { if (fall) { g.rect(29, 25, 5, 34, '#c8ecff').rect(30, 25, 2, 34, '#ffffff'); for (let i = 0; i < 6; i++) g.rect(28 + (i * 3) % 7, 54 + i, 3, 1, '#ffffff'); } form(g, P5([[3, 25], [43, 25], [35, 33], [27, 36], [22, 45], [17, 37], [9, 33]]), ['#e4c4e0', '#b898d4', '#8870bc', '#6450a0'], '#5c4c9c', { cuts: [-0.4, 0.2, 0.7] }); form(g, R5(23, 24, 21, 5, 2.2), ['#e0f49c', '#a8e08c', '#68bc94'], '#3c8088', { cuts: [-0.2, 0.5] }); if (tree) { trunk5(g, 16, 14, 24, 3); form(g, circ([11, 12, 7, 6], [20, 11, 7, 7], [16, 6, 7, 6]), tree, '#8c3c74', { cuts: [-0.3, 0.3, 0.8] }); } }).canvas(); c.art = true; return c; };
  SKY.isles = [isle(1, ['#ffe4ec', '#ffb4cc', '#ec84b0', '#b060a0']), isle(0, ['#ecf8b0', '#a8e08c', '#5cb494', '#3c8088'])];
}
function drawNewSky() {
  const k = artK(), w = Math.ceil(VW / k), h = Math.ceil(VH / k), big = VW > 390 ? 4 : 3, q = VH < 360 ? 1 : 2, ty = Math.max(4, Math.min(VH - 130 - q * 38 - big * 9, VH * 0.3)), key = [w, h, S].join(), t = G.t * SKY.calm;
  if (!FLOAT.left) buildIslands(); if (SKY.key !== key) { SKY.key = key; buildScenery(w, h, ty, big); }
  if (!In.touch && In.mx >= 0 && In.mx <= VW) SKY.lean += ((In.mx / VW - 0.5) * SKY.calm - SKY.lean) * 0.05; // the view leans a little after the mouse
  const put = (img, x, y) => { const iw = img.width * k; if (x < VW && x + iw > 0) cx.drawImage(img, snap(x), snap(y), iw, img.height * k); };
  const roll = l => { const iw = l.img.width * k; let x = -(((t * l.v * k + SKY.lean * l.v * 0.5) % iw) + iw) % iw; for (; x < VW; x += iw) put(l.img, x, l.y * k); }, wrap = (i, iw, v, gap) => VW - ((i * gap + t * v) % (VW + iw + 80) + VW + iw + 80) % (VW + iw + 80);
  cx.fillStyle = '#ecc8e6'; cx.fillRect(0, 0, VW, VH); const [sky, far, near, hills] = SKY.layers; roll(sky);
  for (const [x, y, i] of SKY.stars) { const a = 0.5 + 0.5 * Math.sin(G.t * 1.6 + i * 1.7); cx.globalAlpha = a; cx.fillStyle = '#fffbe0'; const X = snap(x * k), Y = snap(y * k); cx.fillRect(X, Y, k, k); if (i % 3 === 0) { cx.fillRect(X - k, Y, 3 * k, k); cx.fillRect(X, Y - k, k, 3 * k); } } cx.globalAlpha = 1;
  put(SKY.sun, VW * 0.24 - 66 * k - SKY.lean * 3, (SKY.H0 - SKY.peak - 36) * k + Math.sin(G.t * 0.2) * 2); put(SKY.tower, VW / 2 - 170 * k - SKY.lean * 5, ty - 44 * k + Math.sin(G.t * 0.7) * 1.5); roll(far);
  for (let i = 0; i < 4; i++) { const img = FLOAT.puff[i % 3]; put(img, wrap(i, img.width * k, 5 + i % 3, 173), (14 + i * 47 % 150) * k + i * VH * 0.02); }
  roll(near);
  // a small flock, wings beating
  const fx = wrap(0, 60, 15, 0), fy = (SKY.H0 - 92) * k; cx.fillStyle = '#6c64b8'; for (let i = 0; i < 5; i++) { const X = snap(fx + i * 9 * k * 1.4), Y = snap(fy + Math.abs(i - 2) * 5 * k + Math.sin(G.t + i) * 2), u = Math.sin(G.t * 7 + i * 1.3) > 0 ? -1 : 1; cx.fillRect(X, Y, k, k); cx.fillRect(X - 2 * k, Y + u * k, 2 * k, k); cx.fillRect(X + k, Y + u * k, 2 * k, k); }
  roll(hills); for (let i = 0; i < 3; i++) { const img = SKY.isles[i % 2]; put(img, wrap(i, img.width * k, 13 + i * 2, VW * 0.45 + 37), (SKY.H0 - 66 + i % 2 * 20) * k + Math.sin(G.t * 0.9 + i * 2) * 2); }
  const off = Math.min(VW / 2 - 4, 236), isles = () => { for (const [img, x, p] of [[FLOAT.left, VW / 2 - off + 24, 0], [FLOAT.right, VW / 2 + off - 24, 2]]) { const iw = img.width * k, ih = img.height * k; cx.drawImage(img, snap(clamp(x - iw / 2, 2, VW - iw - 2)), snap(VH - 112 - ih + 10 + Math.sin(G.t * 1.3 + p) * 2.5), iw, ih); } };
  const banks = SKY.layers.slice(SKY.banks); banks.forEach((l, i) => { if (i === banks.length - 1) isles(); roll(l); if (i < banks.length - 2) { const img = SKY.isles[i % 2], z = 1 + i % 2; cx.save(); cx.translate(snap(wrap(i + 1, img.width * k * z, l.v + 3, VW * 0.4 + 23)), snap((l.y + banks[0].img.height * 0.28) * k + Math.sin(G.t * 0.8 + i) * 2)); cx.scale(k * z, k * z); cx.drawImage(img, 0, 0); cx.restore(); } });
}

// panels and buttons: flat and soft. Round corners, one pastel fill, a thin line in a deeper tone of the same colour, nothing raised.
const SOFT = { '#fff9e2': '#fffaf4', '#f08a9c': '#ffb0c4', '#5a64a8': '#b8b0f4', '#8a7fa8': '#a49cdc', '#ffe27a': '#ffe6a4', '#ffe9a0': '#fff0c4', '#7cc48d': '#aee0bc', '#f08a5c': '#ffc0a0', '#8f6fd0': '#c4acf0' };
const deepOf = c => mix(c, '#5c3c9c', 0.62), EDGE = '#7c6cc0';
const newPanel = function (x, y, w, h, fill = '#fff9e2', edge = INK) {
  fill = SOFT[fill] || fill; edge = edge === '#d9485a' ? '#ff94b0' : mix(fill, '#7c5cc4', 0.38);
  const u = artK(), r = Math.min(9, Math.floor(h / u / 4.5)); x = snap(x); y = snap(y); w = Math.round(w / u) * u; h = Math.round(h / u) * u;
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
