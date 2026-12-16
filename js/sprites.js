'use strict';
// Every sprite in the game is drawn here in code, pixel by pixel. No image files.
const TAU = Math.PI * 2;
const INK = '#2c2a4a';

const _rgb = {};
function rgb(c) {
  return _rgb[c] || (_rgb[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
}
function mix(a, b, t) {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const dark = c => mix(c, '#4a5a9c', 0.2); // shadows lean cool, like clouds under a blue sky
const lite = c => mix(c, '#ffffff', 0.6);

function newCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    return this;
  }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    return this;
  }
  ell(cx, cy, rx, ry, c, maxY = 999) {
    for (let y = Math.floor(cy - ry); y <= Math.min(maxY, cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry;
        if (a * a + b * b <= 1) this.set(x, y, c);
      }
    return this;
  }
  // a shaded, shiny ellipse: the basic kawaii body part
  blob(cx, cy, rx, ry, c, maxY = 999, shine = true) {
    const D = dark(c), L = lite(c), M = mix(c, D, 0.45);
    for (let y = Math.floor(cy - ry); y <= Math.min(maxY, cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry;
        if (a * a + b * b > 1) continue;
        const a2 = (x + 0.5 - cx) / rx, b2 = (y + 0.5 - cy + ry * 0.3) / ry, q = a2 * a2 + b2 * b2;
        this.set(x, y, q > 1.06 ? D : q > 0.84 && rx > 4 ? M : c);
      }
    if (shine && rx > 3) this.ell(cx - rx * 0.46, cy - ry * 0.56, Math.max(1.2, rx * 0.2), Math.max(1, ry * 0.15), L);
    return this;
  }
  poly(p, c) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let inside = false; const X = x + 0.5, Y = y + 0.5;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const [xi, yi] = p[i], [xj, yj] = p[j];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) this.set(x, y, c);
    }
    return this;
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c);
    return this;
  }
  star(cx, cy, r, c, inner = 0.5) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * inner : r;
      p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
    }
    return this.poly(p, c);
  }
  heart(cx, cy, s, c) {
    for (let y = -s * 1.2; y <= s * 1.2; y += 0.5) for (let x = -s * 1.3; x <= s * 1.3; x += 0.5) {
      const X = x / s, Y = -y / s + 0.15, q = X * X + Y * Y - 1;
      if (q * q * q - X * X * Y * Y * Y <= 0) this.set(cx + x, cy + y, c);
    }
    return this;
  }
  // melts shapes together: fills sharp inner notches and shaves square corners, so everything reads plush
  soften() {
    const fill = [], cut = [], on = (x, y) => this.get(x, y) !== null;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!on(x, y)) {
        let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (on(x + i, y + j)) n++;
        if (n >= 5) fill.push([x, y, this.get(x, y + 1) || this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1)]);
        continue;
      }
      for (const sx of [1, -1]) for (const sy of [1, -1]) {
        const run = n => { for (let i = 0; i <= n; i++) if (!on(x + i * sx, y) || on(x + i * sx, y - sy) || !on(x, y + i * sy) || on(x - sx, y + i * sy)) return false; return true; };
        if (run(2)) { cut.push([x, y]); if (run(5)) cut.push([x + sx, y], [x, y + sy]); }
      }
    }
    for (const [x, y, c] of fill) this.set(x, y, c);
    for (const [x, y] of cut) this.set(x, y, null);
    return this;
  }
  // storybook finish: no outline, just light on the upper edge and cool shade on the lower one
  paint() {
    this.soften(); const src = this.d.slice(), at = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h ? src[y * this.w + x] : null;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = at(x, y); if (c) this.set(x, y, !at(x, y + 1) || !at(x + 1, y) ? mix(c, '#4b3a80', 0.36) : !at(x, y + 2) ? mix(c, '#4b3a80', 0.18) : !at(x, y - 1) ? mix(c, '#fff8e6', 0.35) : c); }
    return this;
  }
  // soft outline, kept for tiny things that must read at a glance (icons, shots): each edge pixel is a deeper shade of the colour it borders, never flat black
  outline(c) {
    if (!c) return this.paint();
    if (c === true) c = null;
    this.soften();
    const add = [], lum = q => { const r = rgb(q); return r[0] + r[1] + r[2]; };
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      const n = [this.get(x - 1, y), this.get(x + 1, y), this.get(x, y - 1), this.get(x, y + 1)].filter(Boolean);
      if (n.length) add.push([x, y, c || mix(n.sort((a, b) => lum(a) - lum(b))[0], '#463468', 0.46)]);
    }
    for (const [x, y, k] of add) this.set(x, y, k);
    return this;
  }
  canvas() {
    const cv = newCanvas(this.w, this.h), g = cv.getContext('2d'), im = g.createImageData(this.w, this.h);
    this.d.forEach((c, i) => { if (c) { const q = rgb(c); im.data.set([q[0], q[1], q[2], 255], i * 4); } });
    g.putImageData(im, 0, 0);
    return cv;
  }
}

