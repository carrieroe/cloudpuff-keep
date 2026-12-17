'use strict';
// New-look floors: colours, walls and scenery for all six places, and the painter that turns a floor plan into pictures.
// Rooms are painted straight into pixel buffers, one at a time, the first time they are needed.
const u32 = c => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0; };
const hash = (x, y, n = 0) => { let h = (x * 374761393 + y * 668265263 + n * 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

class Buf { // a picture in art pixels with hard edges only
  constructor(w, h) { this.w = w; this.h = h; this.c = newCanvas(w, h); this.x = this.c.getContext('2d'); this.im = this.x.createImageData(w, h); this.d = new Uint32Array(this.im.data.buffer); }
  ell(cx, cy, rx, ry, c, wrap) { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const r = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)); for (let x = Math.round(cx - r); x < Math.round(cx + r); x++) this.put(x, y, c, wrap); } }
  put(x, y, c, wrap) { if (wrap) { x = (x % this.w + this.w) % this.w; y = (y % this.h + this.h) % this.h; } if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  rect(x, y, w, h, c, wrap) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, c, wrap); }
  stamp(q, x, y) { x = Math.round(x); y = Math.round(y); q.u = q.u || q.d.map(c => c ? u32(c) : 0); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = q.u[j * q.w + i]; if (c) this.put(x + i, y + j, c); } }
  done() { this.x.putImageData(this.im, 0, 0); this.c.art = true; return this.c; }
}
// piles of round puffs: every tone is the same pile, shifted up and shrunk a little
const PUFF = [[0, 2, 1.5], [0, 1, 0], [0, -2, -2], [-1, -5, -5], [-3, -8, -10]], PUFF_BACK = [[0, 2, 1.5], [0, 1, 0], [-1, -2, -2], [-3, -6, -8]], PUFF_IN = [[0, 1, 1], [0, 0, -1], [-1, -3, -3], [-2, -6, -6], [-4, -8, -8.9]], PUFF_SKY = [[0, 2, 1], [0, 0, 0], [-1, -3, -3], [-2, -7, -9]];
function* puffSteps(b, list, steps, tones, wrap) { let n = 0; for (let i = 0; i < steps.length; i++) { const [dx, dy, g] = steps[i], k = u32(tones[i]); for (const [x, y, r] of list) if (r + g > 1 && (g > -9 || r > 19)) { b.ell(x + dx, y + dy, r + g, (r + g) * 0.84, k, wrap); if (++n % 40 === 0) yield; } } }
const puffs = (...a) => { for (const _ of puffSteps(...a)); };

// ground: five tones, warm middle to cool edge. wall: clouds or leaves round the room. back: a second bank behind it. inner: walls inside a room.
// bits: little dabs on the inner walls (and on the outer wall when leafy). sky: what lies beyond the floor. seam: paving, as [width, height]
const LOOKS = [
  { ground: ['#dcf09c', '#bce490', '#98d48c', '#74bc8c', '#5ca494'], wall: ['#7a6cc4', '#b8a0e8', '#ecc8e6', '#ffece4', '#fffcf2'], back: ['#6c66be', '#968ce0', '#b8a4ea', '#d8b8ee'], inner: ['#23606a', '#2e7c84', '#42a07c', '#84c86c', '#b4dc70'], bits: ['#d4ec7c', '#36947c'], sky: ['#858adc', '#7a80d4', '#9696e4', '#a8a2ea', '#bcb0f0', '#fff0b8'], gate: ['#ffd0dc', '#ff9cb8', '#e8689c', '#a84894', '#70245c'] },
  { ground: ['#fff2c4', '#ffe6a8', '#fbd294', '#f0b88c', '#dea08c'], wall: ['#1f5c64', '#2c8478', '#4cb07c', '#98d870', '#dcf08c'], back: ['#3494c4', '#70d0e4', '#b4f0ec', '#f4fffa'], inner: ['#883c6c', '#d4608c', '#f88c94', '#ffbca4', '#ffe4c8'], bits: ['#fff0d8', '#c8507c'], leafy: ['#c4ec7c', '#36947c'], sky: ['#3cacd8', '#34a0d0', '#48b8dc', '#5cc8e0', '#7cdce8', '#f0fffc'], waves: 1, gate: ['#ffe0b8', '#ffb088', '#f07870', '#b84470', '#742048'] },
  { ground: ['#dcd4fc', '#c0b8f4', '#a29ee8', '#868ad8', '#7074c4'], wall: ['#1c1c50', '#383884', '#5450ac', '#8078d0', '#bcacf0'], back: ['#18184a', '#2c2c6c', '#3c3c88', '#5450a4'], inner: ['#301c5c', '#543494', '#7c58c0', '#ac88e4', '#d8c0fc'], bits: ['#ffe890', '#48308c'], sky: ['#20224c', '#1c1e46', '#282a5c', '#30326c', '#3c3c7c', '#fff0b0'], stars: 1, gate: ['#fff6b0', '#ffd868', '#f4a050', '#b8604c', '#5c2c4c'] },
  { ground: ['#fffaf6', '#fdeaf0', '#f6d4e4', '#e2c0ea', '#c0b4ea'], wall: ['#8478c4', '#b4b0ec', '#d8d4f8', '#f4f0ff', '#ffffff'], back: ['#5c98c8', '#90d4dc', '#bcf0e0', '#ecfff0'], inner: ['#a03c7c', '#e0649c', '#fc98b8', '#ffc4d0', '#ffecec'], bits: ['#ffffff', '#8ce0f0'], sky: ['#94ccf0', '#88c0ec', '#a4d8f4', '#b8e4f8', '#d0f0fc', '#ffffff'], gate: ['#ffffff', '#d0f4fc', '#8cccf4', '#6c88d8', '#3c489c'] },
  { ground: ['#ffecb8', '#fcd89c', '#f2be88', '#dea080', '#c48480'], wall: ['#782448', '#b43c4c', '#e46444', '#fc9c4c', '#ffd070'], back: ['#944068', '#d46c6c', '#f49c78', '#ffcc98'], inner: ['#2c5c50', '#44805c', '#6ca85c', '#a8cc64', '#d4e880'], bits: ['#ecf8a0', '#44805c'], leafy: ['#ffe088', '#c84848'], sky: ['#f4ac88', '#e89c84', '#fcbc94', '#ffcca0', '#ffdcb0', '#fff4c8'], seam: [68, 16], gate: ['#fff0c0', '#ffb070', '#ec6048', '#ac3458', '#641c44'] },
  { ground: ['#dce4fc', '#c0c8f0', '#a4acde', '#8890c8', '#7074b0'], wall: ['#28245c', '#48448c', '#6c68bc', '#9894dc', '#ccc8f8'], back: ['#201c4c', '#34306c', '#504c90', '#706cb0'], inner: ['#1c4068', '#2c6c94', '#4ca0bc', '#88d4d8', '#d0f8ec'], bits: ['#fff4a0', '#2c6c94'], sky: ['#32305f', '#2a2856', '#403e74', '#4c4a84', '#5c5896', '#ffe890'], seam: [32, 24], gate: ['#ffffff', '#d8f0ff', '#84b8f4', '#6468d0', '#342c80'] },
];
for (const t of LOOKS) t.g = t.ground.map(u32);

