'use strict';
// Atmosphere for the new look: a deep sky under every floor, one sun or moon per floor with shadows that all fall the same
// way, lamps and shots that glow, and dust that stirs and catches the light. Looks only, no game rules.
// All of it stays on a chunky pixel grid: light falls in stepped rings with a checkered edge, never a smooth blur.

// All the art is shaded as if lit from the upper left, so that is where the sun and moon stand and shadows fall to the right.
// amb: the light everywhere, before sun patches and lamps. sun: how far a shadow reaches sideways and down for each step of height, and how dark it is. sky: top to bottom. air: what floats about, as [colour, drift x, drift y, shape]
const MOODS = [
  { amb: '#d8d8f4', sun: [0.58, 0.34, 0.32], lamp: '#ffeec4', sky: ['#6672d8', '#868cec', '#b4a8f6', '#efc8ee'], air: ['#fffbd4', 5, -4, 'dot'], clouds: 0.1 },
  { amb: '#e4dce8', sun: [0.5, 0.32, 0.3], lamp: '#fff0cc', sky: ['#2890c8', '#38a8d8', '#50bce0', '#84d8e8'], air: ['#ffffff', 14, -3, 'dot'], clouds: 0.16 },
  { amb: '#8c8ad0', night: 1, sun: [0.64, 0.36, 0.42], lamp: '#ffe0a4', sky: ['#1c2054', '#2c3078', '#484c9c', '#7c68b8'], air: ['#fff0a8', 2, -6, 'star'], clouds: 0 },
  { amb: '#dadcf4', sun: [0.6, 0.34, 0.28], lamp: '#fff2dc', sky: ['#64aeec', '#90ccf8', '#bce4fc', '#fce4f2'], air: ['#ffffff', -10, 22, 'flake'], clouds: 0.1 },
  { amb: '#e4c8cc', sun: [0.95, 0.36, 0.32], lamp: '#ffe6b0', sky: ['#d07090', '#f09888', '#ffbc90', '#ffe0ac'], air: ['#ffb060', -16, 14, 'leaf'], clouds: 0.1 },
  { amb: '#989cd4', night: 1, sun: [0.42, 0.3, 0.34], lamp: '#f4ecd8', sky: ['#201e50', '#34326c', '#50488c', '#7c68ac'], air: ['#b8d4ff', -70, 300, 'rain'], clouds: 0.1, storm: 1 },
];
// colour and reach of things that give off light
const SHOT_REACH = { bolt: 34, star: 30, heart: 30 }, FOE_GLOW = { marsh: ['#ffcc80', 46, -26], comet: ['#a8e4ff', 40, -10], boo: ['#e0d0ff', 30, -12], wizpuff: ['#ffe89c', 28, -16] };
const MOTE_GLOW = { spark: '#ffb84a', ember: '#ff9a4a', volt: '#8ce8ff', twinkle: '#ffe27a', star: '#ffe27a' };
const LIT = { on: false, list: [], t: 0, dust: [], made: {} };

// one light, as stepped rings in its own colour; cells are two art pixels wide
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function glowSprite(color, r) {
  r = Math.max(2, Math.round(r)); const key = color + r; if (LIT.made[key]) return LIT.made[key];
  const n = r * 2, c = newCanvas(n, n), g = c.getContext('2d'), im = g.createImageData(n, n), v = parseInt(color.slice(1), 16), steps = r > 40 ? 12 : r > 12 ? 7 : 4;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r; if (d >= 1) continue;
    const a = Math.pow(1 - d, 1.15) * steps + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.7, q = Math.max(0, Math.min(1, Math.round(a) / steps)), i = (y * n + x) * 4;
    im.data[i] = v >> 16; im.data[i + 1] = v >> 8 & 255; im.data[i + 2] = v & 255; im.data[i + 3] = q * 255;
  }
  g.putImageData(im, 0, 0); return LIT.made[key] = c;
}
const cell = () => 2 * artK();
const addLight = (x, y, r, color, power = 1, glow = 0.16) => { if (power > 0.02 && x + r > G.vx && x - r < G.vx + VW && y + r > G.vy && y - r < G.vy + VH) LIT.list.push({ x, y, r, color, power, glow }); };
const brightAt = (x, y) => { let b = 0; for (const l of LIT.list) { const d = Math.hypot(x - l.x, (y - l.y) * 1.15) / l.r; if (d < 1) b += (1 - d) * l.power; } return Math.min(1, b + (MOODS[G.L.look].night ? 0 : 0.2)); };