// --- faces -----------------------------------------------------------------
// (x, y) is the top of the eyes on the centre line; gap = half distance between eyes
function face(g, x, y, o = {}) {
  const { gap = 3, eye = 'big', mouth = 'smile', blush = '#ff9c9c', my = 4, ink = '#33274a' } = o;
  const w = 3;
  const L = x - gap - w, R = x + gap;
  for (const [ex, side] of [[L, 0], [R, 1]]) {
    if (eye === 'big') g.rect(ex, y + 1, 3, 2, ink).set(ex + 1, y, ink).set(ex + 1, y + 3, ink).set(ex, y + 1, '#ffffff');
    else if (eye === 'happy') g.set(ex, y + 2, ink).set(ex + 1, y + 1, ink).set(ex + 2, y + 2, ink);
    else if (eye === 'blink') g.set(ex, y + 2, ink).set(ex + 1, y + 3, ink).set(ex + 2, y + 2, ink);
    else if (eye === 'hurt') {
      const m = side ? 2 : 0, s = side ? -1 : 1;
      g.set(ex + m, y, ink).set(ex + m + s, y + 1, ink).set(ex + m, y + 2, ink).set(ex + m + 2 * s, y + 1, ink);
    }
  }
  if (blush) { g.rect(L - 2, y + 4, 3, 2, blush); g.rect(R + w - 1, y + 4, 3, 2, blush); }
  const m = y + my;
  if (eye === 'hurt' || mouth === 'o') g.rect(x - 1, m, 2, 2, '#c4406a');
  else if (mouth === 'smile') g.set(x - 2, m, ink).set(x - 1, m + 1, ink).set(x, m + 1, ink).set(x + 1, m, ink);
  else if (mouth === 'cat') g.set(x - 3, m, ink).set(x - 2, m + 1, ink).set(x - 1, m, ink).set(x, m, ink).set(x + 1, m + 1, ink).set(x + 2, m, ink);
  else if (mouth === 'open') g.rect(x - 2, m, 4, 1, ink).rect(x - 1, m + 1, 2, 1, '#e8557f');
}

// builds {f:[4 walk frames], blink, hurt}
function frames(w, h, draw, eye = 'big') {
  const one = (f, e) => { const g = new Pix(w, h); draw(g, f, e); return g.canvas(); };
  return { f: [0, 1, 2, 3].map(i => one(i, eye)), blink: one(0, 'blink'), hurt: one(0, 'hurt'), happy: one(0, 'happy'), w, h };
}
const _white = new Map();
function whiteOf(cv) {
  let w = _white.get(cv);
  if (!w) {
    w = newCanvas(cv.width, cv.height);
    const g = w.getContext('2d');
    g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, w.width, w.height);
    _white.set(cv, w);
  }
  return w;
}

const BOB = [0, -1, 0, -1];

// --- heroes ----------------------------------------------------------------
// --- guns (28 x 18, pivot at 6,10, pointing right) -----------------------------
const gunDraw = {
  knife(g) { g.rect(2, 8, 8, 4, '#d9566e').rect(2, 8, 8, 1, '#f58ca0').ell(2.5, 10, 2, 2.4, '#ffe27a').rect(10, 6, 2, 8, '#ffd24f').poly([[12, 6], [20, 5.5], [27, 8], [22, 12], [12, 13]], '#dcecf8').poly([[12, 10], [25, 9.4], [22, 12], [12, 13]], '#9cc4e4').line(13, 7, 20, 7, '#ffffff').line(15, 10, 17, 8, '#ffe94a').line(17, 9, 19, 11, '#ffe94a').line(19, 11, 22, 8, '#ffe94a'); },
  carrot(g) { g.poly([[6, 5], [12, 5], [24, 9], [12, 13], [6, 13]], '#ff9d4a').rect(9, 5, 1, 3, '#e07a30').rect(14, 10, 1, 2, '#e07a30').line(1, 5, 5, 8, '#6fc76a', 2).line(0, 9, 5, 9, '#8fdc86', 2).line(1, 13, 5, 10, '#6fc76a', 2); },
  bubble(g) { g.rect(3, 8, 10, 3, '#c79cff').rect(3, 8, 10, 1, '#e6d0ff').ell(18, 9, 6.5, 6.5, '#ff9ec4').ell(18, 9, 4, 4, '#c8f2ff').rect(16, 6, 2, 2, '#ffffff'); },
  cupcake(g) { g.poly([[2, 5], [11, 3], [11, 15], [2, 13]], '#8fd0f0').rect(4, 5, 1, 8, '#62aedb').rect(7, 4, 1, 10, '#62aedb').blob(14, 9, 4, 7, '#ffb3d0', 99, false).blob(18, 9, 3.4, 5, '#ffc9de', 99, false).ell(22.5, 9, 2.5, 2.5, '#ff5576').set(22, 8, '#ffffff'); },
  macaron(g) { g.rect(5, 10, 3, 6, '#c08a6a').blob(12, 6, 9, 4, '#a8e6cf', 99, false).rect(4, 8, 17, 2, '#fff6e0').blob(12, 11, 9, 2.6, '#a8e6cf', 99, false).rect(21, 7, 4, 3, '#ffcf70'); },
  starwand(g) { g.rect(3, 8, 13, 3, '#fff0f6').rect(6, 8, 2, 3, '#ff8fc0').rect(11, 8, 2, 3, '#ff8fc0').star(19, 9.5, 8, '#ffdf5e').rect(17, 8, 1, 2, INK).rect(20, 8, 1, 2, INK); },
  boba(g) { g.poly([[3, 4], [17, 5], [17, 13], [3, 14]], '#f0d0a8').rect(3, 4, 5, 10, '#d9a878').ell(5, 7, 1.5, 1.5, '#5a3040').ell(5, 11, 1.5, 1.5, '#5a3040').ell(8.5, 9, 1.5, 1.5, '#5a3040').rect(16, 3, 2, 12, '#ffffff').rect(18, 8, 8, 3, '#ff8fb8'); },
  rainbow(g) { ['#ff8a94', '#ffc06a', '#fff08a', '#9be89a', '#8fc8ff'].forEach((c, i) => g.rect(8, 4 + i * 2, 17, 2, c)); g.blob(6, 11, 5, 4, '#ffffff', 99, false).blob(9, 7, 4, 4, '#ffffff', 99, false); },
  donutgun(g) { g.rect(3, 8, 6, 3, '#b88a6a').blob(16, 9, 8, 7.5, '#e8b070', 99, false).ell(16, 8, 7, 6, '#b48cff').ell(16, 9, 2.6, 2.4, INK).rect(12, 5, 2, 1, '#fff3a0').rect(19, 5, 2, 1, '#8fffd8').rect(20, 11, 2, 1, '#ffffff').rect(11, 10, 1, 2, '#ffb0d0'); },
  fish(g) { g.poly([[0, 3], [6, 9], [0, 15]], '#5fb4ea').blob(14, 9, 10, 6, '#84cdf8', 99, true).ell(15, 12, 6, 2, '#e9f8ff').rect(18, 6, 2, 3, INK).set(18, 6, '#ffffff').rect(22, 10, 3, 1, '#c4406a').rect(16, 10, 2, 1, '#ff9fb5').poly([[10, 4], [15, 0], [16, 4]], '#5fb4ea'); },
  egg(g) { g.rect(4, 9, 4, 7, '#d0a080').rect(3, 5, 14, 8, '#ffcf70').rect(3, 5, 14, 2, '#ffe6a8').blob(19, 9, 6, 5.4, '#fffaf0', 99, false).ell(20, 9, 2.6, 2.6, '#ffb43a'); },
  heartbow(g) { g.line(10, 1, 16, 4, '#ff7aa8', 2).line(16, 4, 17, 9, '#ff7aa8', 2).line(17, 9, 16, 14, '#ff7aa8', 2).line(16, 14, 10, 16, '#ff7aa8', 2).line(10, 2, 8, 9, '#ffffff').line(8, 9, 10, 16, '#ffffff').rect(6, 9, 14, 1, '#d0a080').heart(22, 9, 3, '#ff4f7a'); },
  popcorn(g) { g.poly([[2, 5], [15, 3], [15, 15], [2, 13]], '#ffffff').rect(2, 7, 13, 2, '#ff6f7a').rect(2, 11, 13, 2, '#ff6f7a'); [[17, 5], [17, 12], [20, 8], [22, 12], [16, 9]].forEach(([x, y]) => g.blob(x, y, 3, 3, '#fff3b8', 99, false)); },
  melon(g) { g.rect(5, 11, 4, 5, '#c08a6a').blob(13, 8, 12, 6, '#6fcf7a', 99, true).rect(5, 4, 2, 8, '#3f9a5a').rect(10, 2, 2, 12, '#3f9a5a').rect(15, 2, 2, 12, '#3f9a5a').ell(22, 8, 3, 5, '#ff6f7a').set(21, 6, INK).set(22, 9, INK).set(21, 11, INK); },
  kitten(g) { g.rect(2, 6, 11, 7, '#ff9ec4').rect(2, 6, 11, 2, '#ffc9de').poly([[10, 7], [11, 0], [17, 4]], '#ffffff').poly([[26, 7], [25, 0], [19, 4]], '#ffffff').blob(18, 9, 8, 6.4, '#ffffff', 99, false).rect(14, 8, 2, 3, INK).rect(20, 8, 2, 3, INK).rect(17, 11, 2, 1, '#ff6f9c').rect(12, 11, 2, 1, '#ffb0c8').rect(22, 11, 2, 1, '#ffb0c8'); },
  hive(g) { g.rect(3, 9, 5, 4, '#a87858').blob(14, 9, 5, 7.5, '#ffc24f', 99, false).blob(19, 9, 4, 5.4, '#ffd67a', 99, false).rect(12, 2, 1, 14, '#e09a35').rect(16, 3, 1, 13, '#e09a35').ell(22, 9, 2, 2.4, INK); },
};