// --- scenery ------------------------------------------------------------------------------------------------
const stone5 = (r, c, l, sh) => prop5(r * 2 + 4, r + 6, g => { g.ell(r + 3, r * 0.5 + 4, r, r * 0.44, sh); form(g, R5(r + 2, r * 0.5 + 2, r, r * 0.46, 2.2), c, l, { cuts: [-0.2, 0.45], seed: r }); });
const tuft5 = (a, b) => prop5(9, 7, g => g.rect(2, 3, 1, 3, a).rect(4, 1, 1, 5, b).rect(6, 3, 1, 3, a).set(1, 2, a).set(7, 2, a));
const dab5 = (c, m = '#ffb83c') => prop5(5, 5, g => g.rect(1, 2, 3, 1, c).rect(2, 1, 1, 3, c).set(2, 2, m));
const gate5 = c => prop5(26, 28, g => { form(g, circ([8, 18, 8, 9], [18, 18, 8, 9], [13, 12, 9, 9]), c.slice(0, 4), c[4], { cuts: [-0.4, 0.15, 0.65] }); g.poly(starP(13, 13, 5.4, 2.6), '#ffffff').poly(starP(13, 13.6, 3.6, 1.7), '#ffe27a'); });
const trunk5 = (g, x, y0, y1, w, r = ['#e8b07c', '#b06c54', '#80445c'], l = '#54283c') => form(g, P5([[x - w * 0.4, y0], [x + w * 0.4, y0], [x + w * 0.5, y1 - 4], [x + w, y1], [x - w, y1], [x - w * 0.5, y1 - 4]]), r, l, { cuts: [-0.3, 0.4] });
const door5 = (g, x, y, w, h, c = ['#f0a070', '#d06c58', '#a04864']) => { form(g, C5([[x - w - 3, y], [x - w - 3, y - h * 0.6], [x - w * 0.6, y - h - 2], [x, y - h - 4], [x + w * 0.6, y - h - 2], [x + w + 3, y - h * 0.6], [x + w + 3, y], [x, y + 1]]), ['#ffe890', '#ffc458', '#ee8c4c'], '#8e4638', { cuts: [-0.3, 0.5] }); form(g, C5([[x - w, y], [x - w, y - h * 0.55], [x - w * 0.5, y - h + 1], [x, y - h], [x + w * 0.5, y - h + 1], [x + w, y - h * 0.55], [x + w, y], [x, y + 1]]), c, '#70304c', { cuts: [-0.4, 0.35] }); g.rect(x + w - 5, y - Math.round(h * 0.4), 2, 2, '#ffd257'); };
const glow5 = (g, x, y, w, h) => g.rect(x - 1, y - 1, w + 2, h + 2, '#7c3c34').rect(x, y, w, h, '#ffe27a').rect(x, y, w, Math.ceil(h / 3), '#fff6b8').rect(x + (w >> 1), y, 1, h, '#c87038').rect(x, y + (h >> 1), w, 1, '#c87038');
const THATCH = ['#ffe8a0', '#f8c068', '#d88450', '#94505c'], LEAVES = ['#e0f48c', '#98d870', '#4cb07c', '#2c7c84'];