// --- gather every light in view ---------------------------------------------------------------------------------
// The main light is the sun or moon of the floor: it never moves, so neither do the shadows. Lamps, shots and glowing things add to it.
function beginLight(L) {
  const p = G.p, dt = clamp(G.t - LIT.t, 0, 0.05), M = MOODS[L.look], N = M.night, list = LIT.list = []; LIT.t = G.t; LIT.dt = dt; LIT.on = true; LIT.sun = M.sun; LIT.cast = null;
  // dapples: broad patches of sun or moonlight that stay where they are on the ground, so everyone walks in and out of them
  const g = 170; for (let y = Math.floor(G.vy / g) - 1; y <= (G.vy + VH) / g + 1; y++) for (let x = Math.floor(G.vx / g) - 1; x <= (G.vx + VW) / g + 1; x++) addLight((x + hash(x, y, 31)) * g, (y + hash(x, y, 32)) * g, 80 + hash(x, y, 33) * 50, M.lamp, N ? 0.2 : 0.26, 0);
  if (N) addLight(p.x, p.y - 8, 120, M.lamp, 0.34 * (G.state === 'dying' || G.state === 'dead' ? 0.5 : 1), 0); // a faint glow to see by after dark
  const d = N ? 1 : 0.5; // by day, small lights barely show
  if (p.kick > 0.4) { const c = hueOf(SPR.bullet[p.guns[p.gi].g.b]); addLight(p.x + Math.cos(p.aim) * 20, p.y - 10 + Math.sin(p.aim) * 20, 40, c, Math.min(1, p.kick / 3) * d, 0.16); } // each shot flashes
  let n = 0; for (const b of G.pb) { if (n++ > 22) break; const pop = Math.exp(-b.t * 8); addLight(b.x, b.y, SHOT_REACH[b.g.b] || 18, hueOf(b.img), (0.3 + 0.4 * pop) * d, 0.12 + 0.12 * pop); }
  for (const e of G.foes) { const f = FOE_GLOW[e.id]; if (f) addLight(e.x, e.y + f[2], f[1], f[0], (0.5 + 0.08 * Math.sin(e.t * 7 + e.wa)) * d, 0.1); else if (e.boss && N) addLight(e.x, e.y - 24, 90, M.lamp, 0.25, 0); }
  for (const s of G.spawns) addLight(s.x, s.y, 34, '#ffd0f0', 0.6 * d, 0.16);
  if (G.portal) addLight(G.portal.x, G.portal.y, 78, ['#ffd0e8', '#ffecb0', '#c8f4d8', '#c4dcff'][Math.floor(G.t * 2) % 4], 0.7, 0.2);
  for (const it of G.items) if (it.ped && (!it.room || it.room.seen)) addLight(it.x, it.y - 6, 30, '#fff0b8', 0.4 * d, 0.08);
  for (const r of L.rooms) if (r.seen) { const a = (1 - r.fade) * (N ? 1 : 0.6); for (const q of r.props) if (q.kind === 'keeper') addLight(q.x, q.y - 14, 92, '#ffdca0', 0.6 * a, 0.08); else if (q.kind === 'chest' && !q.open) addLight(q.x, q.y - 4, 32, '#fff0b0', 0.4 * a, 0.08); if (r.glows) for (const [x, y, rad, c, i] of r.glows) addLight(x, y, rad, c, (0.82 + 0.06 * Math.sin(G.t * 7 + i * 2) + 0.04 * Math.sin(G.t * 17 + i)) * a, 0.2); }
  for (const f of G.fx) { const q = 1 - f.t / f.life; if (f.kind === 'ring') addLight(f.x, f.y, Math.max(30, f.R * 1.2), f.color && f.color[0] === '#' && f.color.length === 7 ? f.color : '#ffe8b0', q * 0.6 * d, 0.1); else if (f.kind === 'arc') addLight((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, 60, '#a8ecff', q * d, 0.2); else if (f.kind === 'flash') addLight(f.x, f.y, 26, '#fff0b0', q * d, 0.14); }
  // far-off lightning over the Keep: one slow swell now and then, not a strobe
  LIT.storm = 0; if (M.storm) { const c = G.t % 11; LIT.storm = (c < 0.5 ? c * 2 : c < 2 ? 1 - (c - 0.5) / 1.5 : 0) * 0.45 * SKY.calm; }
}

// --- shadows on the ground: the outline of whoever stands there, laid down on the side away from the sun ---------------
const _shadow = shadow, SHADE = 'rgb(48,36,104)', _laid = new WeakMap();
shadow = function (x, y, r) {
  if (!LIT.on) return _shadow(x, y, r);
  cx.globalAlpha = LIT.sun[2] * 0.8; cx.fillStyle = SHADE; cx.beginPath(); cx.ellipse(snap(x), snap(y), r * 0.9, r * 0.34, 0, 0, TAU); cx.fill(); cx.globalAlpha = 1; LIT.cast = [x, y + 1]; // the darker spot right under the feet
};
function laidDown(img, flip) { // the picture flattened along the ground, row by row, so it stays on the pixel grid
  const [sx, sy] = LIT.sun; let m = _laid.get(img); if (!m) _laid.set(img, m = {}); const key = [flip, sx, sy].join(); if (m[key]) return m[key];
  const w = img.width, h = img.height, rows = Math.max(1, Math.round(h * sy)), reach = Math.ceil(h * Math.abs(sx)), c = newCanvas(w + reach * 2, rows), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  for (let j = 0; j < rows; j++) { const up = (j + 0.5) / sy, dx = reach + Math.round(up * sx); g.save(); if (flip) { g.translate(dx + w, 0); g.scale(-1, 1); } else g.translate(dx, 0); g.drawImage(img, 0, Math.max(0, Math.min(h - 1, Math.floor(h - up))), w, 1, 0, j, w, 1); g.restore(); }
  g.globalCompositeOperation = 'source-in'; g.fillStyle = SHADE; g.fillRect(0, 0, c.width, rows); g.globalCompositeOperation = 'destination-out'; // thinner towards the head, in three steps
  for (const [t, a] of [[0.35, 0.2], [0.6, 0.25], [0.82, 0.3]]) { g.fillStyle = 'rgba(0,0,0,' + a + ')'; g.fillRect(0, Math.round(rows * t), c.width, rows); }
  return m[key] = { c, x: reach + w / 2 };
}
function castShadow(img, x, y, sx) { // spr() calls this just before it draws anyone
  const gy = LIT.cast[1], s = laidDown(img, sx < 0), k = kOf(img) * Math.abs(sx), z = Math.max(0, gy - y); LIT.cast = null; cx.globalAlpha = LIT.sun[2]; cx.drawImage(s.c, snap(x + z * LIT.sun[0] - s.x * k), snap(gy + z * LIT.sun[1] - 1), s.c.width * k, s.c.height * kOf(img)); cx.globalAlpha = 1;
}
// --- lay the light over the scene -----------------------------------------------------------------------------------
function applyLight(L) {
  const c = cell(), M = MOODS[L.look], w = Math.ceil(VW / c) + 2, h = Math.ceil(VH / c) + 2, ox = Math.floor(G.vx / c), oy = Math.floor(G.vy / c);
  if (!LIT.map || LIT.map.width !== w || LIT.map.height !== h) { LIT.map = newCanvas(w, h); }
  const g = LIT.map.getContext('2d'); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = LIT.storm ? mix(M.amb, '#dce4ff', LIT.storm) : M.amb; g.fillRect(0, 0, w, h);
  if (M.clouds) { g.globalAlpha = M.clouds; for (let i = 0; i < 5; i++) { const q = glowSprite('#3c3484', 44), pw = w + 200, ph = h + 160, X = ((i * 173 + G.t * 7 - ox) % pw + pw) % pw - 100, Y = ((i * 97 + G.t * 2.5 - oy) % ph + ph) % ph - 80; g.drawImage(q, Math.round(X), Math.round(Y - 22), 130, 76); g.drawImage(q, Math.round(X + 40), Math.round(Y - 44), 90, 70); } } // shade of clouds passing overhead
  g.globalCompositeOperation = 'lighter';
  for (const l of LIT.list) {
    const r = Math.round(l.r / c), q = glowSprite(l.color, r), X = Math.round(l.x / c) - ox - r, Y = Math.round(l.y / c) - oy - r; g.globalAlpha = Math.min(1, l.power);
    g.drawImage(q, X, Y);
  }
  g.globalAlpha = 1; cx.globalCompositeOperation = 'multiply'; cx.drawImage(LIT.map, ox * c, oy * c, w * c, h * c); cx.globalCompositeOperation = 'source-over';
}
// the colour an orb or shot really is, read once from its own picture (the more vivid a pixel, the more it counts)
const _hue = new WeakMap();
function hueOf(img) {
  let c = _hue.get(img); if (c) return c; const t = newCanvas(img.width, img.height), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, t.width, t.height).data; let r = 0, v = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { const hi = Math.max(d[i], d[i + 1], d[i + 2]), lo = Math.min(d[i], d[i + 1], d[i + 2]); if (d[i + 3] < 200 || hi < 150) continue; const w = ((hi - lo) / hi) ** 2 + 0.002; r += d[i] * w; v += d[i + 1] * w; b += d[i + 2] * w; n += w; }
  c = n ? '#' + [r, v, b].map(q => Math.round(q / n).toString(16).padStart(2, '0')).join('') : '#ffe8b0'; _hue.set(img, c); return c;
}
// a small aura under each orb in its own colour: it flares as the orb is let go, then settles to a faint, gently breathing rim
function drawAuras() {
  const c = cell(); let n = 0;
  for (const b of G.eb) { if (b.x < G.vx - 20 || b.x > G.vx + VW + 20 || b.y < G.vy - 20 || b.y > G.vy + VH + 20) continue; if (n++ > 120) break; const pop = Math.exp(-b.t * 5), k = Math.max(3, Math.round((b.r + 6 + pop * 8) / c)); cx.globalAlpha = 0.26 + pop * 0.4 + 0.06 * Math.sin(b.t * 6 + b.a * 3); cx.drawImage(glowSprite(hueOf(b.img), k), (Math.round(b.x / c) - k) * c, (Math.round(b.y / c) - k) * c, k * 2 * c, k * 2 * c); }
  cx.globalAlpha = 1;
}
function applyGlow(L) { // what shines also tints the air around it
  const c = cell(); cx.globalCompositeOperation = 'lighter'; const put = (x, y, r, color, a) => { const k = Math.round(r / c), q = glowSprite(color, k); cx.globalAlpha = a; cx.drawImage(q, (Math.round(x / c) - k) * c, (Math.round(y / c) - k) * c, q.width * c, q.height * c); };
  for (const l of LIT.list) if (l.glow) put(l.x, l.y, l.r * 0.62, l.color, l.glow * l.power);
  let n = 0; for (const f of G.fx) if (f.mote && MOTE_GLOW[f.kind] && !f.air) { if (n++ > 30) break; put(f.x, f.y, 10, MOTE_GLOW[f.kind], 0.26 * (1 - f.t / f.life)); }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}