// --- player bullets ------------------------------------------------------------
const bulletDraw = {
  bolt: g => g.line(1, 7, 5, 3, '#ffe23a', 2).line(5, 3, 6, 7, '#ffe23a', 2).line(6, 7, 9, 3, '#ffe23a', 2).line(2, 6, 5, 3, '#ffffff').line(7, 7, 9, 4, '#ffffff'),
  carrot: g => g.poly([[2, 3], [9, 5.5], [2, 8]], '#ff9d4a').rect(1, 5, 1, 1, '#6fc76a').rect(0, 4, 2, 1, '#6fc76a'),
  bubble: g => g.ell(6, 6, 5, 5, '#c8f2ff').ell(6, 6, 3, 3, '#e8fbff').rect(3, 3, 2, 2, '#ffffff'),
  sprinkle: g => g.rect(3, 5, 6, 2, '#ff8fc0').rect(3, 5, 3, 1, '#ffd0e4'),
  macaron: g => g.ell(6, 6, 3.4, 3.4, '#a8e6cf').rect(3, 6, 7, 1, '#fff6e0'),
  star: g => g.star(6, 6.4, 5.4, '#ffdf5e').rect(5, 5, 1, 1, '#ffffff'),
  pearl: g => g.ell(6, 6, 3.4, 3.4, '#6a3a4c').rect(4, 4, 2, 1, '#d8a8b8'),
  rainbow: g => ['#ff8a94', '#ffc06a', '#fff08a', '#9be89a', '#8fc8ff'].forEach((c, i) => g.rect(0, 3 + i, 12, 1, c)),
  donut: g => g.ell(6, 6, 5, 5, '#e8b070').ell(6, 5.6, 4.4, 4.2, '#b48cff').ell(6, 6, 1.6, 1.6, INK).rect(3, 4, 1, 1, '#fff3a0').rect(8, 3, 1, 1, '#ffffff').rect(8, 8, 1, 1, '#8fffd8'),
  fish: g => g.poly([[0, 3], [4, 6], [0, 9]], '#5fb4ea').ell(7, 6, 4, 3, '#84cdf8').set(8, 5, INK),
  egg: g => g.ell(6, 6, 4.6, 3.8, '#fffaf0').rect(4, 4, 2, 1, '#ffffff').ell(7, 7, 1.6, 1.4, '#ffd58a'),
  heart: g => g.heart(6, 6, 4, '#ff5f8a').rect(3, 4, 2, 1, '#ffd0dc'),
  popcorn: g => g.ell(4, 6, 2.6, 2.6, '#fff3b8').ell(8, 5, 2.6, 2.6, '#fffbe0').ell(6, 8, 2.6, 2.4, '#ffe596'),
  seed: g => g.ell(6, 6, 4.4, 2.2, '#5a3040').rect(4, 5, 2, 1, '#c898a8'),
  kitten: g => g.poly([[1, 5], [2, 0], [5, 3]], '#ffffff').poly([[11, 5], [10, 0], [7, 3]], '#ffffff').ell(6, 6.6, 5, 4.4, '#ffffff').rect(3, 6, 1, 2, INK).rect(8, 6, 1, 2, INK).rect(5, 8, 2, 1, '#ff6f9c'),
  bee: g => g.ell(5, 3, 2, 2, '#e9f8ff').ell(8, 3, 2, 2, '#e9f8ff').ell(6, 7, 4, 3, '#ffd94f').rect(5, 5, 1, 5, INK).rect(7, 5, 1, 5, INK),
};
// enemy bullets share one hot palette so danger is always easy to read
function foeBullet(shape, r) {
  const n = Math.ceil(r * 2 + 4), g = new Pix(n, n), c = n / 2;
  if (shape === 'heart') g.heart(c, c, r, '#ff2f6d').heart(c, c, r * 0.5, '#fff0f5');
  else if (shape === 'star') g.star(c, c + 0.5, r * 1.25, '#ff2f6d', 0.55).ell(c, c, r * 0.5, r * 0.5, '#fff0f5');
  else g.ell(c, c, r, r, '#ff2f6d').ell(c, c, r * 0.62, r * 0.62, '#ff8fb5').ell(c, c, r * 0.42, r * 0.42, '#ffffff');
  return g.outline('#7a0f45').canvas();
}