const palmTree = prop5.bind(null, 72, 88, g => {
  form(g, C5([[30, 87], [32, 66], [36, 48], [42, 30], [47, 32], [43, 50], [40, 68], [41, 87]]), ['#f4c48c', '#c88060', '#8c4c60'], '#54283c', { cuts: [-0.3, 0.4], on: q => { for (let y = 36; y < 86; y += 6) q.line(28, y + 2, 48, y, '#8c4c60'); } });
  const L = (p, c) => form(g, P5(p), c, '#1f5c64', { cuts: [-0.2, 0.4] }), D = LEAVES.slice(1), B = LEAVES.slice(0, 3);
  L([[44, 30], [30, 26], [14, 30], [4, 44], [12, 41], [15, 46], [22, 38], [26, 42], [34, 35]], D); L([[44, 30], [58, 26], [68, 34], [71, 48], [64, 42], [61, 47], [56, 38], [50, 39]], D);
  L([[44, 30], [36, 16], [20, 10], [5, 17], [15, 19], [14, 25], [24, 23], [28, 28]], B); L([[44, 30], [50, 14], [62, 8], [71, 16], [64, 18], [66, 25], [57, 24], [52, 31]], B); L([[44, 30], [38, 14], [42, 2], [52, 1], [50, 8], [54, 13], [48, 19]], B);
  for (const [x, y] of [[40, 32], [47, 33], [43, 37]]) form(g, R5(x, y, 3.6, 3.6, 2), ['#f4bc88', '#b86c50', '#74344c'], '#54283c', { cuts: [-0.3, 0.4] });
});
const parasol = prop5.bind(null, 60, 66, g => {
  g.line(30, 16, 30, 64, '#54283c', 4).line(31, 16, 31, 64, '#fff0e0', 2); form(g, C5([[2, 30], [8, 14], [20, 5], [30, 3], [40, 5], [52, 14], [58, 30], [49, 27], [40, 31], [30, 27], [20, 31], [11, 27]]), ['#ffb0a0', '#fc6478', '#dc3c74'], '#6a1448', { cuts: [-0.3, 0.5], on: q => { q.poly([[30, 2], [18, 8], [10, 32], [21, 32]], '#fff4e8').poly([[30, 2], [42, 8], [50, 32], [39, 32]], '#f4d8e4'); } }); g.ell(30.5, 3, 2, 2, '#ffd257');
});
const surf = prop5.bind(null, 34, 60, g => { form(g, C5([[10, 59], [5, 40], [7, 16], [13, 2], [20, 14], [23, 38], [20, 59]]), ['#e4fffa', '#84e4e0', '#48b0cc', '#4878b8'], '#24406c', { cuts: [-0.4, 0.2, 0.8], on: q => q.line(12, 4, 13, 59, '#ff8c80', 3) }); form(g, P5([[20, 46], [33, 46], [31, 59], [22, 59]]), ['#ffe890', '#ffc458', '#ee8c4c'], '#8e4638', { cuts: [-0.3, 0.4] }); g.rect(21, 44, 12, 3, '#ff7c7c').line(28, 46, 31, 34, '#5c88dc', 2); });
const tiki = prop5.bind(null, 84, 84, g => { form(g, P5([[12, 40], [72, 40], [70, 81], [14, 81]]), ['#ffd8a4', '#eca878', '#c47464'], '#70344c', { cuts: [-0.4, 0.3], on: q => { for (let x = 18; x < 70; x += 7) q.rect(x, 38, 1, 44, '#b86c5c'); } }); form(g, P5([[42, 3], [62, 20], [82, 46], [74, 44], [70, 50], [62, 44], [56, 51], [49, 44], [42, 51], [35, 44], [28, 51], [22, 44], [14, 50], [10, 44], [2, 46], [22, 20]]), THATCH, '#70344c', { cuts: [-0.4, 0.2, 0.7], on: q => { for (let i = 0; i < 9; i++) q.line(42, 8, 6 + i * 9, 46, '#d88450'); } }); door5(g, 42, 80, 10, 26, ['#84e4e0', '#48b0cc', '#4878b8']); glow5(g, 18, 57, 8, 8); glow5(g, 59, 57, 8, 8); bloom5(g, 42, 18, '#ff9cbc', '#d8508c'); leaf5(g, [[42, 24], [34, 22], [30, 28], [38, 28]]); });
const lamp = prop5.bind(null, 34, 78, g => { g.ell(17, 18, 16, 16, '#6460b4').ell(17, 18, 12, 12, '#a090d0'); form(g, P5([[15, 30], [19, 30], [20, 70], [25, 77], [9, 77], [14, 70]]), ['#8c88d0', '#504c98', '#302c68'], '#18184a', { cuts: [-0.3, 0.4] }); form(g, P5([[10, 12], [24, 12], [22, 30], [12, 30]]), ['#fffbd0', '#ffe27a', '#ffb450'], '#18184a', { cuts: [-0.2, 0.5] }); form(g, P5([[17, 1], [28, 12], [6, 12]]), ['#8c88d0', '#504c98', '#302c68'], '#18184a', { cuts: [-0.3, 0.3] }); g.rect(15, 18, 1, 2, '#8c4c38').rect(19, 18, 1, 2, '#8c4c38').rect(16, 21, 3, 1, '#8c4c38'); });
const spook = prop5.bind(null, 60, 86, g => { trunk5(g, 30, 60, 85, 7, ['#a078b8', '#684490', '#3c2868'], '#20184c'); form(g, P5([[30, 2], [36, 14], [44, 24], [39, 25], [50, 42], [44, 42], [58, 64], [44, 62], [30, 67], [16, 62], [2, 64], [16, 42], [10, 42], [21, 25], [16, 24], [24, 14]]), ['#9cb0f4', '#6474d4', '#483ca4', '#342470'], '#18184a', { cuts: [-0.35, 0.2, 0.7] }); for (const [x, y] of [[28, 22], [36, 36], [22, 46], [40, 54], [30, 57]]) g.poly(starP(x, y, 3.4, 1.6), '#ffe890'); });
const pumpkin = prop5.bind(null, 42, 36, g => { form(g, circ([11, 22, 10, 12], [31, 22, 10, 12], [21, 22, 12, 13]), ['#ffe08a', '#ffa850', '#ec6c48', '#a83c5c'], '#5c1c48', { cuts: [-0.4, 0.2, 0.75], on: q => q.line(13, 10, 12, 34, '#d85c40').line(28, 10, 30, 34, '#d85c40') }); form(g, P5([[18, 11], [19, 3], [26, 1], [25, 5], [24, 11]]), ['#98d870', '#4c9c6c'], '#1f5c44'); g.poly([[12, 21], [18, 21], [15, 16]], '#fff4a0').poly([[24, 21], [30, 21], [27, 16]], '#fff4a0').poly([[13, 25], [29, 25], [25, 30], [22, 28], [19, 30]], '#fff4a0'); });
const witchHouse = prop5.bind(null, 88, 90, g => { form(g, P5([[18, 46], [70, 44], [68, 86], [20, 87]]), ['#b8a4e8', '#8068c0', '#54408c'], '#20184c', { cuts: [-0.4, 0.3] }); form(g, P5([[6, 52], [24, 32], [34, 14], [32, 4], [42, 1], [54, 12], [62, 30], [82, 47], [70, 52], [44, 46], [18, 55]]), ['#9cb4ff', '#6a74e4', '#4a3cac', '#402470'], '#18184a', { cuts: [-0.4, 0.2, 0.7], on: q => { q.poly(starP(45, 24, 6, 2.8), '#ffe890'); } }); form(g, P5([[62, 20], [70, 20], [70, 38], [62, 32]]), ['#d48ca4', '#944c7c'], '#20184c'); for (const [x, y, r] of [[70, 12, 3], [75, 5, 4]]) g.ell(x, y, r, r, '#a8a0e0'); door5(g, 44, 86, 9, 25, ['#e88cb4', '#b04c8c', '#702c74']); glow5(g, 24, 62, 8, 9); glow5(g, 56, 61, 8, 9); g.line(72, 58, 80, 84, '#e8b07c', 2); form(g, P5([[74, 70], [80, 68], [87, 85], [75, 87]]), ['#ffe08a', '#f0a050'], '#7c3440'); });
const snowPine = prop5.bind(null, 56, 82, g => { trunk5(g, 28, 60, 81, 6); for (const [y, w] of [[40, 25], [22, 20], [5, 14]]) { form(g, P5([[28, y - 4], [28 + w, y + 25], [28 + w * 0.5, y + 22], [28, y + 27], [28 - w * 0.5, y + 22], [28 - w, y + 25]]), ['#c8f4e0', '#7cd0c4', '#4ca0b8', '#4c70a8'], '#2c5488', { cuts: [-0.3, 0.3, 0.8] }); form(g, P5([[28, y - 4], [28 + w * 0.62, y + 13], [28 + w * 0.3, y + 10], [28 + 2, y + 15], [28 - w * 0.3, y + 9], [28 - w * 0.6, y + 14]]), ['#ffffff', '#f0f4ff', '#ccd4f8'], null, { cuts: [0, 0.6] }); } g.poly(starP(28, 4, 5, 2.4), '#ffd868'); });
const coneTree = prop5.bind(null, 50, 80, g => { form(g, P5([[10, 38], [40, 38], [27, 79], [23, 79]]), ['#ffe0a8', '#f0ac70', '#c87860'], '#80403c', { cuts: [-0.3, 0.4], on: q => { for (let i = -2; i < 6; i++) q.line(8 + i * 9, 36, 26 + i * 9, 80, '#d08858').line(42 - i * 9, 36, 24 - i * 9, 80, '#d08858'); } }); form(g, circ([15, 33, 12, 10], [35, 33, 12, 10], [25, 37, 10, 6]), ['#fffff0', '#fff0a8', '#fcc880', '#e8907c'], '#97503c', { cuts: [-0.4, 0.3, 0.8] }); form(g, circ([25, 19, 15, 13], [13, 27, 5, 4], [24, 30, 6, 4], [36, 27, 5, 4]), ['#ffe8f0', '#ffacc8', '#ec70a4', '#a84c9c'], '#782060', { cuts: [-0.4, 0.25, 0.8] }); form(g, R5(25, 5.5, 4.6, 4.4, 2), REDS4, RL, { cuts: [-0.3, 0.4] }); ['#8ce8f0', '#fff08c', '#ffffff', '#b8f0a0'].forEach((c, i) => g.rect(17 + i * 5, 14 + (i % 2) * 5, 3, 1, c)); });
const cane = prop5.bind(null, 30, 66, g => form(g, m => { m.rect(5, 16, 8, 49, 1); for (let i = 0; i <= 30; i++) { const a = Math.PI + i * Math.PI / 30; m.ell(16 + Math.cos(a) * 7, 13 + Math.sin(a) * 8, 4, 4, 1); } m.rect(19, 12, 8, 9, 1); }, ['#ffffff', '#f4f0ff', '#d0c8f0'], '#8c3c74', { cuts: [0, 0.6], on: q => { for (let y = -10; y < 70; y += 12) q.line(0, y + 8, 30, y - 8, '#fc6c8c', 4); } }));
const igloo = prop5.bind(null, 88, 66, g => { form(g, C5([[2, 62], [5, 36], [18, 14], [42, 4], [66, 14], [80, 36], [84, 62], [42, 65]]), ['#ffffff', '#e4f8ff', '#acd8f8', '#8ca0e4'], '#3c60a8', { cuts: [-0.4, 0.25, 0.75], on: q => { for (const y of [22, 36, 50]) q.rect(0, y, 88, 1, '#98c0ec'); for (let i = 0; i < 12; i++) q.rect(6 + i * 14 % 80, 8 + (i % 4) * 14, 1, 14, '#98c0ec'); } }); door5(g, 42, 62, 11, 28, ['#ffb0c8', '#ec70a4', '#a84c9c']); for (const x of [12, 70]) { g.rect(x, 24, 2, 18, '#8c5060'); g.ell(x + 1, 21, 4, 4, x < 40 ? '#fc6c8c' : '#8ce0c8').ell(x, 20, 1.6, 1.6, '#ffffff'); } });
const mapleTree = prop5.bind(null, 78, 88, g => { form(g, P5([[34, 50], [44, 50], [43, 78], [50, 87], [28, 87], [35, 78]]), ['#d89c80', '#985868', '#5c3458'], '#3c1c40', { cuts: [-0.3, 0.4] }); g.line(38, 62, 26, 48, '#3c1c40', 3).line(42, 58, 54, 46, '#3c1c40', 3); form(g, circ([18, 40, 16, 13], [34, 22, 18, 18], [56, 26, 18, 16], [62, 42, 15, 12], [40, 44, 18, 13]), ['#ffe078', '#ffa44c', '#e86048', '#a43454'], '#641c44', { cuts: [-0.42, 0.18, 0.7], seed: 3, on: q => { for (let i = 0; i < 26; i++) { const x = 6 + hash(i, 1) * 66, y = 8 + hash(i, 2) * 44, c = i % 2 ? '#ffd468' : '#d04c48'; q.rect(x, y, 3, 1, c).set(x - 1, y + 1, c).set(x + 3, y + 1, c); } } }); });
const paperLamp = prop5.bind(null, 46, 74, g => { g.line(6, 8, 6, 73, '#54283c', 3).line(4, 9, 42, 9, '#54283c', 3); for (const [x, y, c] of [[20, 14, ['#ffd0b0', '#ff7c64', '#d04460']], [38, 18, ['#fffbd0', '#ffd468', '#f09448']]]) { g.rect(x, 10, 1, y - 8, '#54283c'); form(g, R5(x + 0.5, y + 9, 8, 9, 2.4), c, '#641c44', { cuts: [-0.2, 0.5], on: q => { for (const d of [4, 9, 14]) q.rect(0, y + d, 46, 1, c[2]); } }); g.rect(x - 3, y, 7, 2, '#54283c').rect(x - 3, y + 17, 7, 2, '#54283c').rect(x, y + 19, 1, 5, '#ffd468'); } });
const bamboo = prop5.bind(null, 44, 82, g => { for (const [x, y, w] of [[8, 14, 6], [20, 2, 7], [33, 20, 6]]) { form(g, m => m.rect(x, y, w, 80 - y, 1), LEAVES, '#1f5c44', { cuts: [-0.2, 0.3, 0.8], on: q => { for (let k = y + 8; k < 80; k += 13) q.rect(x, k, w, 2, '#3c8c6c'); } }); } for (const [x, y, s] of [[14, 24, -1], [26, 14, 1], [38, 32, 1], [20, 44, -1], [26, 50, 1]]) leaf5(g, [[x, y], [x + s * 6, y - 5], [x + s * 13, y - 2], [x + s * 6, y + 2]]); });
const teaHouse = prop5.bind(null, 96, 84, g => { form(g, P5([[16, 42], [80, 42], [80, 81], [16, 81]]), ['#fffaec', '#ffe8cc', '#ecc0ac'], '#641c44', { cuts: [-0.4, 0.5] }); for (const x of [16, 30, 64, 78]) g.rect(x, 42, 3, 39, '#94485c'); g.rect(16, 64, 64, 2, '#94485c'); form(g, P5([[0, 42], [8, 40], [22, 26], [74, 26], [88, 40], [96, 42], [90, 47], [6, 47]]), ['#8cb8c8', '#4c84a4', '#3c5484'], '#24305c', { cuts: [-0.3, 0.3], on: q => { for (let x = 10; x < 92; x += 6) q.line(x, 47, 48 + (x - 48) * 0.6, 26, '#3c5484'); } }); form(g, P5([[18, 24], [32, 8], [64, 8], [78, 24], [84, 25], [78, 30], [18, 30], [12, 25]]), ['#8cb8c8', '#4c84a4', '#3c5484'], '#24305c', { cuts: [-0.3, 0.3] }); g.rect(46, 2, 4, 8, '#ffd257'); door5(g, 48, 80, 10, 24); for (const x of [25, 71]) { form(g, R5(x, 55, 5, 6, 2.4), ['#ffd0b0', '#ff7c64', '#d04460'], '#641c44', { cuts: [-0.2, 0.5] }); } });
const turret = prop5.bind(null, 44, 92, g => { form(g, P5([[10, 38], [34, 38], [36, 91], [8, 91]]), ['#f0f0ff', '#b8bcec', '#8084cc', '#585098'], '#28245c', { cuts: [-0.4, 0.2, 0.75], on: q => { for (let y = 44; y < 92; y += 8) { q.rect(6, y, 34, 1, '#8c90d4'); for (let x = 8 + (y >> 3 & 1) * 5; x < 38; x += 10) q.rect(x, y, 1, 8, '#8c90d4'); } } }); form(g, P5([[6, 32], [38, 32], [38, 40], [6, 40]]), ['#f0f0ff', '#b8bcec', '#8084cc'], '#28245c', { cuts: [-0.2, 0.5] }); form(g, P5([[22, 6], [42, 34], [2, 34]]), ['#b4a0fc', '#7860dc', '#54389c', '#402470'], '#28185c', { cuts: [-0.3, 0.3, 0.8] }); g.line(22, 0, 22, 8, '#28185c', 1); form(g, P5([[23, 0], [36, 3], [23, 7]]), ['#fff0a0', '#ffc850'], '#97502f'); glow5(g, 18, 50, 8, 11); });
const crystal = prop5.bind(null, 50, 56, g => { for (const [x, y, w, h, t] of [[10, 22, 10, 32, -4], [38, 18, 10, 36, 4], [24, 2, 13, 52, 0]]) form(g, P5([[x + t, y], [x + w * 0.5 + t * 0.5, y + h * 0.22], [x + w * 0.45, y + h], [x - w * 0.45, y + h], [x - w * 0.5 + t * 0.5, y + h * 0.25]]), ['#f4ffff', '#a0f0f0', '#58b4dc', '#5c6cc8'], '#24407c', { cuts: [-0.3, 0.2, 0.7], on: q => q.line(x + t, y + 2, x, y + h, '#d8fcff', 1) }); });
const rod = prop5.bind(null, 34, 84, g => { form(g, P5([[15, 20], [19, 20], [20, 72], [27, 83], [7, 83], [14, 72]]), ['#fff0a0', '#ecb050', '#a86450'], '#54283c', { cuts: [-0.2, 0.4] }); form(g, R5(17, 18, 7, 7, 2), ['#ffffff', '#b8f4ff', '#60b8ec'], '#24407c', { cuts: [-0.3, 0.3] }); form(g, P5([[21, 1], [12, 9], [16, 9], [11, 17], [23, 7], [18, 7]]), ['#fffbc0', '#ffdc4c'], '#a0482c', { cuts: [0.2] }); for (const y of [36, 50, 62]) g.rect(12, y, 11, 2, '#54283c').rect(12, y, 11, 1, '#ffd868'); });
const keepDoor = prop5.bind(null, 96, 88, g => { for (const x of [14, 82]) { form(g, P5([[x - 11, 34], [x + 11, 34], [x + 12, 87], [x - 12, 87]]), ['#f0f0ff', '#b8bcec', '#8084cc', '#585098'], '#28245c', { cuts: [-0.4, 0.2, 0.8] }); form(g, P5([[x, 4], [x + 14, 36], [x - 14, 36]]), ['#b4a0fc', '#7860dc', '#54389c'], '#28185c', { cuts: [-0.2, 0.4] }); glow5(g, x - 3, 48, 7, 9); g.rect(x, 0, 1, 6, '#ffd257').ell(x + 0.5, 2, 2, 2, '#ffd257'); } form(g, P5([[26, 30], [32, 30], [32, 25], [40, 25], [40, 30], [44, 30], [44, 25], [52, 25], [52, 30], [56, 30], [56, 25], [64, 25], [64, 30], [70, 30], [70, 87], [26, 87]]), ['#e4e4ff', '#a8acE4', '#7478c0', '#504890'].map(c => c.toLowerCase()), '#28245c', { cuts: [-0.4, 0.25, 0.8] }); door5(g, 48, 86, 12, 34, ['#8c78e0', '#5c48b0', '#3c2c7c']); g.poly(starP(48, 41, 7, 3.4), '#ffd868').poly(starP(48, 40.4, 4, 2), '#fff6b8'); });

