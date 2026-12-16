'use strict';
// New-look test copy, part 2: paints the Cellar's rooms and swaps the drawing functions that need to know about the finer grid.
// No game rules change here. Rooms are painted straight into pixel buffers, one at a time, the first time they are needed.
const u32 = c => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const hash = (x, y, n = 0) => { let h = (x * 374761393 + y * 668265263 + n * 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const MOSS = ['#e0f2b4', '#c6eab4', '#a8deb8', '#8accbc', '#74b8c0'].map(u32);
const CLOUD = [[0, 2, 1.5, '#7a6cc4'], [0, 1, 0, '#b8a0e8'], [0, -2, -2, '#ecc8e6'], [-1, -5, -5, '#ffece4'], [-3, -8, -10, '#fffcf2']], CLOUD_BACK = [[0, 2, 1.5, '#6c66be'], [0, 1, 0, '#968ce0'], [-1, -2, -2, '#b8a4ea'], [-3, -6, -8, '#d8b8ee']];
const HEDGE = [[0, 1, 1, '#23606a'], [0, 0, -1, '#2e7c84'], [-1, -3, -3, '#42a07c'], [-2, -6, -6, '#84c86c'], [-4, -8, -8.9, '#b4dc70']];

class Buf { // a picture in art pixels with hard edges only
  constructor(w, h) { this.w = w; this.h = h; this.c = newCanvas(w, h); this.x = this.c.getContext('2d'); this.im = this.x.createImageData(w, h); this.d = new Uint32Array(this.im.data.buffer); }
  ell(cx, cy, rx, ry, c, wrap) { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const r = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)); for (let x = Math.round(cx - r); x < Math.round(cx + r); x++) this.put(x, y, c, wrap); } }
  put(x, y, c, wrap) { if (wrap) { x = (x % this.w + this.w) % this.w; y = (y % this.h + this.h) % this.h; } if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, c); }
  stamp(q, x, y) { x = Math.round(x); y = Math.round(y); q.u = q.u || q.d.map(c => c ? u32(c) : 0); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = q.u[j * q.w + i]; if (c) this.put(x + i, y + j, c); } }
  done() { this.x.putImageData(this.im, 0, 0); this.c.art = true; return this.c; }
}
const puffs = (b, list, tones, wrap) => tones.forEach(([dx, dy, g, c]) => { const k = u32(c); for (const [x, y, r] of list) if (r + g > 1 && (g > -9 || r > 19)) b.ell(x + dx, y + dy, r + g, (r + g) * 0.84, k, wrap); });