// --- item icons, 18 x 18 ---------------------------------------------------------
const iconDraw = {
  zap: g => g.ell(9, 9, 7, 7, '#8f7ae0').ell(7.5, 7, 4, 3.6, '#ab9af0').poly([[10, 2], [5, 10], [9, 10], [7, 16], [13, 8], [9.5, 8], [12, 2]], '#ffe23a').rect(9, 5, 1, 3, '#ffffff'),
  cocoa: g => g.ell(13.5, 10.5, 3, 3, '#f08a9c').ell(13.5, 10.5, 1.4, 1.4, '#fff3e0').blob(8, 11, 5.8, 5.4, '#f08a9c', 99, false).ell(8, 7, 5.4, 2, '#8a5038').ell(6.4, 6.4, 1.8, 1.4, '#fffaf0').ell(9.8, 6.6, 1.7, 1.3, '#ffd8e4').rect(6, 11, 1, 2, '#4a3350').rect(9, 11, 1, 2, '#4a3350').rect(7, 2, 1, 2, '#ffffff').rect(10, 1, 1, 2, '#ffffff'),
  chilly: g => g.blob(9, 10, 6.4, 6, '#7cc8ff', 99, false).ell(9, 5, 4.6, 2, '#f4fcff').rect(8, 1, 2, 3, '#6cc070').ell(6.4, 8.4, 1.4, 1, '#d8f2ff').rect(6, 10, 1, 2, '#33406a').rect(11, 10, 1, 2, '#33406a').rect(8, 13, 2, 1, '#33406a'),
  party: g => g.poly([[2, 16], [5, 7], [11, 13]], '#ff8fb8').line(4, 11, 7, 14, '#fff0a0', 1).rect(9, 3, 2, 2, '#ffe23a').rect(13, 6, 2, 2, '#8fe0ff').rect(14, 11, 2, 2, '#a8e88c').rect(6, 2, 2, 2, '#c8a8ff').rect(12, 1, 2, 2, '#ff9ec4').line(8, 9, 12, 4, '#ffffff', 1),
  heart: g => g.heart(9, 9, 6, '#ff5f7f').rect(4, 5, 3, 2, '#ffd0d8'),
  halfheart: g => { g.heart(9, 9, 6, '#ff5f7f').rect(4, 5, 3, 2, '#ffd0d8'); for (let y = 0; y < 18; y++) for (let x = 9; x < 18; x++) if (g.get(x, y)) g.set(x, y, '#f5e4ee'); },
  noheart: g => g.heart(9, 9, 6, '#a98aa8'),
  armor: g => g.poly([[3, 3], [9, 1], [15, 3], [15, 9], [9, 16], [3, 9]], '#8fc8ff').poly([[9, 1], [15, 3], [15, 9], [9, 16]], '#6aa6ea').star(9, 8, 4, '#fff3a0'),
  key: g => g.ell(6, 6, 4.4, 4.4, '#ffd24f').heart(6, 6, 1.7, '#a8602c').line(8, 8, 14, 14, '#ffd24f', 2).rect(13, 11, 3, 2, '#ffd24f').rect(10, 13, 2, 2, '#ffd24f'),
  candy: g => g.poly([[1, 4], [6, 9], [1, 14]], '#ffc0dc').poly([[17, 4], [12, 9], [17, 14]], '#ffc0dc').blob(9, 9, 4.6, 4.6, '#ff7ab4', 99, false).rect(7, 6, 2, 2, '#ffe0ee'),
  blank: g => g.rect(8, 1, 2, 2, '#f0a93a').blob(9, 8, 5, 5.6, '#ffe27a', 99, true).rect(3, 11, 12, 2, '#ffd24f').ell(9, 14.5, 2, 1.8, '#ff8fc0'),
  ammo: g => g.poly([[4, 6], [9, 2], [14, 6], [14, 16], [4, 16]], '#ffffff').poly([[4, 6], [9, 2], [14, 6]], '#8fd0f0').rect(4, 12, 10, 4, '#ffb0cc').rect(6, 8, 2, 2, INK).rect(10, 8, 2, 2, INK),
  socks: g => g.rect(4, 2, 5, 9, '#ffffff').rect(4, 4, 5, 2, '#8fd0f0').blob(8, 12, 5, 3.4, '#ffffff', 99, false).rect(11, 1, 4, 7, '#ffffff').rect(11, 3, 4, 2, '#8fd0f0').blob(13, 9, 3.4, 2.6, '#ffffff', 99, false),
  lolly: g => g.rect(8, 10, 2, 7, '#fff0f6').blob(9, 7, 6, 6, '#ff7a94', 99, false).ell(9, 7, 3.6, 3.6, '#fff0f6').ell(9, 7, 2, 2, '#ff7a94'),
  jelly: g => g.poly([[4, 6], [14, 6], [16, 15], [2, 15]], '#9be89a').rect(5, 6, 8, 2, '#d8ffd0').rect(5, 10, 2, 2, INK).rect(11, 10, 2, 2, INK).rect(8, 12, 2, 1, INK),
  pin: g => g.line(3, 14, 11, 6, '#c8d0e0', 1).blob(12, 5, 4, 4, '#ff8fc0').rect(10, 3, 2, 1, '#ffffff'),
  magnet: g => g.ell(9, 7, 7, 6, '#ff7a94').rect(2, 7, 14, 8, '#ff7a94').rect(6, 6, 6, 10, null).ell(9, 7, 3, 3, null).rect(2, 13, 4, 3, '#ffffff').rect(12, 13, 4, 3, '#ffffff'),
  tea: g => g.ell(13, 10, 3.4, 3.4, '#ffffff').ell(13, 10, 1.6, 1.6, null).poly([[3, 6], [14, 6], [12, 15], [5, 15]], '#ffffff').rect(3, 6, 11, 2, '#b8d070').rect(6, 2, 1, 2, '#e0d0f0').rect(10, 1, 1, 3, '#e0d0f0'),
  bag: g => g.rect(3, 6, 12, 10, '#c79cff').rect(3, 6, 12, 3, '#e0c8ff').rect(6, 3, 6, 2, '#a878e8').rect(5, 11, 8, 4, '#b488f0').rect(8, 10, 2, 2, '#ffd24f'),
  clover: g => [[6, 6], [12, 6], [6, 12], [12, 12]].forEach(([x, y]) => g.blob(x, y, 3.4, 3.4, '#7fd68a', 99, false)) || g.line(9, 9, 12, 17, '#4fa868', 1),
  twin: g => g.line(6, 12, 9, 3, '#6fc76a', 1).line(12, 12, 9, 3, '#6fc76a', 1).blob(5, 13, 3.6, 3.6, '#ff5576').blob(13, 13, 3.6, 3.6, '#ff5576').ell(11, 3, 2.6, 1.4, '#8fdc86'),
  hedgehog: g => { g.poly([[1, 13], [2, 7], [4, 8], [5, 3], [8, 6], [10, 2], [12, 6], [15, 5], [15, 13]], '#a87858'); g.blob(12, 12, 5, 3.6, '#ffe0c0', 99, false).rect(12, 10, 1, 2, INK).rect(16, 11, 2, 2, INK); },
  rollcake: g => g.blob(9, 9, 7, 7, '#d99a5b', 99, false).ell(9, 9, 5.4, 5.4, '#fff6e0').ell(9, 9, 3.6, 3.6, '#e8b070').ell(9, 9, 1.8, 1.8, '#fff6e0'),
  glasses: g => g.ell(5, 9, 4, 4, '#ff7ab4').ell(13, 9, 4, 4, '#ff7ab4').heart(5, 9, 2, '#ffffff').heart(13, 9, 2, '#ffffff').rect(8, 8, 2, 1, '#ff7ab4'),
  plush: g => g.blob(5, 5, 2.5, 2.5, '#ffd0a8', 99, false).blob(13, 5, 2.5, 2.5, '#ffd0a8', 99, false).blob(9, 9, 6.5, 6, '#ffd0a8').rect(6, 8, 1, 2, INK).rect(11, 8, 1, 2, INK).rect(8, 11, 2, 1, INK).heart(9, 15, 2, '#ff5f7f'),
  feather: g => g.poly([[3, 15], [5, 6], [14, 2], [12, 10]], '#c8f2ff').line(3, 16, 12, 4, '#84b8e0', 1),
  mochi: g => g.blob(9, 11, 7, 5.4, '#ffd6e6').rect(6, 10, 1, 2, INK).rect(11, 10, 1, 2, INK).rect(8, 12, 2, 1, INK),
  milk: g => g.rect(6, 1, 6, 2, '#ff8fb8').rect(7, 3, 4, 3, '#ffffff').rect(4, 6, 10, 11, '#ffffff').rect(4, 10, 10, 4, '#8fd0f0').heart(9, 12, 1.6, '#ffffff'),
};