const hillHouse = prop5.bind(null, 74, 60, g => {
  form(g, C5([[2, 52], [4, 30], [18, 13], [37, 8], [56, 13], [70, 30], [72, 52], [37, 55]]), ['#dcee80', '#98d070', '#54ac7c', '#38848c'], '#23606a', { cuts: [-0.62, 0, 0.56], seed: 2 });
  form(g, C5([[20, 54], [20, 35], [27, 24], [37, 21], [47, 24], [54, 35], [54, 54], [37, 55]]), ['#ffe890', '#ffc458', '#ee8c4c'], '#8e4638', { cuts: [-0.3, 0.5] }); form(g, C5([[24, 54], [24, 36], [30, 28], [37, 26], [44, 28], [50, 36], [50, 54], [37, 55]]), ['#f0a070', '#d06c58', '#a04864'], '#70304c', { cuts: [-0.4, 0.35] });
  g.rect(32, 29, 1, 25, '#8e3f58').rect(42, 29, 1, 25, '#8e3f58').ell(37.5, 36.5, 5, 5, '#8e4638').ell(37.5, 36.5, 4, 4, '#fff0a8').rect(37, 32, 1, 9, '#8e4638').rect(33, 36, 9, 1, '#8e4638').rect(45, 44, 2, 2, '#ffd257');
  bloom5(g, 12, 36, '#fff2e4', '#f0a8b8'); bloom5(g, 61, 28, '#ffa8bc', '#e0608c'); leaf5(g, [[37, 11], [42, 4], [49, 4], [46, 11]]); leaf5(g, [[37, 11], [32, 4], [25, 5], [29, 11]]);
});