let DECOR = null, SKY = null;
function buildDecor() {
  const st = r => prop5(r * 2 + 4, r + 6, g => { g.ell(r + 3, r * 0.5 + 4, r, r * 0.44, '#6cacb4'); form(g, R5(r + 2, r * 0.5 + 2, r, r * 0.46, 2.2), ['#fffaf0', '#f6ead8', '#dcc4e0'], '#a290bc', { cuts: [-0.2, 0.45], seed: r }); });
  const tuft = prop5(9, 7, g => g.rect(2, 3, 1, 3, '#3f9c7c').rect(4, 1, 1, 5, '#5cb474').rect(6, 3, 1, 3, '#3f9c7c').set(1, 2, '#3f9c7c').set(7, 2, '#3f9c7c')), fl = c => prop5(5, 5, g => g.rect(1, 2, 3, 1, c).rect(2, 1, 1, 3, c).set(2, 2, '#ffb83c'));
  const hill = prop5(74, 60, g => {
    form(g, C5([[2, 52], [4, 30], [18, 13], [37, 8], [56, 13], [70, 30], [72, 52], [37, 55]]), ['#dcee80', '#98d070', '#54ac7c', '#38848c'], '#23606a', { cuts: [-0.62, 0, 0.56], seed: 2 });
    form(g, C5([[20, 54], [20, 35], [27, 24], [37, 21], [47, 24], [54, 35], [54, 54], [37, 55]]), ['#ffe890', '#ffc458', '#ee8c4c'], '#8e4638', { cuts: [-0.3, 0.5] }); form(g, C5([[24, 54], [24, 36], [30, 28], [37, 26], [44, 28], [50, 36], [50, 54], [37, 55]]), ['#f0a070', '#d06c58', '#a04864'], '#70304c', { cuts: [-0.4, 0.35] });
    g.rect(32, 29, 1, 25, '#8e3f58').rect(42, 29, 1, 25, '#8e3f58').ell(37.5, 36.5, 5, 5, '#8e4638').ell(37.5, 36.5, 4, 4, '#fff0a8').rect(37, 32, 1, 9, '#8e4638').rect(33, 36, 9, 1, '#8e4638').rect(45, 44, 2, 2, '#ffd257');
    bloom5(g, 12, 36, '#fff2e4', '#f0a8b8'); bloom5(g, 61, 28, '#ffa8bc', '#e0608c'); leaf5(g, [[37, 11], [42, 4], [49, 4], [46, 11]]); leaf5(g, [[37, 11], [32, 4], [25, 5], [29, 11]]);
  });
  DECOR = { stones: [10, 11, 12].map(st), tuft, flowers: [fl('#ffffff'), fl('#ffc4d4')], toad: toad5(['#ffd0b4', '#f894a4', '#d46098', '#9c50a4']), toad2: toad5(['#d0e0ff', '#a0a8f4', '#7c74d8', '#6450b0']), bush: bush5(44), hill, gate: prop5(26, 28, g => { form(g, m => { m.ell(8, 18, 8, 9, 1); m.ell(18, 18, 8, 9, 1); m.ell(13, 12, 9, 9, 1); }, ['#ffd0dc', '#ff9cb8', '#e8689c', '#a84894'], '#70245c', { cuts: [-0.4, 0.15, 0.65] }); bloom5(g, 13, 12, '#fff2e4', '#f0a8b8'); }) };
  DECOR.gateC = DECOR.gate.canvas(); DECOR.gateC.art = true;
  const b = new Buf(560, 420), list = []; b.d.fill(u32('#858adc')); // soft sky full of far-off clouds; wraps around
  for (let i = 0; i < 26; i++) { const x = hash(i, 1) * 560, y = hash(i, 2) * 420, r = 16 + hash(i, 3) * 16; for (let j = -2; j < 3; j++) list.push([x + j * r * 0.85, y - (2 - Math.abs(j)) * r * 0.3, r * (1 - Math.abs(j) * 0.22)]); }
  puffs(b, list, [[0, 2, 1, '#7a80d4'], [0, 0, 0, '#9696e4'], [-1, -3, -3, '#a8a2ea'], [-2, -7, -9, '#bcb0f0']], true);
  for (let i = 0; i < 40; i++) { const x = Math.floor(hash(i, 5) * 560), y = Math.floor(hash(i, 6) * 420), c = u32('#fff0b8'); b.put(x, y, c); if (i % 4 === 0) { b.put(x + 1, y, c, 1); b.put(x - 1, y, c, 1); b.put(x, y + 1, c, 1); b.put(x, y - 1, c, 1); } }
  SKY = b.done();
}