// --- world props ---------------------------------------------------------------
function buildProps() {
  const P = {}, mk = (w, h, fn, o = true) => { const g = new Pix(w, h); fn(g); if (o) g.outline(); return g.canvas(); };
  P.table = mk(34, 26, g => {
    g.rect(5, 17, 3, 7, '#b87850').rect(26, 17, 3, 7, '#b87850');
    g.blob(17, 12, 15, 8, '#e8b070', 99, false).ell(17, 10, 14, 7, '#f7cf98');
    g.ell(17, 10, 10, 5, '#ffffff').ell(17, 10, 8, 3.6, '#ffd6e6');
    [[11, 9], [22, 11], [17, 7], [15, 12]].forEach(([x, y]) => g.rect(x, y, 1, 1, '#ff8fb8'));
  });
  P.tableV = mk(14, 34, g => { g.blob(7, 16, 5.4, 15, '#e8b070', 99, false).ell(6, 15, 3.6, 13, '#f7cf98').rect(5, 8, 2, 2, '#a8603c').rect(6, 15, 2, 2, '#a8603c').rect(4, 21, 2, 2, '#a8603c'); });
  P.tableH = mk(34, 20, g => { g.blob(17, 10, 15, 8.4, '#e8b070', 99, false).ell(17, 9, 13.4, 6.6, '#f7cf98');[[9, 7], [16, 10], [23, 6], [20, 12], [12, 11]].forEach(([x, y]) => g.rect(x, y, 2, 2, '#a8603c')); });
  P.jar = mk(18, 22, g => g.rect(4, 2, 10, 3, '#ffffff').rect(4, 4, 10, 1, '#ffb0c8').blob(9, 13, 7, 8, '#ff6f7a').rect(5, 11, 8, 5, '#fff6ee').heart(9, 13, 1.8, '#ff3f5a'));
  P.pot = [0, 1, 2].map(k => mk(18, 24, g => {
    if (k === 0) { g.line(9, 14, 9, 8, '#5cb85a', 1); for (let i = 0; i < 5; i++) g.ell(9 + Math.cos(i * TAU / 5 - 1.57) * 3.4, 6.5 + Math.sin(i * TAU / 5 - 1.57) * 3.4, 2.2, 2.2, '#ffb0d0'); g.ell(9, 6.5, 1.8, 1.8, '#ffe27a'); }
    if (k === 1) g.blob(9, 10, 5, 5, '#8fd694').rect(7, 10, 1, 2, INK).rect(11, 10, 1, 2, INK);
    if (k === 2) g.line(9, 15, 5, 6, '#6fc76a', 2).line(9, 15, 13, 5, '#8fdc86', 2).line(9, 15, 9, 3, '#6fc76a', 2);
    g.poly([[3, 14], [15, 14], [13, 22], [5, 22]], ['#8fc8ff', '#f0a070', '#c79cff'][k]).rect(3, 14, 12, 2, '#ffffff');
  }));
  const chest = (open, c) => mk(28, 26, g => {
    g.rect(3, 13, 22, 11, c).rect(3, 21, 22, 3, dark(c)).rect(3, 13, 22, 1, lite(c));
    if (open) g.rect(3, 4, 22, 8, dark(c)).rect(5, 6, 18, 6, '#5a3050').rect(4, 11, 20, 2, '#fff3c0');
    else { g.ell(14, 13, 11, 8, c, 12).rect(3, 12, 22, 1, dark(c)).rect(8, 7, 5, 1, lite(c)); }
    g.rect(6, open ? 13 : 8, 2, 11, '#ffd24f').rect(20, open ? 13 : 8, 2, 11, '#ffd24f');
    if (!open) g.heart(14, 14, 3.4, '#ff5f7f').rect(9, 18, 2, 2, INK).rect(17, 18, 2, 2, INK).rect(13, 19, 2, 1, INK); else g.rect(9, 17, 2, 1, INK).rect(17, 17, 2, 1, INK).rect(13, 18, 2, 2, '#c4406a');
  });
  P.chest = { item: [chest(0, '#8fd0f0'), chest(1, '#8fd0f0')], gun: [chest(0, '#ff9ec4'), chest(1, '#ff9ec4')] };
  P.pedestal = mk(24, 18, g => g.poly([[5, 6], [19, 6], [20, 16], [4, 16]], '#f3e2f2').rect(4, 14, 16, 2, '#cfaed4').ell(12, 6, 9, 3.4, '#ffffff').ell(12, 5.6, 7, 2.2, '#ffe0ee'));
  P.portal = [0, 1, 2, 3].map(f => mk(44, 34, g => {
    g.ell(22, 20, 20, 12, '#ffffff');
    ['#ff9ab0', '#ffc98a', '#fff3a0', '#b0f0b0', '#a0d8ff', '#c8b0ff'].forEach((c, i) => g.ell(22, 20, 18.5 - i * 2.7, 10.8 - i * 1.6, c));
    g.ell(22, 20, 3 + (f % 2), 2, '#ffffff');
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + f * 0.3; g.rect(22 + Math.cos(a) * 12, 20 + Math.sin(a) * 7, 2, 2, '#ffffff'); }
  }));
  P.keeper = frames(40, 40, (g, f, eye) => { // shopkeeper: a lucky cat
    const b = BOB[f];
    g.poly([[6, 14], [8, 2], [17, 8]], '#ffffff').poly([[34, 14], [32, 2], [23, 8]], '#ffffff').poly([[9, 11], [10, 5], [14, 8]], '#ff9fb5').poly([[31, 11], [30, 5], [26, 8]], '#ff9fb5');
    g.blob(20, 31, 13, 8, '#ffffff', 99, false).blob(20, 17, 15, 11, '#ffffff', 99, false);
    g.ell(10, 10, 4, 3, '#ffc07a').rect(9, 26, 22, 3, '#ff6f7a').ell(20, 29, 3, 3, '#ffd24f').rect(19, 30, 2, 1, '#a8602c');
    g.blob(35, 14 + b * 3, 3.6, 4.6, '#ffffff', 99, false).rect(32, 18 + b * 3, 5, 9, '#ffffff');
    g.outline(); bigDots(g, 20, 13, eye === 'big' ? 'happy' : eye, { gap: 6, mouth: 'cat' });
  });
  P.spawn = mk(30, 18, g => { g.ell(15, 9, 14, 8, '#ff9ec4').ell(15, 9, 12, 6.6, '#fff0f8').star(15, 9, 7, '#ffb0d8'); }, false);
  P.gateH = mk(16, 16, g => { g.rect(0, 2, 16, 12, '#ffffff'); for (let i = -1; i < 4; i++) g.poly([[i * 8, 14], [i * 8 + 4, 14], [i * 8 + 10, 2], [i * 8 + 6, 2]], '#ff7a94'); g.rect(0, 13, 16, 1, '#d8a0b8'); }, false);
  return P;
}