const SCENES = [
  () => ({ stones: [['#fffaf0', '#f6ead8', '#dcc4e0'], '#a290bc', '#6cacb4'], tuft: ['#3f9c7c', '#5cb474'], dabs: [['#ffffff'], ['#ffc4d4']], wall: [toad5(['#ffd0b4', '#f894a4', '#d46098', '#9c50a4']), toad5(['#d0e0ff', '#a0a8f4', '#7c74d8', '#6450b0']), bush5(44)], start: hillHouse() }),
  () => ({ stones: [['#fffdf4', '#ffe8d4', '#f4c0b4'], '#b87c7c', '#d89484'], tuft: ['#5ca87c', '#8ccc74'], dabs: [['#ff8c80', '#ffd0a8'], ['#ffffff', '#f4a8c0']], wall: [palmTree(), parasol(), surf(), palmTree()], start: tiki() }),
  () => ({ stones: [['#f4f0ff', '#d8d0fc', '#a8a0e0'], '#5c58a8', '#5c60b0'], tuft: ['#5c5cb8', '#7c70d0'], dabs: [['#ffe890', '#ffffff'], ['#f8b8e0', '#fff0a0']], wall: [lamp(), spook(), pumpkin(), spook()], start: witchHouse() }),
  () => ({ stones: [['#ffffff', '#d8f4fc', '#a8d0f4'], '#6c88d0', '#b0a0dc'], tuft: ['#7cccd0', '#a0e4dc'], dabs: [['#8ce0f0', '#ffffff'], ['#ff9cbc', '#ffffff']], wall: [snowPine(), coneTree(), cane(), snowPine()], start: igloo() }),
  () => ({ stones: [['#fff8e8', '#ecd8cc', '#c4a0ac'], '#805468', '#b07470'], tuft: ['#88a058', '#b4c468'], dabs: [['#ec6048', '#ffc468'], ['#ffa04c', '#fff0a0']], wall: [mapleTree(), paperLamp(), bamboo(), mapleTree()], start: teaHouse() }),
  () => ({ stones: [['#fffbe0', '#ffe8a0', '#f0b868'], '#8c6068', '#6468a8'], tuft: ['#5c8cc0', '#84c0dc'], dabs: [['#fff0a0', '#ffffff'], ['#a0f0f0', '#ffffff']], wall: [turret(), crystal(), rod(), turret()], start: keepDoor() }),
];
const _decor = [];
function decorOf(n) {
  if (_decor[n]) return _decor[n]; const s = SCENES[n](), W = '#ffd890'; [[[0, [[37, 37]]]], [[0, [[22, 61], [63, 61]]]], [[0, [[28, 66], [60, 66]], 1], [1, [[17, 21]], 2], [3, [[21, 24]]]], [[0, [[42, 48]]]], [[0, [[25, 55], [71, 55]]], [2, [[20, 23], [38, 27]], 2]], [[0, [[14, 52], [82, 52]]], [1, [[22, 55]]], [2, [[24, 28]], 1, '#9cf0ff'], [3, [[17, 18]], 1, '#b8ecff'], [4, [[22, 55]]]]][n].forEach(([i, at, big = 1, c = W]) => { (i ? s.wall[i - 1] : s.start).glow = at.map(([x, y]) => [x, y, 46 + big * 14, c]); }); const t = LOOKS[n], gate = gate5(t.gate).canvas(); gate.art = true;
  // what lies beyond: a wide soft pattern that wraps around
  const b = new Buf(560, 420), list = [], [base, ...K] = t.sky; if (t.waves) b.d.fill(u32(base)); // elsewhere the painted backdrop shows between the clouds
 
  if (t.waves) for (let i = 0; i < 260; i++) { const x = Math.floor(hash(i, 1) * 560), y = Math.floor(hash(i, 2) * 420), w = 8 + Math.floor(hash(i, 3) * 26), c = u32(K[1 + i % 4]); b.rect(x, y, w, 2, c, 1); b.rect(x + 3, y - 1, w - 8, 1, c, 1); b.rect(x + w, y + 1, 4, 1, c, 1); }
  else { for (let i = 0; i < 26; i++) { const x = hash(i, 1) * 560, y = hash(i, 2) * 420, r = 16 + hash(i, 3) * 16; for (let j = -2; j < 3; j++) list.push([x + j * r * 0.85, y - (2 - Math.abs(j)) * r * 0.3, r * (1 - Math.abs(j) * 0.22)]); } puffs(b, list, PUFF_SKY, K, true); }
  for (let i = 0; i < (t.stars ? 120 : 40); i++) { const x = Math.floor(hash(i, 5) * 560), y = Math.floor(hash(i, 6) * 420), c = u32(K[4]); b.put(x, y, c); if (i % 4 === 0) { b.put(x + 1, y, c, 1); b.put(x - 1, y, c, 1); b.put(x, y + 1, c, 1); b.put(x, y - 1, c, 1); } }
  return _decor[n] = { stones: [10, 11, 12].map(r => stone5(r, ...s.stones)), tuft: tuft5(...s.tuft), dabs: s.dabs.map(d => dab5(...d)), wall: s.wall, start: s.start, gateC: gate, sky: b.done() };
}