// paint one room or hallway, plus the clouds around it
function paintPlace(L, o, isRoom) {
  const D = 1 / artK(), P = 3, x0 = o.x - P, y0 = o.y - P - 1, b = new Buf(Math.ceil((o.w + P * 2) * TS * D), Math.ceil((o.h + P * 2 + 1) * TS * D));
  const px = wx => (wx - x0 * TS) * D, py = wy => (wy - y0 * TS) * D, m = (x, y) => L.map[y * L.W + x], own = (x, y) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h;
  for (let j = 0; j < b.h; j++) {
    const wy = y0 * TS + (j + 0.5) / D, ty = Math.floor(wy / TS); if (ty < o.y || ty >= o.y + o.h) continue;
    const row = Math.floor(wy * D / 3), jit = (hash(row, 7) - 0.5) * 24;
    for (let i = 0; i < b.w; i++) {
      const wx = x0 * TS + (i + 0.5) / D, tx = Math.floor(wx / TS); if (tx < o.x || tx >= o.x + o.w) continue;
      const u = wx + jit, v = row * 3 / D, d = isRoom ? Math.min(u / TS - o.x, o.x + o.w - u / TS, (v / TS - o.y) * 1.15, (o.y + o.h - v / TS) * 1.15) : 0.8;
      const s = 1.2 - d * 0.19 + Math.sin(u * 0.045 + v * 0.05) * 0.12 + Math.sin(u * 0.021 - v * 0.08 + 2) * 0.13; b.d[j * b.w + i] = MOSS[s < 0.12 ? 0 : s < 0.48 ? 1 : s < 0.82 ? 2 : s < 1.16 ? 3 : 4];
    }
  }
  // loose brush strokes, grass and tiny flowers
  for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) {
    const h = hash(x, y, 3), X = Math.round(px((x + hash(x, y, 4) * 0.6) * TS)), Y = Math.round(py((y + 0.2 + hash(x, y, 5) * 0.5) * TS)); if (m(x, y) !== 1) continue;
    if (h < 0.16) { const k = MOSS.indexOf(b.d[Y * b.w + X]), n = MOSS[k > 0 && h < 0.08 ? k - 1 : Math.min(4, k + 1)], l = 6 + Math.floor(h * 60); b.rect(X, Y, l, 1, n); b.rect(X + 2, Y + 1, l - 1, 1, n); }
    else if (h > 0.955) b.stamp(DECOR.tuft, X, Y); else if (h > 0.93) b.stamp(DECOR.flowers[h > 0.942 ? 1 : 0], X, Y);
  }
  // stepping stones from the middle of a room to each way out, and along hallways
  const lane = (ax, ay, bx, by) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 25)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, w = (i % 2 ? 1 : -1) * 4, v = Math.abs(bx - ax) > Math.abs(by - ay), x = ax + (bx - ax) * t + (v ? 0 : w), y = ay + (by - ay) * t + (v ? w : 0); if (m(Math.floor(x / TS), Math.floor(y / TS)) !== 1) continue; const q = DECOR.stones[i % 3]; b.stamp(q, px(x) - q.w / 2, py(y) - q.h / 2); } };
  if (isRoom) { const cx = (o.mx + 0.5) * TS, cy = (o.my + 0.5) * TS; for (let i = 1; i < o.doors.length; i += 3) { const [dx, dy, v] = o.doors[i]; v ? lane(cx, cy, cx, (dy + 0.5) * TS) : lane(cx, cy, (dx + 0.5) * TS, cy); } }
  else if (o.w > o.h) lane(o.x * TS, (o.y + 1.5) * TS, (o.x + o.w) * TS, (o.y + 1.5) * TS); else lane((o.x + 1.5) * TS, o.y * TS, (o.x + 1.5) * TS, (o.y + o.h) * TS);
  // walls: clouds round the edge, hedges in the middle
  const back = [], front = [], hedge = [], shade = [], f = (x, y) => m(x, y) === 1;
  for (let y = o.y - 1; y <= o.y + o.h; y++) for (let x = o.x - 1; x <= o.x + o.w; x++) {
    if (m(x, y) !== 2) continue; const r = (10 + hash(x, y, 8) * 6.5) * D, ox = (hash(x, y, 9) - 0.5) * 7, oy = (hash(x, y, 10) - 0.5) * 7, X = px((x + 0.5) * TS + ox), Y = py((y + 0.5) * TS + oy);
    if (isRoom && own(x, y)) { hedge.push([X, Y - 1, r * 0.9]); if (f(x, y + 1)) shade.push([X, Y + 8, r * 0.9]); continue; }
    const top = y < o.y, bot = y >= o.y + o.h, sx = x < o.x ? -1 : x >= o.x + o.w ? 1 : 0, sy = top ? -1 : bot ? 1 : 0; front.push([X + sx * 1.5 * D, Y + (top ? -3 : bot ? -2.5 : 0) * D, Math.max(r, 12.5 * D)]); if (top) shade.push([X, Y + 7 * D, r]);
    back.push([X + sx * 15 * D, Y + sy * 15 * D, r * (1 + hash(x, y, 11) * 0.3)]);
  }
  puffs(b, back, CLOUD_BACK); for (const [x, y, r] of shade) for (let k = 0; k < 1; k++) b.ell(x, y, r, r * 0.8, MOSS[4]); puffs(b, front, CLOUD); hedge.sort((p, q) => p[1] - q[1]); puffs(b, hedge, HEDGE);
  for (const [x, y, r] of hedge) for (let i = 0; i < 5; i++) { const a = hash(Math.round(x), Math.round(y), i) * TAU, X = Math.round(x + Math.cos(a) * r * 0.55), Y = Math.round(y - 3 + Math.sin(a) * r * 0.45), c = u32(i % 2 ? '#d4ec7c' : '#36947c'); b.rect(X, Y, 3, 1, c); b.put(X - 1, Y + 1, c); b.put(X + 3, Y + 1, c); if (i === 4 && hash(Math.round(x), 4, 4) < 0.3) b.stamp(DECOR.flowers[1], X, Y); } // leaves
  // things growing along the back wall
  if (isRoom) {
    const set = (q, tx, up = 0) => { let h = q.h; while (h && !q.d.slice((h - 1) * q.w, h * q.w).some(Boolean)) h--; b.stamp(q, px(tx * TS) - q.w / 2, py(o.y * TS) - h + 3 - up); }, open = new Set(o.doors.filter(d => d[2] && d[1] < o.y).map(d => d[0]));
    if (o.type === 'start' && !open.size) set(DECOR.hill, o.mx + 0.5);
    for (let x = o.x + 2; x < o.x + o.w - 2; x += 5) { const h = hash(x, o.y, 12); if (Math.abs(x - o.mx) < 5 && (open.size || o.type === 'start')) continue; if (h < 0.28) set(DECOR.toad, x); else if (h < 0.5) set(DECOR.toad2, x); else if (h < 0.75) set(DECOR.bush, x); }
  }
  return { c: b.done(), x: x0 * TS, y: y0 * TS, a: artA() };
}
function placeFor(L, o, isRoom) { if (!o.pic || o.pic.a !== artA()) o.pic = paintPlace(L, o, isRoom); return o.pic; }
const _paintFloor = paintFloor;
paintFloor = function (map, W, H, floor) { if (floor) return _paintFloor(map, W, H, floor); if (!DECOR) buildDecor(); const c = newCanvas(1, 1); return { img: c, sky: c, cellar: true }; };
function drawCellar(L, vx, vy) {
  const k = artK(), w = SKY.width * k, h = SKY.height * k, ox = snap(vx * 0.6), oy = snap(vy * 0.6);
  for (let y = oy + Math.floor((vy - oy) / h) * h; y < vy + VH; y += h) for (let x = ox + Math.floor((vx - ox) / w) * w; x < vx + VW; x += w) cx.drawImage(SKY, x, y, w, h);
  const put = (o, isRoom, a) => { if (a <= 0) return; const p = placeFor(L, o, isRoom), pw = p.c.width * k, ph = p.c.height * k; if (p.x > vx + VW || p.x + pw < vx || p.y > vy + VH || p.y + ph < vy) return; cx.globalAlpha = a; cx.drawImage(p.c, p.x, p.y, pw, ph); cx.globalAlpha = 1; };
  for (const q of L.halls) put(q, false, 1 - Math.min(q.a.fade, q.b.fade)); for (const r of L.rooms) put(r, true, 1 - r.fade);
  const next = L.rooms.find(r => !r.pic); if (next && Math.floor(G.t * 8) !== L.painted) { L.painted = Math.floor(G.t * 8); placeFor(L, next, true); } // paint rooms ahead of time, a few per second
}