// --- dungeon tiles ---------------------------------------------------------------
const THEMES = [
  { name: 'Cloudpuff Cellar', f1: '#cdeaf0', f2: '#bfe1ea', line: '#a9d3e0', top: '#fff9e2', topHi: '#ffffff', face: '#e6ebd6', faceLo: '#c9d8cf', ice: '#fffbe8', deco: ['#ffffff', '#f7b8c0', '#8fd0e4'], bg: '#55c8f7', cloud: ['#fff9e2', '#e0e9da'], mark: 'flower' },
  { name: 'Palm Cove', f1: '#fbeabf', f2: '#f5dfab', line: '#e6c98e', top: '#5dbd72', topHi: '#8fdc86', face: '#c98a5c', faceLo: '#a86d4c', ice: '#84d27c', deco: ['#ffffff', '#ff9c8a', '#e0bd80'], bg: '#35b6cf', cloud: ['#8fe0e6', '#5fcbd9'], palms: 1 },
  { name: 'Midnight Broomway', f1: '#c9c8f2', f2: '#b9b8e8', line: '#a3a2da', top: '#39407a', topHi: '#5a64a8', face: '#e8707c', faceLo: '#c4566e', ice: '#4a528f', deco: ['#ffe27a', '#ffffff', '#f2b8d8'], bg: '#1f2450', cloud: ['#39407a', '#2b3166'], mark: 'star', specks: ['#ffffff', '#ffe27a', '#a3a2da'] },
];
function buildTiles(th) {
  const line = mix(th.line, th.f1, 0.5);
  const mk = fn => { const g = new Pix(16, 16); fn(g); return g.canvas(); };
  const base = (g, c) => { g.rect(0, 0, 16, 16, c).rect(0, 15, 16, 1, line).rect(15, 0, 1, 16, line).rect(0, 0, 15, 1, mix(c, '#ffffff', 0.45)); };
  const deco = [
    g => g.ell(8, 8, 2, 2, th.deco[0]).rect(7, 7, 1, 1, '#ffffff'),
    g => { if (th.mark === 'flower') { [[6, 8], [10, 8], [8, 6], [8, 10]].forEach(([x, y]) => g.ell(x, y, 1.6, 1.6, '#ffffff')); g.rect(7, 7, 2, 2, '#ffd24f'); } else if (th.mark === 'star') g.star(8, 8, 5, '#dedcfb');
      else if (th.mark === 'flake') g.line(8, 3, 8, 13, '#ffffff').line(3, 8, 13, 8, '#ffffff').line(5, 5, 11, 11, '#ffffff').line(11, 5, 5, 11, '#ffffff').rect(8, 8, 1, 1, '#9fd6ee');
      else if (th.mark === 'leaf') g.ell(7.5, 8, 4.4, 3, '#dd7a4c').line(3, 8, 11, 8, '#f3b070').rect(12, 8, 2, 1, '#a8563e');
      else if (th.mark === 'bolt') g.poly([[9, 2], [4, 9], [8, 9], [6, 14], [12, 7], [8.5, 7], [11, 2]], '#f5dd86');
      else g.star(8, 8, 4.6, '#ffb59a'); },
    g => g.rect(4, 5, 2, 1, th.deco[0]).rect(10, 9, 1, 2, th.deco[1]).rect(6, 12, 2, 1, th.deco[2]),
  ];
  return {
    floor: [mk(g => base(g, th.f1)), mk(g => base(g, th.f2))],
    deco: deco.map(d => [th.f1, th.f2].map(c => mk(g => { base(g, c); d(g); }))),
    face: [0, 1].map(k => mk(g => {
      g.rect(0, 0, 16, 16, th.face).rect(0, 13, 16, 3, th.faceLo).rect(k ? 4 : 11, 6, 1, 7, th.faceLo);
      g.rect(0, 0, 16, 4, th.ice); // icing drips
      [[0, 3], [4, 6], [8, 3], [12, 5]].forEach(([x, l]) => g.ell(x + 2, 4, 2.6, 1 + (l + k * 2) % 5, th.ice));
      g.rect(0, 0, 16, 1, '#ffffff');
      g.rect(k ? 9 : 3, 9, 2, 1, th.deco[0]).rect(k ? 13 : 7, 11, 1, 2, th.deco[1]);
    })),
    top: mk(g => g.rect(0, 0, 16, 16, th.top).rect(3, 4, 2, 1, th.topHi).rect(11, 10, 2, 1, th.topHi)),
  };
}