// darken whatever is already painted, once, however many of the shadow's blobs overlap there
function sunShade(b, list, a) {
  const w = b.w, done = new Uint8Array(w * b.h), seen = new Map(), dark = c => { let v = seen.get(c); if (v === undefined) { const q = (s, t) => Math.round((c >> s & 255) * (1 - a) + t * a); seen.set(c, v = (255 << 24 | q(16, 104) << 16 | q(8, 36) << 8 | q(0, 48)) >>> 0); } return v; };
  for (const [cx, cy, r] of list) for (let y = Math.max(0, Math.ceil(cy - r * 0.8)), ry = r * 0.8; y <= cy + ry && y < b.h; y++) { const h = r * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)), x1 = Math.min(w, Math.round(cx + h)); for (let x = Math.max(0, Math.round(cx - h)); x < x1; x++) { const i = y * w + x; if (!done[i] && b.d[i]) { done[i] = 1; b.d[i] = dark(b.d[i]); } } }
}
// --- foliage: clumps of overlapping leaves, bright at the crown and sinking into cool shade, with ragged edges -------------
// one leaf, pointing any of 16 ways: 1 is the leaf, 2 its lit edge, 3 the shade it throws on the leaves below
const _leafs = {};
function leafMask(len, wid, round, dir) {
  const key = [len, wid, round, dir].join(); if (_leafs[key]) return _leafs[key]; const a = dir * TAU / 16, ux = Math.cos(a), uy = Math.sin(a), R = len + 1, n = R * 2 + 1, m = new Uint8Array(n * n), on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && m[y * n + x] === 1;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - R, dy = y - R, t = (dx * ux + dy * uy) / len + 0.5, s = Math.abs(dy * ux - dx * uy), w = round ? Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2)) : t < 0.4 ? 0.55 + t * 1.12 : (1 - t) / 0.6; if (t >= 0 && t <= 1 && s <= w * wid / 2 + 0.25) m[y * n + x] = 1; }
  const out = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (on(x, y)) out.push([x - R, y - R, (!on(x - 1, y) || !on(x, y - 1)) && !(on(x - 1, y) && on(x, y - 1)) && dir % 16 !== 99 && !on(x - 1, y - 1) ? 2 : 1]); else if (on(x, y - 1) || on(x - 1, y - 1)) out.push([x - R, y - R, 3]);
  return _leafs[key] = out.sort((p, q) => q[2] - p[2]);
}
// list: [x, y, r] from the back to the front. tones run deep to light. o: len, wid and round shape the leaf; trim dresses each clump
function* leafSteps(b, list, tones, o) {
  const T = tones.map(u32), edge = u32(mix(tones[0], '#1c1444', 0.42)), under = u32(mix(tones[0], '#2c2060', 0.18)), hi = u32(mix(tones[4], '#ffffff', 0.4)), { len = 8, wid = 5, round = 0, trim } = o; let n = 0;
  list = list.filter(q => q[2] > 4).sort((p, q) => p[1] - q[1]);
  const put = (x, y, dir, shape, f, s) => { for (const [dx, dy, k] of shape(dir)) { const c = k === 1 ? f : k === 3 ? s : f === T[4] ? hi : f; if (c) b.put(x + dx, y + dy, c); } }, leaf = d => leafMask(len, wid, round, d), way = a => ((Math.round(a / TAU * 16) % 16) + 16) % 16;
  for (const [x, y, r] of list) { // first a ragged dark rim round the whole bush, so the clumps inside it melt together
    const k = Math.max(9, Math.round(r * 1.15)); b.ell(x, y, r, r * 0.86, edge); for (let i = 0; i < k; i++) { const a = (i + hash(Math.round(x), i, 3) * 0.7) * TAU / k, X = Math.round(x + Math.cos(a) * (r - 1.5)), Y = Math.round(y + Math.sin(a) * (r * 0.86 - 1.5)); for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(X + ox, Y + oy, way(a + 0.2), leaf, edge, 0); } if (++n % 6 === 0) yield;
  }
  for (const [x, y, r] of list) {
    const hx = x - r * 0.16, hy = y - r * 0.36, sx = Math.round(x); b.ell(x, y, r - 1, (r - 1) * 0.86, under);
    for (let q = r; q > -2; q -= round ? 4 : 3.4) { // rings of leaves from the rim inwards, each lying over the one outside it, like petals
      const e = Math.max(0, q), k = Math.max(1, Math.round(e * TAU * 0.93 / (wid + 0.6))), turn = hash(sx, Math.round(q), 5) * TAU;
      for (let i = 0; i < k; i++) {
        const h = hash(sx + i, Math.round(q * 3), Math.round(y)), a = turn + (i + (h - 0.5) * 0.6) * TAU / k, f = e / r, cx = hx + (x - hx) * f, cy = hy + (y - hy) * f, X = Math.round(cx + Math.cos(a) * (e - 1.5)), Y = Math.round(cy + Math.sin(a) * (e - 1.5) * 0.86);
        const u = (X - x) / r, v = (Y - y) / r, glow = 4.1 - Math.hypot(u + 0.2, (v + 0.42) * 1.05) * 2.75 - Math.max(0, v) * 0.7 + (h - 0.5) * 1.15, t = Math.max(0, Math.min(4, Math.round(glow))); put(X, Y, way(Math.atan2(Math.sin(a) + 0.35, Math.cos(a))), leaf, T[t], T[Math.max(0, t - 1)] === T[t] ? under : T[Math.max(0, t - 1)]);
      }
    }
    if (trim) for (let i = 0, m = Math.round(r / 6); i < m; i++) { // flowers or berries, mostly on the sunny side
      const h = hash(sx, i, 21); if (h > trim.much) continue; const a = hash(sx, i, 22) * TAU, d = Math.sqrt(hash(sx, i, 23)) * r * 0.68, X = Math.round(x - r * 0.08 + Math.cos(a) * d), Y = Math.round(y - r * 0.2 + Math.sin(a) * d * 0.75), c = u32(trim.c[i % trim.c.length]), dk = u32(trim.dark);
      if (trim.kind === 'berry') { b.rect(X - 1, Y - 2, 3, 5, dk); b.rect(X - 2, Y - 1, 5, 3, dk); b.rect(X - 1, Y - 1, 3, 3, c); b.put(X - 1, Y - 1, u32('#ffffff')); }
      else { b.rect(X - 1, Y + 3, 3, 1, dk); b.rect(X + 2, Y + 2, 2, 1, dk); b.rect(X - 1, Y - 2, 3, 5, c); b.rect(X - 2, Y - 1, 5, 3, c); if (trim.kind === 'star') { b.put(X, Y - 3, c); b.put(X, Y + 3, c); b.put(X - 3, Y, c); b.put(X + 3, Y, c); } b.rect(X, Y, 1, 1, u32(trim.eye)); b.put(X - 1, Y - 1, u32('#ffffff')); }
    }
    if (++n % 2 === 0) yield;
  }
}
// grass growing up round the foot of a bush, so it belongs to the ground
function skirt(b, list, ground) { for (const [x, y, r] of list) for (let i = 0, m = Math.round(r * 0.9); i < m; i++) { const a = Math.PI * (0.02 + 0.96 * (i + hash(Math.round(x), i, 31)) / m), X = Math.round(x + Math.cos(a) * (r + 1)), Y = Math.round(y + Math.sin(a) * (r * 0.86 + 1.5)), h = hash(Math.round(x), i, 32); if (h < 0.3) continue; const c = ground[h > 0.75 ? 1 : 0], s = Math.cos(a) > 0 ? 1 : -1; b.put(X, Y, c); b.put(X, Y + 1, c); b.put(X + s, Y - 1, c); if (h > 0.6) b.put(X + s * 2, Y - 2, c); } }
// how each floor's plants grow: garden leaves, island blossom, moonlit fern, snow blossom, autumn, storm bloom
const PLANTS = [
  { inner: { len: 9, wid: 5, trim: { kind: 'flower', c: ['#ffffff', '#ffc4dc'], eye: '#ffd257', dark: '#2e7c74', much: 0.55 } } },
  { wall: { len: 11, wid: 5 }, inner: { len: 7, wid: 6, round: 1, trim: { kind: 'flower', c: ['#fff8e8', '#ffe890'], eye: '#f48c54', dark: '#b04878', much: 0.5 } } },
  { wall: { len: 9, wid: 5 }, back: { len: 9, wid: 5 }, inner: { len: 11, wid: 4, trim: { kind: 'star', c: ['#ffe890', '#fff8d0'], eye: '#ffffff', dark: '#48308c', much: 0.45 } } },
  { inner: { len: 7, wid: 6, round: 1, trim: { kind: 'berry', c: ['#ffffff', '#b4ecff'], dark: '#c8588c', much: 0.4 } } },
  { wall: { len: 9, wid: 7 }, back: { len: 9, wid: 7 }, inner: { len: 8, wid: 6, trim: { kind: 'berry', c: ['#fc7c5c', '#ffb454'], dark: '#2c5c50', much: 0.6 } } },
  { inner: { len: 10, wid: 5, trim: { kind: 'star', c: ['#c8f4ff', '#fff4a0'], eye: '#ffffff', dark: '#1c4068', much: 0.45 } } },
];