// --- dust, snow, leaves, stardust and drizzle: it drifts with the wind, swirls round whoever runs past, and lights up near a light --------
function drawDust(L) {
  const M = MOODS[L.look], [color, wx, wy, kind] = M.air, dt = LIT.dt, p = G.p, n = kind === 'rain' ? 70 : 64, u = artK(), W = VW + 40, H = VH + 40, D = LIT.dust; if (LIT.kind !== kind) { LIT.kind = kind; D.length = 0; }
  while (D.length < n) D.push({ x: rnd(0, W), y: rnd(0, H), vx: 0, vy: 0, z: rnd(0.6, 1.4), ph: rnd(0, TAU) }); if (D.length > n) D.length = n;
  const mx = dt ? clamp((p.x - (LIT.lx ?? p.x)) / dt, -260, 260) : 0, my = dt ? clamp((p.y - (LIT.ly ?? p.y)) / dt, -260, 260) : 0; LIT.lx = p.x; LIT.ly = p.y; const gust = 1 + 0.6 * Math.sin(G.t * 0.5);
  for (const d of D) {
    d.x += (wx * gust * d.z + d.vx + Math.sin(G.t * 1.3 + d.ph) * 5) * dt; d.y += (wy * d.z + d.vy + Math.cos(G.t * 1.1 + d.ph) * 3) * dt; const f = Math.pow(0.12, dt); d.vx *= f; d.vy *= f;
    const x = G.vx - 20 + ((d.x - G.vx) % W + W) % W, y = G.vy - 20 + ((d.y - G.vy) % H + H) % H, dx = x - p.x, dy = y - p.y + 8, r = Math.hypot(dx, dy) || 1;
    if (kind !== 'rain' && r < 34) { const s = (1 - r / 34) * dt * 9; d.vx += (mx * 0.5 - dy / r * Math.abs(mx) * 0.3) * s; d.vy += (my * 0.5 + dx / r * Math.abs(my) * 0.3 - Math.abs(mx) * 0.15) * s; }
    if (kind !== 'rain') for (let i = 0; i < G.pb.length && i < 14; i++) { const b = G.pb[i]; if (Math.abs(b.x - x) < 12 && Math.abs(b.y - y) < 12) { d.vx += (b.vx || 0) * dt * 1.6; d.vy += (b.vy || 0) * dt * 1.6; } }
    const lit = brightAt(x, y), X = snap(x), Y = snap(y); cx.globalAlpha = Math.min(1, (0.14 + lit * 1.1) * (kind === 'rain' ? 0.5 : 0.65 + 0.35 * Math.sin(G.t * 2.4 + d.ph))); cx.fillStyle = lit > 0.55 && kind !== 'leaf' ? '#ffffff' : color; const s = d.z > 1.1 ? 2 * u : u;
    if (kind === 'rain') { const l = Math.round(5 + d.z * 4); for (let i = 0; i < l; i++) cx.fillRect(X - Math.floor(i / 4) * -u, Y - i * u, u, u); }
    else if (kind === 'leaf') { const a = Math.sin(G.t * 3 + d.ph) > 0; cx.fillStyle = d.ph > 3 ? '#ff8c54' : '#ffc060'; cx.fillRect(X, Y, a ? 3 * u : 2 * u, a ? u : 2 * u); cx.fillRect(X + u, Y - u, u, u); }
    else if (kind === 'star' || (kind === 'flake' && d.z > 1.1)) { cx.fillRect(X - u, Y, 3 * u, u); cx.fillRect(X, Y - u, u, 3 * u); } else cx.fillRect(X, Y, s, s);
  }
  cx.globalAlpha = 1;
}