// --- build everything --------------------------------------------------------------
// puffy stacked-circle cloud: light crown, cool shaded belly
function makeCloud(w, h, [c1, c2], seed) {
  const g = new Pix(w, h), n = 7 + seed * 2, b = [];
  for (let i = 0; i < n; i++) { const t = i / (n - 1), r = h * (0.2 + 0.24 * Math.sin(t * Math.PI)) * (0.85 + ((i * 7 + seed * 3) % 5) * 0.07); b.push([r + 1 + t * (w - 2 * r - 2), h * 0.72 - Math.sin(t * Math.PI) * h * 0.24, r]); }
  for (const [x, y, r] of b) g.ell(x, y, r, r, c1);
  for (const [x, y, r] of b) g.ell(x + r * 0.15, y + r * 0.5, r * 0.78, r * 0.6, c2);
  for (let y = Math.floor(h * 0.86); y < h; y++) for (let x = 0; x < w; x++) g.set(x, y, null);
  return g.canvas();
}
const SPR = { hero: {}, foe: {}, boss: {}, gun: {}, bullet: {}, foeB: {}, icon: {}, fx: {}, tiles: [] };
function buildSprites() {
  const one = (w, h, fn, o = INK) => { const g = new Pix(w, h); fn(g); if (o) g.outline(o === 'paint' ? undefined : true); return g.canvas(); };
  for (const k in gunDraw) SPR.gun[k] = one(28, 18, gunDraw[k], 'paint');
  for (const k in bulletDraw) SPR.bullet[k] = one(12, 12, bulletDraw[k], k === 'rainbow' ? null : INK);
  for (const k in iconDraw) SPR.icon[k] = one(18, 18, iconDraw[k]);
  for (const s of ['ball', 'heart', 'star']) SPR.foeB[s] = { 3: foeBullet(s, 3.65), 4: foeBullet(s, 4.55), 7: foeBullet(s, 7), 10: foeBullet(s, 10) };
  SPR.fx.heart = one(9, 9, g => g.heart(4.5, 4.5, 3, '#ff8fb8'), null);
  SPR.fx.star = one(9, 9, g => g.star(4.5, 5, 4.4, '#ffe27a'), null);
  SPR.broom = one(44, 14, g => { g.rect(14, 6, 28, 2, '#b87850').rect(14, 6, 28, 1, '#e0a878').poly([[16, 4], [16, 10], [6, 13], [0, 10], [2, 7], [0, 4], [7, 1]], '#f0b878').line(3, 5, 13, 6, '#d08f58').line(3, 10, 13, 8, '#d08f58').rect(14, 4, 2, 6, '#e8606a'); });
  SPR.palm = one(44, 52, g => {
    g.ell(22, 48, 20, 4, '#f5dfab').ell(22, 47, 16, 2.4, '#fbeabf');
    for (let i = 0; i < 28; i++) g.rect(19 + Math.round(Math.sin(i / 12) * 4), 46 - i, 4, 1, i % 5 ? '#b87850' : '#96603f');
    const t = [23, 17];
    [[6, 14], [9, 6], [22, 2], [37, 7], [41, 16], [33, 25], [13, 25]].forEach(([x, y], i) => { const mx = (t[0] + x) / 2, my = Math.min(t[1], y) - 2; g.poly([t, [mx - 3, my - 2], [x, y], [mx + 2, my + 5]], i % 2 ? '#8fdc86' : '#5dbd72'); });
    g.ell(22, 19, 2, 2, '#a86d4c').ell(26, 18, 2, 2, '#a86d4c');
  });
  SPR.cloud = THEMES.map(th => [0, 1, 2].map(k => makeCloud(60 + k * 34, 30 + k * 14, th.cloud, k)));
  SPR.prop = buildProps();
  SPR.tiles = THEMES.map(buildTiles);
}