// --- tiles: six kinds of paving, each worked out once as a repeating pattern. Whole stones come and go, so paths have ragged, natural edges ---
// face: three near shades, so no two neighbours look quite alike. lit and low: upper-left and lower-right edges. gap: what lies between. all: paved wall to wall, or only paths and a square in the middle
const PAVE = [
  { how: 'flag', size: [26, 21], face: ['#ece6e8', '#dcd6e4', '#ccc6de'], lit: '#fffcf4', low: '#a8a0cc', gap: '#68ac84' },
  { how: 'slab', size: [30, 26], face: ['#fce4bc', '#f8d6a8', '#f2c698'], lit: '#fff6dc', low: '#dca084', gap: '#cc8c74' },
  { how: 'flag', size: [17, 14], face: ['#a8a0e8', '#968edc', '#867ed0'], lit: '#bcb4f4', low: '#7068bc', gap: '#5c54a8', all: 1 },
  { how: 'slab', size: [24, 20], face: ['#fffafc', '#fce4ee', '#e4ecfc'], lit: '#ffffff', low: '#dcc4e4', gap: '#c8b4e0', check: 1 },
  { how: 'bone', size: [10, 10], face: ['#f8c490', '#eeae7c', '#e49c70'], lit: '#fcd4a4', low: '#d48c6c', gap: '#bc7460', all: 1 },
  { how: 'brick', size: [30, 15], face: ['#b0b4e4', '#a0a4da', '#9094ce'], lit: '#c8ccf4', low: '#787cbc', gap: '#6460a4', all: 1 },
];
function pavePattern(look) { // per pixel: 0 gap, 1 to 3 face, 4 lit, 5 low, and how far it is to the middle of its stone
  const T = PAVE[look]; if (T.t) return T; const [w, h] = T.size, W = w * (T.how === 'bone' ? 24 : 8), H = h * (T.how === 'bone' ? 24 : 10), n = W * H, id = new Int32Array(n), dx = new Int16Array(n), dy = new Int16Array(n), gap = new Float32Array(n), mod = (a, b) => ((a % b) + b) % b;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; let cx, cy, e, q;
    if (T.how === 'flag') { // rounded stones of uneven shape
      let a = 1e9, b = 1e9; const gx = Math.floor(x / w), gy = Math.floor(y / h); for (let v = gy - 2; v <= gy + 2; v++) for (let u = gx - 2; u <= gx + 2; u++) { const U = mod(u, 8), V = mod(v, 10), X = (u + 0.5 + (hash(U, V, 51) - 0.5) * 0.66 + (V % 2) * 0.5 - 0.25) * w, Y = (v + 0.5 + (hash(U, V, 52) - 0.5) * 0.6) * h, d = Math.hypot(x - X, (y - Y) * w / h); if (d < a) { b = a; a = d; cx = X; cy = Y; q = V * 8 + U; } else if (d < b) b = d; } e = (b - a) * 0.55;
    } else if (T.how === 'bone') { // herringbone, three long
      const a = Math.floor(x / w), b = Math.floor(y / h), m = mod(a - b, 6), flat = m < 3, x0 = flat ? (a - m) * w : a * w, y0 = flat ? b * h : (b - (5 - m)) * h, lw = flat ? w * 3 : w, lh = flat ? h : h * 3; cx = x0 + lw / 2; cy = y0 + lh / 2; e = Math.min(x - x0, x0 + lw - 1 - x, y - y0, y0 + lh - 1 - y) + (x === x0 || y === y0 ? 0 : 1); q = mod(flat ? a - m : a, 24) * 31 + mod(flat ? b : b - 5 + m, 24) * 2 + (flat ? 1 : 0);
    } else { // courses of slabs or bricks; some bricks run together, some split
      const r = Math.floor(y / h), shift = T.how === 'brick' ? (r % 2) * (w >> 1) + (r % 5) * 4 : 0, X = mod(x - shift, W); let a = Math.floor(X / w), x0 = a * w, lw = w; if (T.how === 'brick') { const p = a >> 1, z = hash(p, r, 53), cut = Math.round(w * (0.7 + z * 0.8)); a = X - p * 2 * w < cut ? p * 2 : p * 2 + 1; x0 = p * 2 * w + (a % 2 ? cut : 0); lw = a % 2 ? w * 2 - cut : cut; }
      const lx = X - x0, ly = y - r * h; cx = x + x0 + lw / 2 - X; cy = r * h + h / 2; e = Math.min(lx, lw - lx, ly, h - ly); const kx = Math.min(lx, lw - lx), ky = Math.min(ly, h - ly); if (kx + ky < 4) e = 0; q = r * 16 + a;
    }
    id[i] = q; dx[i] = Math.round(cx - x); dy[i] = Math.round(cy - y); gap[i] = e;
  }
  T.W = W; T.H = H; T.id = id; T.dx = dx; T.dy = dy; T.t = new Uint8Array(n); const r = T.how === 'flag' ? 1.1 : 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // edges catch the light from the upper left
    const i = y * W + x; if (gap[i] < r) continue; const side = (a, b) => { const j = mod(y + b, H) * W + mod(x + a, W); return gap[j] < r || id[j] !== id[i]; }, z = id[i], f = T.check ? ((z >> 4) + z) % 2 ? 2 + (hash(z, 1, 54) > 0.7 ? 1 : 0) : 1 : 1 + Math.floor(hash(z, 1, 54) * 3);
    T.t[i] = side(-1, 0) || side(0, -1) ? 4 : side(1, 0) || side(0, 1) || side(0, 2) ? 5 : hash(x, y, 55) > 0.988 ? 5 : f;
  }
  for (let s = 0; s < 14; s++) { let x = Math.floor(hash(s, 1, 56) * W), y = Math.floor(hash(s, 2, 56) * H); for (let j = 0; j < 9; j++) { const i = mod(y, H) * W + mod(x, W); if (T.t[i]) T.t[i] = 5; const v = hash(s, j, 57); x += v < 0.6 ? 1 : 0; y += v > 0.35 ? 1 : 0; } } // a few hairline cracks
  const th = LOOKS[look]; T.c = [0, 1, 2, 3, 4].map(k => [T.gap, ...T.face, T.lit, T.low].map(c => u32(mix(c, k === 0 ? '#fffbe0' : th.ground[4], [0.12, 0, 0.16, 0.3, 0.44][k])))); return T;
}
// bare ground between the stones: blades of grass, ripples in sand, or glints in snow. 1 is a tone lighter, 2 a tone darker
const _wild = {};
function wildPattern(look) {
  if (_wild[look]) return _wild[look]; const N = 256, t = new Uint8Array(N * N), put = (x, y, c) => { t[((y % N) + N) % N * N + ((x % N) + N) % N] = c; }, thick = (x, y) => Math.sin(x * TAU / N * 2 + 1) + Math.sin(y * TAU / N * 3 + x * TAU / N) + Math.sin((x + y) * TAU / N * 2);
  if (look === 1) for (let i = 0; i < 120; i++) { const x = Math.floor(hash(i, 1, 61) * N), y = Math.floor(hash(i, 2, 61) * N), l = 10 + hash(i, 3, 61) * 22; for (let j = 0; j < l; j++) { const q = Math.round(Math.sin(j * 0.3 + i) * 1.4); put(x + j, y + q, 2); put(x + j, y + q + 1, 1); } }
  else if (look === 3) for (let i = 0; i < 260; i++) { const x = Math.floor(hash(i, 1, 61) * N), y = Math.floor(hash(i, 2, 61) * N); if (i % 5) put(x, y, 1); else for (let j = 0; j < 12; j++) put(x + j, y + Math.round(Math.sin(j / 11 * Math.PI) * -1.6), 2); }
  else for (let i = 0; i < 2300; i++) { const x = Math.floor(hash(i, 1, 61) * N), y = Math.floor(hash(i, 2, 61) * N), q = thick(x, y); if (q < 0.1 && hash(i, 3, 61) > 0.16) continue; const c = hash(i, 4, 61) < 0.42 ? 1 : 2, s = hash(i, 5, 61) < 0.5 ? 1 : -1; put(x, y, c); put(x, y - 1, c); put(x + s, y - 2, c); put(x + s, y - 3, c); if (q > 1) { put(x - s * 2, y, c); put(x - s * 2, y - 1, c); put(x - s * 3, y - 2, c); } }
  return _wild[look] = t;
}
// is the stone whose middle is here laid, or has the ground taken over?
function pavedAt(T, o, isRoom, x, y) {
  const n = hash(Math.round(x), Math.round(y), 58); if (!isRoom) return (o.w > o.h ? Math.abs(y - (o.y + o.h / 2) * TS) : Math.abs(x - (o.x + o.w / 2) * TS)) < 17 + n * 11;
  const X = (o.mx + 0.5) * TS, Y = (o.my + 0.5) * TS, ax = Math.abs(x - X), ay = Math.abs(y - Y), edge = Math.min(x - o.x * TS, (o.x + o.w) * TS - x, y - o.y * TS, (o.y + o.h) * TS - y); for (let i = 1; i < o.doors.length; i += 3) { const [dx, dy, v] = o.doors[i]; if (v ? ax < 15 + n * 10 && (dy * TS - Y) * (y - Y) > 0 : ay < 15 + n * 10 && (dx * TS - X) * (x - X) > 0) return true; }
  if (T.all) return edge > 12 + n * 20 && Math.sin(x * 0.021 + o.id) + Math.sin(y * 0.027 + o.id * 2) + Math.sin((x + y) * 0.013) < 1.75 + n * 0.5;
  return (ax / (o.w * TS * 0.27)) ** 4 + (ay / (o.h * TS * 0.27)) ** 4 < 0.75 + n * 0.6;
}