// --- drawing functions that must scale the new art --------------------------------------------------------
const cardK = img => Math.max(1, Math.floor(43 * S / img.tall)) / S; // hero cards on the title screen: whole pixels, and always inside the box
const kOf = img => !img.art ? 1 : G.state === 'title' && img.tall ? cardK(img) : artK();
spr = function (img, x, y, sx = 1, sy = 1, rot = 0) { const k = kOf(img); if (img.tall && G.state === 'title') { sx /= sy > 1 ? sy : 1; sy = Math.min(sy, 1); } cx.save(); cx.translate(snap(x), snap(y)); if (rot) cx.rotate(rot); cx.scale(sx * k, sy * k); cx.drawImage(img, -img.width / 2, -img.height); cx.restore(); };
const _whiteOf = whiteOf; whiteOf = c => { const w = _whiteOf(c); w.art = c.art; w.tall = c.tall; return w; };

drawBroomRider = function (hero, x, y, f, tilt, k = 1) {
  const s = SPR.hero[hero], q = k === 1 ? artK() : Math.max(1, Math.floor(40 * k * S / 60)) / S; // the big one floats between title and cards, so it must not outgrow its space
  cx.save(); cx.translate(snap(x), snap(y)); cx.scale(f * q, q); cx.rotate(tilt);
  if (hero === 'witch') cx.drawImage(SPR.ride, -42, -58);
  else { cx.drawImage(SPR.broom, -40, -10); cx.drawImage(s.happy, -s.happy.width / 2, 6 - s.happy.height); cx.drawImage(SPR.broom, 30, 0, 48, 20, -10, -10, 48, 20); }
  cx.restore();
};
drawPlayer = function () {
  const p = G.p, s = SPR.hero[p.hero.id], flip = Math.cos(p.aim) < 0 ? -1 : 1, rolling = p.roll > 0, K = artK();
  const t = rolling ? clamp(1 - p.roll / HOP, 0, 1) : 0, z = 60 * t * (1 - t);
  shadow(p.x, p.y + 4, 9 - z * 0.2);
  if (G.state === 'dying' || G.state === 'dead') { const q = G.state === 'dead' ? 1.6 : 1.6 - G.dieT; spr(s.hurt, p.x, p.y + 6, 1 + q * 0.1, 1 - Math.min(0.35, q * 0.4)); return; }
  if (rolling) {
    const f = Math.abs(p.rx) < 0.01 ? flip : Math.sign(p.rx), pull = 0.14 * Math.cos(t * TAU);
    if (p.hero.id !== 'witch') {
      cx.save(); cx.translate(snap(p.x), snap(p.y + 6 - s.happy.height * K / 2 - z)); cx.scale((1 - pull * 0.7) * K, (1 + pull) * K); cx.rotate(f * t * t * (3 - 2 * t) * TAU);
      cx.drawImage(s.happy, -s.happy.width / 2, -s.happy.height / 2); cx.restore();
    } else if (t < 0.13 || t > 0.87) jelly(s.happy, p.x, p.y + 6 - z, pull, f);
    else drawBroomRider('witch', p.x, p.y - z, f, p.ry * 0.4 - 0.3 + t * 0.45);
    return;
  }
  if (p.blink && p.inv > 0 && G.hurtT <= 0 && Math.floor(G.t * 18) % 2) return;
  const beat = p.moving ? -Math.sin(p.walk * Math.PI) : jig(G.t * 5.6), sq = beat * (p.moving ? 0.045 : 0.05) + wobble(p.landT, 0.13), up = Math.max(0, beat) * 1.4;
  const behind = Math.sin(p.aim) < -0.5, w = p.guns[p.gi], [hx, hy] = RIG[s.key].hand;
  const gun = () => {
    const img = SPR.gun[w.id], k = img.art ? K : 1;
    cx.save(); cx.translate(snap(p.x + flip * (hx - s.w / 2) * K), snap(p.y + 6 - (s.h - hy) * K * (1 + sq) - up)); cx.rotate(p.aim); cx.scale(k, flip * k);
    if (p.rel > 0) cx.rotate(Math.sin(p.rel * 14) * 0.35 + 0.4);
    if (img.art) cx.drawImage(img, -9 - p.kick / k, -15); else cx.drawImage(img, -6 - p.kick, -10); cx.restore();
  };
  if (behind) gun();
  const img = G.hurtT > 0 ? s.hurt : G.state === 'winning' ? s.happy : p.moving ? s.f[Math.floor(p.walk) % 4] : G.t % 3 < 0.14 ? s.blink : s.f[0];
  jelly(img, p.x, p.y + 6 - up, sq, flip);
  if (!behind) gun();
  if (p.rel > 0) { const q = 1 - p.rel / p.relMax; cx.fillStyle = INK; cx.fillRect(snap(p.x - 12), snap(p.y - 44), 24, 4); cx.fillStyle = '#ffffff'; cx.fillRect(snap(p.x - 11), snap(p.y - 43), 22 * q, 2); }
};