// --- 5x7 pixel font --------------------------------------------------------------
const FONT = ('0000000000 00005f0000 0007000700 147f147f14 242a7f2a12 2313086462 3649562050 0008070300 001c224100 0041221c00 2a1c7f1c2a 08083e0808 0080703000 0808080808 0000606000 2010080402 ' +
  '3e5149453e 00427f4000 7249494946 2141494d33 1814127f10 2745454539 3c4a494931 4121110907 3649494936 464949291e 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3e415d594e ' +
  '7c1211127c 7f49494936 3e41414122 7f4141413e 7f49494941 7f09090901 3e41415173 7f0808087f 00417f4100 2040413f01 7f08142241 7f40404040 7f021c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 03017f0103 3f4040403f 1f2040201f 3f4038403f 6314081463 0304780403 6159494d43 ' +
  '007f414141 0204081020 004141417f 0402010204 4040404040 0003070800 2054547840 7f28444438 3844444428 384444287f 3854545418 00087e0902 18a4a49c78 7f08040478 00447d4000 2040403d00 7f10284400 00417f4000 7c04780478 7c08040478 3844444438 fc18242418 18242418fc 7c08040408 4854545424 04043f4424 3c4040207c 1c2040201c 3c4030403c 4428102844 4c9090907c 4464544c44 ' +
  '0008364100 0000770000 0041360800 0201020402').split(' ').map(h => {
    let c = h.match(/../g).map(b => parseInt(b, 16));
    while (c.length > 1 && !c[0]) c.shift();
    while (c.length > 1 && !c[c.length - 1]) c.pop();
    return c.length === 1 && !c[0] ? [0, 0, 0] : c;
  });
function textWidth(s, k = 1) {
  let w = 0; for (const ch of String(s)) w += (FONT[ch.charCodeAt(0) - 32] || FONT[31]).length + 1;
  return Math.max(0, w - 1) * k;
}
const _text = new Map();
function textCanvas(s, color, outline, color2) {
  const key = s + '|' + color + '|' + outline + '|' + color2;
  let cv = _text.get(key);
  if (cv) return cv;
  if (_text.size > 700) _text.clear();
  const g = new Pix(textWidth(s) + 2, 11); let x = 1;
  for (const ch of s) {
    const gl = FONT[ch.charCodeAt(0) - 32] || FONT[31];
    gl.forEach((col, i) => { for (let y = 0; y < 8; y++) if (col >> y & 1) g.set(x + i, y + 1, color2 && y > 3 ? color2 : color); });
    x += gl.length + 1;
  }
  if (outline) { // 8-way outline keeps small text readable over anything
    const add = [];
    for (let y = 0; y < g.h; y++) for (let i = 0; i < g.w; i++) if (!g.get(i, y)) { let n = false; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (g.get(i + a, y + b)) n = true; if (n) add.push([i, y]); }
    add.forEach(([a, b]) => g.set(a, b, outline));
  }
  cv = g.canvas(); _text.set(key, cv);
  return cv;
}
