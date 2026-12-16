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
let _sky = null;
function drawNewSky() {
  const k = artK(), w = Math.ceil(VW / k), h = Math.ceil(VH / k), big = VW > 390 ? 4 : 3, q = VH < 360 ? 1 : 2, ty = Math.max(4, Math.min(VH - 130 - q * 38 - big * 9, VH * 0.3));
  if (!FLOAT.left) buildIslands();
  if (!_sky || _sky.width !== w || _sky.height !== h) { // painted once per window size
    const b = new Buf(w, h), T = ['#7898f4', '#8ca8f8', '#a8b4fc', '#c8bcfc', '#e8c4f4', '#fcccE0', '#ffdccc'].map(c => u32(c.toLowerCase()));
    for (let y = 0; y < h; y++) { const r = Math.floor(y / 3), j = (hash(r, 7) - 0.5) * 40; for (let x = 0; x < w; x++) { const s = y / h * 8 + Math.sin((x + j) * 0.018 + r * 0.1) * 0.5 - 0.3; b.d[y * w + x] = T[Math.max(0, Math.min(6, Math.floor(s)))]; } }
    for (let i = 0; i < 34; i++) { const x = Math.floor(hash(i, 5) * w), y = Math.floor(hash(i, 6) * h * 0.5), c = u32('#fffbe0'); b.put(x, y, c); if (i % 3 === 0) { b.put(x + 1, y, c); b.put(x - 1, y, c); b.put(x, y + 1, c); b.put(x, y - 1, c); } }
    // a towering cloud behind the name, and two banks behind the cards
    const tower = [], C = w / 2, Y = ty / k; for (const [dx, dy, r] of [[0, -6, 40], [-44, 14, 38], [46, 12, 40], [-92, 40, 36], [94, 42, 38], [0, 34, 50], [-60, 60, 48], [62, 62, 48], [-130, 74, 34], [132, 76, 34], [0, 84, 54]]) tower.push([C + dx, Y + dy + 8, r]);
    puffs(b, tower, [[0, 2, 1.5], [0, 1, 0], [-2, -4, -5], [-4, -10, -13]], ['#9c94ec', '#c8c0fa', '#e4daff', '#f6eeff']);
    const bank = (y, r0, c) => { const l = []; for (let x = -20; x < w + 40; x += r0 * 1.15) l.push([x + (hash(x, 3) - 0.5) * 10, y + (hash(x, 4) - 0.5) * 14, r0 * (0.85 + hash(x, 5) * 0.4)]); puffs(b, l, PUFF, c); const u = u32(c[2]); for (let j = Math.round(y); j < h; j++) for (let i = 0; i < w; i++) if (j > y + r0 * 0.3) b.put(i, j, u); };
    bank(h - 120 * 1.2, 26, ['#8c80d8', '#b4a4ec', '#d8c4f4', '#f4dcf4', '#fff2f4']); bank(h - 40, 22, ['#7a6cc4', '#b8a0e8', '#ecc8e6', '#ffece4', '#fffcf2']); _sky = b.done();
  }
  cx.drawImage(_sky, 0, 0, w * k, h * k);
  for (let i = 0; i < 6; i++) { const img = FLOAT.puff[i % 3], iw = img.width * k, sp = VW + iw + 60; cx.drawImage(img, snap(((i * 157 + G.t * (3 + i % 3 * 3)) % sp) - iw), snap((i * 61) % (VH * 0.5) - 6), iw, img.height * k); }
  const off = Math.min(VW / 2 - 4, 236); // the islands hover where the palm trees stood
  for (const [img, x, p] of [[FLOAT.left, VW / 2 - off + 24, 0], [FLOAT.right, VW / 2 + off - 24, 2]]) { const iw = img.width * k, ih = img.height * k; cx.drawImage(img, snap(clamp(x - iw / 2, 2, VW - iw - 2)), snap(VH - 112 - ih + 10 + Math.sin(G.t * 1.3 + p) * 2.5), iw, ih); }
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