// copies of the game's own drawWorld and drawEnd, with the new rooms and sizes plugged in
drawWorld = function () {
  const L = G.L, sh = G.state === 'pause' ? 0 : G.shake * 0.45, vx = G.vx = snap(G.cam.x - VW / 2 + rnd(-sh, sh)), vy = G.vy = snap(G.cam.y - VH / 2 + rnd(-sh, sh));
  cx.fillStyle = THEMES[G.floor].bg; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(-vx, -vy);
  const ax = Math.max(0, Math.floor(vx)), ay = Math.max(0, Math.floor(vy)), aw = Math.min(L.img.width - ax, Math.ceil(VW) + 2), ah = Math.min(L.img.height - ay, Math.ceil(VH) + 2);
  if (L.cellar) drawCellar(L, vx, vy);
  else if (aw > 0 && ah > 0) cx.drawImage(L.img, ax, ay, aw, ah, ax, ay, aw, ah);
  const on = (x, y, m = 40) => x > vx - m && x < vx + VW + m && y > vy - m && y < vy + VH + m;
  if (L.lock) for (const [x, y] of L.lock.doors) L.cellar ? spr(DECOR.gateC, (x + 0.5) * TS, (y + 1) * TS + 2) : cx.drawImage(SPR.prop.gateH, x * TS, y * TS);
  if (G.portal) center(SPR.prop.portal[Math.floor(G.t * 6) % 4], G.portal.x, G.portal.y);
  for (const z of G.zones) {
    const q = 1 - z.t / z.T; cx.fillStyle = 'rgba(255,47,109,.2)'; cx.beginPath(); cx.arc(z.x, z.y, z.r, 0, TAU); cx.fill();
    cx.fillStyle = 'rgba(255,47,109,.38)'; cx.beginPath(); cx.arc(z.x, z.y, z.r * q, 0, TAU); cx.fill();
    cx.strokeStyle = q > 0.7 && G.t * 24 % 2 < 1 ? '#ffffff' : '#ff2f6d'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(z.x, z.y, z.r, 0, TAU); cx.stroke();
  }
  for (const s of G.spawns) { const k = Math.min(1, (0.8 - s.t) * 3); center(SPR.prop.spawn, s.x, s.y + 2, 0, k * (1 + Math.sin(G.t * 20) * 0.06)); }
  for (const e of G.foes) if (e.laser != null) { cx.strokeStyle = G.t * 20 % 2 < 1 ? 'rgba(255,47,109,.75)' : 'rgba(255,255,255,.8)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(e.x, e.y - 5); cx.lineTo(e.x + Math.cos(e.laser) * 400, e.y - 5 + Math.sin(e.laser) * 400); cx.stroke(); }

  const list = [];
  for (const r of L.rooms) if (r.seen) for (const q of r.props) if (on(q.x, q.y)) list.push([q.y, drawProp, q]);
  for (const it of G.items) if (on(it.x, it.y) && (!it.room || it.room.seen)) list.push([it.y, drawItem, it]);
  for (const e of G.foes) list.push([e.y, drawFoe, e]);
  list.push([G.p.y, drawPlayer]);
  list.sort((a, b) => a[0] - b[0]).forEach(([, f, o]) => f(o));

  // sky covers everything not discovered yet
  const cover = (x, y, w, h, a) => {
    const X = x * TS, Y = y * TS;
    if (a <= 0 || X > vx + VW || X + w * TS < vx || Y > vy + VH || Y + h * TS < vy) return;
    cx.globalAlpha = a; cx.drawImage(L.sky, X, Y, w * TS, h * TS, X, Y, w * TS, h * TS); cx.globalAlpha = 1;
  };
  if (!L.cellar) for (const h of L.halls) { const a = Math.min(h.a.fade, h.b.fade); if (h.a.cy === h.b.cy) cover(h.x, h.y - 1, h.w, h.h + 2, a); else cover(h.x - 1, h.y, h.w + 2, h.h, a); }
  if (!L.cellar) for (const r of L.rooms) cover(r.x - 1, r.y - 1, r.w + 2, r.h + 2, r.fade);

  for (const b of G.pb) if (on(b.x, b.y, 12)) center(b.img, b.x, b.y, b.rot);
  for (const b of G.eb) if (on(b.x, b.y, 14)) center(b.img, b.x, b.y);
  for (const f of G.fx) drawFx(f);
  if (G.state === 'play' && G.near) drawPrompt(G.near);
  cx.restore();
};
const newDrawEnd = function (won) {
  veil(won ? 'rgba(60,70,150,.55)' : 'rgba(44,42,90,.7)');
  const y = VH / 2 - 92, s = SPR.hero[G.p.hero.id], r = G.run;
  text(won ? 'You did it!' : 'Nap time...', VW / 2, y, { a: 1, k: 3, c2: won ? '#ffe27a' : '#c9c8f2' });
  text(won ? 'Algo finally got his nap. Shh, tiptoe out.' : 'The clouds caught you. Try again after a snack.', VW / 2, y + 36, { a: 1 });
  cx.save(); cx.translate(snap(VW / 2), y + 116); { const q = jig(G.t * (won ? 8 : 3)) * (won ? 0.1 : 0.05); const k = Math.floor(84 * S / s.h) / S; cx.scale(k * (1 - q), k * (1 + q)); } const im = won ? s.happy : s.blink; cx.drawImage(im, -im.width / 2, -im.height); cx.restore();
  text(mode().name + '   Floor ' + (G.floor + 1) + '   ' + r.kills + ' foes popped   ' + r.candy + ' candies   ' + clock(r.t), VW / 2, y + 124, { a: 1, c: '#8fe6ff' });
  if (G.isBest) text('New best run!', VW / 2, y + 138, { a: 1, c: '#ffe27a' });
  button('Again', VW / 2 - 88, y + 154, 84, startRun); button('Title', VW / 2 + 4, y + 154, 84, () => { G.state = 'title'; }, { fill: '#5a64a8' });
};

// --- start-up ----------------------------------------------------------------------------------------------
const _buildUpper = buildUpper;
buildUpper = function () {
  buildNewCast(); _buildUpper(); drawEnd = newDrawEnd; // ui.js has loaded by now
  for (const id of ['gummy', 'onigiri', 'shroom', 'batty', 'chick']) { const [a, b] = SPR.foe[id].top; SPR.foe[id].top = { get 0() { return a * artK(); }, get 1() { return b * artK(); } }; }
};
saveBest = () => {}; // the test copy never touches the real game's best run