// --- the sky under the floating rooms ------------------------------------------------------------------------------------
// five depths: a painted backdrop fixed to the view, a moon or sun, far clouds, drifting islands, and near clouds that slide past fastest
function backdrop(n) {
  const k = artK(), w = Math.ceil(VW / k) + 8, h = Math.ceil(VH / k) + 8, key = [n, w, h].join(); if (LIT.backKey === key) return LIT.back; LIT.backKey = key;
  const M = MOODS[n], b = new Buf(w, h), T = []; for (let i = 0; i < 9; i++) { const t = i / 8 * 2.999, j = Math.floor(t); T.push(u32(mix(M.sky[j], M.sky[j + 1], t - j))); }
  for (let y = 0; y < h; y++) { const r = Math.floor(y / 3), j = (hash(r, 7) - 0.5) * 44; for (let x = 0; x < w; x++) { const s = y / h * 8.6 + Math.sin((x + j) * 0.017 + r * 0.08) * 0.5; b.d[y * w + x] = T[Math.max(0, Math.min(8, Math.floor(s)))]; } }
  const orb = (x, y, rings) => rings.forEach(([c, r, dx = 0]) => b.ell(x + dx, y - dx * 0.4, r, r, u32(c))), X = w * 0.24, Y = h * 0.3;
  if (n === 2) { orb(X, Y, [['#343a80', 66], ['#484c98', 50], ['#fff0b8', 34], ['#fffbe0', 28, -3]]); for (const [x, y, r] of [[8, -6, 5], [-10, 9, 6], [12, 12, 3]]) b.ell(X + x, Y + y, r, r, u32('#f0d898')); }
  if (n === 4) orb(X, h * 0.62, [['#f8b090', 76], ['#ffc898', 58], ['#ffe0a8', 42], ['#fff4cc', 32]]); if (n === 0 || n === 3) orb(X, Y, [[mix(M.sky[1], '#ffffff', 0.2), 60], [mix(M.sky[2], '#ffffff', 0.4), 44], ['#fffbe8', 28]]);
  if (n === 5) for (let i = 0; i < 7; i++) { const a = i * 0.9; b.ell(X + Math.cos(a) * i * 9, Y + Math.sin(a) * i * 6, 40 - i * 4, 17 - i * 1.6, u32(i % 2 ? '#48428a' : '#5c549e')); }
  if (n === 2 || n === 5) for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 5) * w), y = Math.floor(hash(i, 6) * h * 0.8), c = u32(i % 3 ? '#b8b4f0' : '#fffbe0'); b.put(x, y, c); if (i % 7 === 0) { b.put(x + 1, y, c); b.put(x - 1, y, c); b.put(x, y + 1, c); b.put(x, y - 1, c); } }
  return LIT.back = b.done();
}
function nearClouds(n) {
  LIT.near = LIT.near || []; if (LIT.near[n]) return LIT.near[n]; const t = LOOKS[n].sky, tones = [mix(t[2], '#ffffff', 0.04), mix(t[3], '#ffffff', 0.1), mix(t[4], '#ffffff', 0.22), mix(t[4], '#ffffff', 0.45)];
  return LIT.near[n] = [0, 1, 2].map(i => { const w = 170 + i * 46, h = 78 + i * 12, b = new Buf(w, h), l = []; for (let j = 0; j < 7 + i; j++) { const q = j / (6 + i); l.push([24 + q * (w - 48), h - 26 - Math.sin(q * Math.PI) * h * 0.3 + (hash(j, i) - 0.5) * 8, 15 + Math.sin(q * Math.PI) * (9 + i * 3)]); } puffs(b, l, PUFF_SKY, tones); return b.done(); });
}
function drawSkybox(L, vx, vy) {
  const k = artK(), n = L.look, sway = (a, b) => Math.sin(G.t * a + b); cx.drawImage(backdrop(n), snap(vx - 3 * k), snap(vy - 3 * k), LIT.back.width * k, LIT.back.height * k);
  const far = decorOf(n).sky, w = far.width * k, h = far.height * k, ox = snap(vx * 0.82 + G.t * 2.5), oy = snap(vy * 0.82); cx.globalAlpha = 1;
  for (let y = oy + Math.floor((vy - oy) / h) * h; y < vy + VH; y += h) for (let x = ox + Math.floor((vx - ox) / w) * w; x < vx + VW; x += w) cx.drawImage(far, x, y, w, h);
  const each = (count, imgs, depth, drift, seed, bob) => { for (let i = 0; i < count; i++) { const img = imgs[i % imgs.length], iw = img.width * k, ih = img.height * k, W = VW * 1.5 + iw, H = VH * 1.5 + ih, X = ((hash(i, seed) * W - vx * depth + G.t * drift) % W + W) % W - iw, Y = ((hash(i, seed + 1) * H - vy * depth) % H + H) % H - ih; if (X < VW && Y < VH) cx.drawImage(img, snap(vx + X), snap(vy + Y + sway(0.8, i * 2) * bob), iw, ih); } };
  if (SKY.isles) each(5, SKY.isles, 0.34, 3, 31, 3); each(6, nearClouds(n), 0.62, 9, 51, 0);
}