// --- painting one room or hallway, plus the wall around it ------------------------------------------------------
function* paintSteps(L, o, isRoom) { // every "yield" is a place where the painting may pause until the next frame
  const A = artA(), Q = decorOf(L.look), th = LOOKS[L.look], G5 = th.g, D = 1 / artK(), P = 3, x0 = o.x - P, y0 = o.y - P - 1, b = new Buf(Math.ceil((o.w + P * 2) * TS * D), Math.ceil((o.h + P * 2 + 1) * TS * D));
  const T = pavePattern(L.look), wild = wildPattern(L.look);
  const px = wx => (wx - x0 * TS) * D, py = wy => (wy - y0 * TS) * D, m = (x, y) => L.map[y * L.W + x], own = (x, y) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h;
  for (let j = 0; j < b.h; j++) {
    if (j % 12 === 0) yield;
    const wy = y0 * TS + (j + 0.5) / D, ty = Math.floor(wy / TS); if (ty < o.y || ty >= o.y + o.h) continue;
    const row = Math.floor(wy * D / 3), jit = (hash(row, 7) - 0.5) * 24, wa = Math.round(wy * D), py0 = (wa % T.H + T.H) % T.H * T.W, wy0 = (wa & 255) << 8;
    for (let i = 0; i < b.w; i++) {
      const wx = x0 * TS + (i + 0.5) / D, tx = Math.floor(wx / TS); if (tx < o.x || tx >= o.x + o.w) continue;
      const u = wx + jit, v = row * 3 / D, d = isRoom ? Math.min(u / TS - o.x, o.x + o.w - u / TS, (v / TS - o.y) * 1.15, (o.y + o.h - v / TS) * 1.15) : 0.8;
      const s = 1.2 - d * 0.19 + Math.sin(u * 0.045 + v * 0.05) * 0.12 + Math.sin(u * 0.021 - v * 0.08 + 2) * 0.13; let k = s < 0.12 ? 0 : s < 0.48 ? 1 : s < 0.82 ? 2 : s < 1.16 ? 3 : 4;
      const xa = Math.round(wx * D), z = py0 + (xa % T.W + T.W) % T.W; if (pavedAt(T, o, isRoom, (xa + T.dx[z]) / D, (wa + T.dy[z]) / D)) { b.d[j * b.w + i] = T.c[k][T.t[z]]; continue; } const g = wild[wy0 + (xa & 255)]; if (g) k = g === 1 ? Math.max(0, k - 1) : Math.min(4, k + 1);
      b.d[j * b.w + i] = G5[k];
    }
  }
  yield;
  // loose brush strokes, grass and tiny flowers
  for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) {
    const h = hash(x, y, 3), X = Math.round(px((x + hash(x, y, 4) * 0.6) * TS)), Y = Math.round(py((y + 0.2 + hash(x, y, 5) * 0.5) * TS)); if (m(x, y) !== 1) continue;
    const bare = G5.indexOf(b.d[Y * b.w + X]); if (bare < 0 && h < 0.985) continue;
    if (h < 0.1) { const k = bare, n = G5[k > 0 && h < 0.08 ? k - 1 : Math.min(4, k + 1)], l = 6 + Math.floor(h * 60); for (let i = 0; i <= l; i++) for (let j = 0; j < 2; j++) { const at = (Y + j) * b.w + X + i + j; if (G5.includes(b.d[at])) b.d[at] = n; } }
    else if (h > 0.955) b.stamp(Q.tuft, X, Y); else if (h > 0.93) b.stamp(Q.dabs[h > 0.942 ? 1 : 0], X, Y);
  }
  yield;
  // walls: a big soft bank round the edge, smaller clumps in the middle
  const back = [], front = [], inner = [], shade = [], cast = [], f = (x, y) => m(x, y) === 1;
  for (let y = o.y - 1; y <= o.y + o.h; y++) for (let x = o.x - 1; x <= o.x + o.w; x++) {
    if (m(x, y) !== 2) continue; const r = (10 + hash(x, y, 8) * 6.5) * D, ox = (hash(x, y, 9) - 0.5) * 7, oy = (hash(x, y, 10) - 0.5) * 7, X = px((x + 0.5) * TS + ox), Y = py((y + 0.5) * TS + oy);
    if (isRoom && own(x, y)) { inner.push([X, Y - 1, r * 0.9]); const q = MOODS[L.look].sun; for (const t of [10, 20, 30]) cast.push([X + q[0] * t * D, Y + (4 + q[1] * t) * D, r * 0.92]); continue; }
    const top = y < o.y, bot = y >= o.y + o.h, sx = x < o.x ? -1 : x >= o.x + o.w ? 1 : 0, sy = top ? -1 : bot ? 1 : 0; front.push([X + sx * 1.5 * D, Y + (top ? -3 : bot ? -2.5 : 0) * D, Math.max(r, 12.5 * D)]); if (top) shade.push([X + 5 * D, Y + 8 * D, r]); if (sx < 0) cast.push([X + MOODS[L.look].sun[0] * 26 * D, Y + 6 * D, r]); // the sun stands high on the left, so the top and left walls shade the floor
   
    back.push([X + sx * 15 * D, Y + sy * 15 * D, r * (1 + hash(x, y, 11) * 0.3)]);
  }
  const grow = PLANTS[L.look]; if (grow.back) yield* leafSteps(b, back, [th.back[0], ...th.back], grow.back); else yield* puffSteps(b, back, PUFF_BACK, th.back); for (const [x, y, r] of shade) b.ell(x, y, r, r * 0.8, G5[4]); yield; sunShade(b, cast, MOODS[L.look].sun[2]); if (grow.wall) yield* leafSteps(b, front, th.wall, grow.wall); else yield* puffSteps(b, front, PUFF, th.wall); skirt(b, inner, [G5[4], G5[3]]); yield* leafSteps(b, inner, th.inner, grow.inner);
  yield;
  // things growing along the back wall
  o.glows = [];
  if (isRoom) {
    const set = (q, tx) => { let h = q.h; while (h && !q.d.slice((h - 1) * q.w, h * q.w).some(Boolean)) h--; b.stamp(q, px(tx * TS) - q.w / 2, py(o.y * TS) - h + 3); for (const [gx, gy, r, c] of q.glow || []) o.glows.push([tx * TS + (gx - q.w / 2) / D, o.y * TS + (gy - h + 3) / D, r, c, o.glows.length]); }, open = o.doors.some(d => d[2] && d[1] < o.y);
    if (o.type === 'start' && !open) set(Q.start, o.mx + 0.5);
    for (let x = o.x + 2; x < o.x + o.w - 2; x += 5) { const h = hash(x, o.y, 12); if (Math.abs(x - o.mx) < 5 && (open || o.type === 'start')) continue; const q = Q.wall[Math.floor(h / 0.75 * Q.wall.length)]; if (q) set(q, x); }
  }
  yield; return { c: b.done(), x: x0 * TS, y: y0 * TS, a: A };
}
// rooms and halls are painted a few thousandths of a second at a time, nearest first, so a new floor never stutters
const finish = it => { let r; while (!(r = it.next()).done); return r.value; };
const paintPlace = (L, o, isRoom) => finish(paintSteps(L, o, isRoom));
function placeFor(L, o, isRoom) {
  if (o.pic && o.pic.a === artA()) return o.pic;
  o.pic = o.job && o.job.a === artA() ? finish(o.job.it) : paintPlace(L, o, isRoom); o.job = null; return o.pic; // needed this instant: finish what was started
}
function paintAhead(L, ms) {
  const end = performance.now() + ms, A = artA(), p = G.p;
  while (performance.now() < end) {
    let o = L.painting; if (!o || !o.job || o.job.a !== A) {
      o = null; let best = 1e9; for (const list of [L.halls, L.rooms]) for (const q of list) { if (q.pic && q.pic.a === A) continue; const d = Math.hypot(Math.max(q.x * TS - p.x, 0, p.x - (q.x + q.w) * TS), Math.max(q.y * TS - p.y, 0, p.y - (q.y + q.h) * TS)); if (d < best) { best = d; o = q; } }
      if (!o) return false; o.job = { a: A, it: paintSteps(L, o, L.rooms.includes(o)) }; L.painting = o;
    }
    let r; while (!(r = o.job.it.next()).done && performance.now() < end); if (r.done) { o.pic = r.value; o.job = null; L.painting = null; }
  }
  return true;
}
paintFloor = function (map, W, H, floor) { decorOf(floor); const c = newCanvas(1, 1); return { img: c, sky: c, look: floor, beat: 0 }; };
function drawPlaces(L, vx, vy) {
  const k = artK(); drawSkybox(L, vx, vy);
  const put = (o, isRoom, a) => { if (a <= 0) return; const p = placeFor(L, o, isRoom), pw = p.c.width * k, ph = p.c.height * k; if (p.x > vx + VW || p.x + pw < vx || p.y > vy + VH || p.y + ph < vy) return; cx.globalAlpha = a; cx.drawImage(p.c, p.x, p.y, pw, ph); cx.globalAlpha = 1; };
  for (const q of L.halls) put(q, false, 1 - Math.min(q.a.fade, q.b.fade)); for (const r of L.rooms) put(r, true, 1 - r.fade);
  if (!paintAhead(L, 4) && ++L.beat % 4 === 0) drawAhead(); // once the floor is ready, finish any drawings the title screen had no time for
}
