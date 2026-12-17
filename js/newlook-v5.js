'use strict';
// Fifth pass, pixel art again. One pixel grid, hard edges, no blending: every form is painted in three to five flat patches whose hue
// drifts (yellow to coral to magenta), with a one pixel line in a deeper shade of its own colour. Uses rows() from newlook-v2.js.
const M5 = (g, f) => { const m = new Pix(g.w, g.h); f(m); return m; };
const R5 = (cx, cy, rx, ry, p = 2.4) => m => { for (let y = Math.max(0, Math.floor(cy - ry)); y < m.h && y <= cy + ry; y++) { const v = Math.abs((y + 0.5 - cy) / ry) ** p; if (v <= 1) for (let x = Math.max(0, Math.floor(cx - rx)); x < m.w && x <= cx + rx; x++) if (Math.abs((x + 0.5 - cx) / rx) ** p + v <= 1) m.d[y * m.w + x] = 1; } };
const C5 = pts => m => m.curve(pts, 1);

// no stray single pixels: a pixel with fewer than two like neighbours takes the colour around it
function tidy(t, n, x0 = 0, x1 = t.w - 1, y0 = 0, y1 = t.h - 1) {
  const w = t.w, h = t.h, nb = [null, null, null, null];
  while (n--) {
    const s = t.d.slice();
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x0; x <= x1; x++, i++) {
      const c = s[i]; if (!c) continue;
      const a = x + 1 < w ? s[i + 1] : null, b = x ? s[i - 1] : null, d = y + 1 < h ? s[i + w] : null, e = y ? s[i - w] : null;
      if ((a === c) + (b === c) + (d === c) + (e === c) > 1) continue;
      let best = null, most = 0; nb[0] = a; nb[1] = b; nb[2] = d; nb[3] = e;
      for (const k of nb) if (k) { const m = (a === k) + (b === k) + (d === k) + (e === k); if (m > most) { most = m; best = k; } }
      if (best) t.d[i] = best;
    }
  }
}

// paint one form: ramp runs light to deep, cuts say where each patch ends, light falls from the upper left
function form(g, shape, ramp, line, o = {}) {
  const m = M5(g, shape), t = new Pix(g.w, g.h), W = g.w, H = g.h, M = m.d, D = t.d; let x0 = 999, x1 = 0, y0 = 999, y1 = 0;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (M[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, rx = (x1 - x0 + 1) / 2, ry = (y1 - y0 + 1) / 2, cuts = o.cuts || [-0.62, 0.3, 0.74, 1.05], sd = o.seed || 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (M[y * W + x]) {
    const u = (x + 0.5 - cx) / rx * (!!o.flip !== !!form.turned ? -1 : 1), v = (y + 0.5 - cy) / ry, w = (Math.sqrt((u + 0.3) * (u + 0.3) + (v + 0.5) * (v + 0.5)) * 1.25 - 1.05) * 0.72 + (v * 0.82 + u * 0.42) * 0.28 + Math.sin(u * 4.1 + sd) * 0.05 + Math.sin(v * 5.3 - u * 2.2 + sd * 2) * 0.05;
    let i = 0; while (i < ramp.length - 1 && w > cuts[i]) i++; D[y * W + x] = ramp[i];
  }
  if (x1 >= x0) tidy(t, 2, x0, x1, y0, y1);
  if (o.on) o.on(t);
  if (line) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.get(x, y) && (!m.get(x - 1, y) || !m.get(x + 1, y) || !m.get(x, y - 1) || !m.get(x, y + 1))) t.set(x, y, line);
  for (let i = 0; i < t.d.length; i++) if (t.d[i] && m.d[i]) g.d[i] = t.d[i];
  return g;
}

const feet5 = (g, cx, y, gap, ramp, line, w = 4, h = 3) => { for (const s of [-1, 1]) form(g, m => m.rect(Math.round(cx + s * gap - w) + 1, y - Math.round(h * 2) + 1, Math.round(w * 2) - 2, Math.round(h * 2), 1).rect(Math.round(cx + s * gap - w), y - Math.round(h * 2) + 2, Math.round(w * 2), Math.round(h * 2) - 2, 1), ramp, line); };
// face: two 2x3 eyes, blush under their outer edges, a tiny mouth
function look5(g, x1, x2, y, k, cheek, m) {
  g.rect(x1, y, 2, 3, k).rect(x2, y, 2, 3, k).rect(x1 - 4, y + 3, 3, 2, cheek).rect(x2 + 3, y + 3, 3, 2, cheek);
  const c = (x1 + x2 + 1) >> 1;
  if (m === 'w') g.set(c - 2, y + 3, k).set(c - 1, y + 4, k).set(c, y + 3, k).set(c + 1, y + 4, k).set(c + 2, y + 3, k);
  else if (m === '-') g.rect(c - 1, y + 4, 3, 1, k);
  else if (m !== 'none') g.set(c - 1, y + 3, k).set(c, y + 4, k).set(c + 1, y + 3, k);
}
function bloom5(g, x, y, c, d) {
  g.rect(x - 1, y - 3, 3, 2, c).rect(x - 1, y + 2, 3, 2, c).rect(x - 3, y - 1, 2, 3, c).rect(x + 2, y - 1, 2, 3, c).rect(x - 1, y - 1, 3, 3, '#ffc64a');
  g.set(x - 2, y - 2, d).set(x + 2, y - 2, d).set(x - 2, y + 2, d).set(x + 2, y + 2, d).rect(x, y + 3, 2, 1, d).rect(x + 3, y, 1, 2, d).set(x + 1, y + 1, '#f08a3c');
}
const leaf5 = (g, pts, flip) => form(g, C5(pts), ['#c6e65e', '#7cc455', '#36996a'], '#23705f', { flip, cuts: [-0.2, 0.35] });
const mir = (cx, s, pts) => pts.map(([x, y]) => [cx + s * x, y]);

const V5 = {
  carrie: [58, 60, g => {
    const N = '#2d2a78';
    form(g, C5([[16, 26], [42, 26], [47, 35], [46, 41], [50, 47], [46, 51], [39, 53], [19, 53], [12, 51], [8, 47], [12, 41], [11, 35]]), ['#6a56a8', '#473670', '#34285c', '#6e3a78'], '#231a48', { cuts: [-0.4, 0.5, 1.1], on: q => { rows(q, 37, '#7d69bd', '13,13,12,12,11,11'); } });
    form(g, R5(29, 25, 26, 5.6, 2), ['#2e2670', '#453490'], N, { cuts: [0.5], on: q => { for (const [x, y] of [[9, 27], [12, 28], [47, 28], [50, 27]]) q.set(x, y, '#ffe9a8'); } });
    for (const x of [22, 33]) g.rect(x, 50, 3, 4, '#d98f6c');
    feet5(g, 29, 59, 5.5, ['#ff8f78', '#e8486a', '#a82c66'], '#701d4c', 4.5, 3);
    form(g, C5([[21, 42], [37, 42], [42, 51], [37, 53], [29, 54], [21, 53], [16, 51]]), ['#8fb0f4', '#6a74dc', '#8456cc'], N, { cuts: [-0.5, 0.35] });
    for (const s of [-1, 1]) {
      form(g, C5(mir(29, s, [[3, 42], [10, 42], [17, 47], [19, 51], [15, 52], [12, 50], [8, 52], [4, 46]])), ['#a78cf0', '#7a68d8', '#4fb9c0'], N, { cuts: [-0.35, 0.25], flip: s > 0 });
      g.set(29 + s * 12, 47, '#c9f5ea').set(29 + s * 15, 49, '#c9f5ea'); g.rect(s > 0 ? 46 : 9, 49, 4, 4, '#93443f').rect(s > 0 ? 46 : 10, 50, 3, 2, '#ecb07c');
    }
    g.rect(29, 49, 1, 3, '#ffd96a').rect(28, 50, 3, 1, '#ffd96a');
    // the electric knife
    rows(g, 41, '#8ef0f4', '54-55,53-55,53-55,52-54,52-54,51-53,51-53'); rows(g, 41, '#ffffff', '54,53,53,52,52,51'); rows(g, 42, '#45a5d8', '55,55,54,54,53,53'); rows(g, 48, '#ffc64a', '49-53,50-52');
    // face, fringe
    form(g, R5(29, 33, 16.5, 11, 2.15), ['#f8cd94', '#ecb07c', '#dc8c66'], '#93443f', { cuts: [-0.55, 0.62] });
    form(g, C5([[12, 35], [13, 25], [20, 21], [38, 21], [45, 25], [46, 35], [43, 35], [41, 29], [36, 27], [32, 28], [29, 25], [25, 28], [20, 27], [16, 30], [15, 35]]), ['#7d69bd', '#473670', '#34285c'], '#231a48', { cuts: [-0.45, 0.6] });
    for (const x of [21, 34]) g.rect(x, 31, 3, 4, '#3a1a44').rect(x, 34, 3, 1, '#8a5cc4').set(x, 31, '#ffffff');
    g.rect(17, 36, 3, 2, '#f0806a').rect(38, 36, 3, 2, '#f0806a').set(27, 36, '#a03a4c').rect(28, 37, 3, 1, '#a03a4c').set(31, 36, '#a03a4c');
    // bow
    for (const s of [-1, 1]) form(g, C5(mir(29, s, [[1, 43], [7, 40], [10, 43], [7, 47]])), ['#ff9a84', '#ee4f68', '#b02f68'], '#701d4c', { cuts: [-0.3, 0.4] });
    g.rect(28, 42, 3, 2, '#ffd257').rect(28, 44, 3, 1, '#e89440');
    // hat
    form(g, C5([[1, 23], [10, 17], [20, 14], [38, 14], [48, 17], [57, 23], [49, 25], [38, 24], [20, 24], [9, 25]]), ['#9cc0f6', '#5d6bd8', '#7a4cc0'], N, { cuts: [-0.3, 0.4] });
    form(g, C5([[16, 19], [19, 12], [18, 7], [14, 6], [11, 9], [9, 12], [7, 8], [10, 3], [17, 0], [25, 1], [33, 6], [39, 13], [42, 19], [29, 21]]), ['#7fa4f0', '#5d6bd8', '#7a4cc0', '#4c3aa0'], N, { cuts: [-0.55, 0.15, 0.72], seed: 1 });
    g.rect(26, 7, 1, 3, '#ffe9a8').rect(25, 8, 3, 1, '#ffe9a8').set(20, 5, '#ffe9a8').set(33, 11, '#ffe9a8').set(23, 13, '#ffe9a8');
    rows(g, 16, '#701d4c', '17-41,16-42,16-42,16-42,16-42,18-40'); rows(g, 17, '#ee4f68', '17-41,17-41,17-41,19-39'); rows(g, 17, '#b02f68', '17-21,17-22,17-23'); rows(g, 17, '#ff9a84', '31-37');
    g.rect(28, 16, 3, 5, '#ffd257').rect(27, 17, 5, 3, '#ffd257').rect(28, 20, 3, 1, '#e89440').rect(29, 17, 1, 3, '#fff0a8'); bloom5(g, 38, 17, '#ffc4d0', '#e8708c');
    rows(g, 11, '#3f9fd0', '7-10,6-11,6-11,6-11,7-10'); rows(g, 12, '#9af0f4', '7-10,7-10,7-10'); g.set(8, 12, '#ffffff').set(3, 11, '#c9f9fa').set(4, 18, '#c9f9fa');
  }],

  mochi: [48, 58, g => {
    const L = '#a15a86', W = ['#fffaf0', '#fff0de', '#f3cfdc', '#cdb2e2'];
    form(g, R5(8, 49, 4.5, 4.5, 2), W, L, { cuts: [-0.5, 0.1, 0.5] }); feet5(g, 24, 57, 6, ['#fff6e8', '#f6d6dc', '#d8b6e0'], L, 5, 3);
    form(g, C5([[14, 24], [12, 12], [14, 3], [18, 1], [22, 5], [23, 14], [22, 24]]), W, L, { cuts: [0.1, 0.6, 1] }); rows(g, 6, '#ff9db0', '17-18,' + same(6, '16-19') + ',' + same(5, '17-19')); rows(g, 12, '#e9719a', same(6, '18-19'));
    form(g, C5([[26, 24], [26, 14], [31, 7], [38, 6], [44, 12], [46, 20], [43, 25], [39, 22], [38, 17], [35, 16], [34, 24]]), W, L, { cuts: [-0.4, 0.15, 0.5] });
    form(g, C5([[16, 41], [32, 41], [37, 50], [36, 53], [32, 52], [29, 54], [24, 52], [19, 54], [16, 52], [12, 53], [11, 50]]), ['#ffc0a8', '#ff8c9c', '#ea5c94', '#b44a9c'], '#8e2c66', { cuts: [-0.45, 0.25, 0.75] });
    form(g, R5(11, 46, 3.6, 4.4, 2), W, L, { cuts: [0, 0.6, 1] }); form(g, R5(37, 46, 3.6, 4.4, 2), W, L, { cuts: [-0.4, 0.2, 0.7] });
    form(g, R5(24, 31, 19.6, 14, 2.1), W, L, { cuts: [-0.1, 0.5, 0.82] }); look5(g, 15, 32, 30, '#4c2746', '#ff9fb0', 'w'); g.set(24, 32, '#e2608c');
    leaf5(g, [[24, 43], [19, 41], [15, 43], [18, 47]]); leaf5(g, [[24, 43], [29, 41], [33, 43], [30, 47]]); leaf5(g, [[11, 22], [5, 19], [0, 22], [4, 27], [9, 26]]); bloom5(g, 12, 21, '#ff9fb4', '#e0507c');
  }],

  purrin: [52, 54, g => {
    const L = '#8e3340', O = ['#ffd06c', '#ffa04c', '#f47452', '#d24e68'];
    form(g, C5([[14, 50], [5, 49], [2, 41], [4, 33], [8, 31], [11, 34], [9, 40], [12, 45], [17, 46]]), O, L, { cuts: [-0.6, 0.2, 0.75], on: q => { rows(q, 30, '#fff2d4', same(6, '2-12')); rows(q, 39, '#d24e68', '1-9,1-9'); rows(q, 45, '#d24e68', '4-9,5-10'); } });
    feet5(g, 28, 53, 6, O.slice(1), L, 5, 3);
    for (const s of [-1, 1]) { form(g, C5(mir(28, s, [[6, 18], [11, 5], [15, 3], [18, 10], [19, 22]])), O, L, { cuts: [-0.2, 0.6, 1] }); form(g, C5(mir(28, s, [[11, 17], [13, 8], [15, 9], [17, 18]])), ['#ffb2a8', '#f58498'], null); }
    form(g, C5([[20, 37], [36, 37], [42, 46], [41, 49], [28, 51], [15, 49], [14, 46]]), ['#8fe0dc', '#58a4e0', '#5f6cd0', '#7a50b8'], '#2c3a84', { cuts: [-0.5, 0.2, 0.75] });
    form(g, R5(15, 42, 3.8, 4.6, 2), O, L, { cuts: [-0.2, 0.5, 1] }); form(g, R5(41, 42, 3.8, 4.6, 2), O, L, { cuts: [-0.7, 0.1, 0.7] });
    form(g, R5(28, 26, 20, 14, 2.1), O, L, { cuts: [-0.5, 0.45, 0.86], on: q => rows(q, 24, '#e0604e', '8-12 44-48,,,8-11 45-48') }); form(g, R5(28.5, 32.5, 8.5, 5, 2), ['#fff8e6', '#ffe8c8'], null, { cuts: [0.4] });
    look5(g, 18, 37, 26, '#4a2138', '#ff8a78', 'w'); g.rect(27, 28, 3, 1, '#e2567c').set(28, 29, '#e2567c').rect(18, 28, 2, 1, '#2f9a80').rect(37, 28, 2, 1, '#2f9a80');
    rows(g, 38, '#8e2c50', '17-39,16-40,17-39,21-35'); rows(g, 39, '#ee4f68', '17-39,18-38'); form(g, R5(28.5, 42, 3, 3, 2), ['#ffe890', '#ffc64a', '#e88c3c'], '#97482f', { cuts: [-0.2, 0.4] });
    form(g, C5([[18, 13], [19, 6], [26, 3], [33, 4], [38, 8], [38, 14], [28, 15]]), ['#ffffff', '#f4ecf4', '#c4bce4'], '#2c3a84', { cuts: [0, 0.6] }); form(g, C5([[17, 12], [28, 13], [39, 11], [44, 15], [38, 18], [28, 17], [17, 17]]), ['#7cc8e8', '#4c86d4', '#5a58bc'], '#2c3a84', { cuts: [-0.4, 0.4] }); rows(g, 6, '#ffc64a', '28,27-29,26-30,27-29,27 29');
  }],

  kuma: [52, 60, g => {
    const L = '#5c2438', B = ['#e0a068', '#bd7350', '#965050', '#784268'], Y = ['#ffe08a', '#ffc04e', '#ee8444'];
    for (const s of [-1, 1]) { form(g, R5(26 + s * 16, 20, 6, 6, 2), B, L, { cuts: [-0.5, 0.5, 1] }); form(g, R5(26 + s * 16, 20.5, 3, 3, 2), ['#f4b08c', '#e48a7c'], null); }
    feet5(g, 26, 59, 7, B.slice(1), L, 5.6, 3.4);
    form(g, C5([[17, 42], [35, 42], [42, 51], [41, 55], [26, 57], [11, 55], [10, 51]]), ['#ffa274', '#ee5a5c', '#c23a6c', '#8e3478'], '#70203f', { cuts: [-0.5, 0.3, 0.8], on: q => { for (let x = 13; x < 41; x += 4) q.rect(x, 51, 1, 3, '#ffe4b4').rect(x - 1, 52, 3, 1, '#ffe4b4'); } });
    form(g, R5(10.5, 47, 4.2, 5, 2), B, L, { cuts: [-0.2, 0.5, 1] }); form(g, R5(41.5, 47, 4.2, 5, 2), B, L, { cuts: [-0.7, 0.1, 0.7] });
    form(g, R5(26, 31, 21, 14.6, 2.1), B, L, { cuts: [-0.5, 0.42, 0.84] }); form(g, R5(26.5, 36, 8, 5.5, 2), ['#fff0cc', '#f8d0a4'], null, { cuts: [0.4] });
    look5(g, 15, 36, 30, '#35182c', '#f08870', 'none'); g.rect(24, 32, 5, 2, '#4a1e30').rect(25, 34, 3, 1, '#4a1e30').set(25, 32, '#a8707c').set(24, 37, '#4a1e30').set(25, 38, '#4a1e30').set(26, 37, '#4a1e30').set(27, 38, '#4a1e30').set(28, 37, '#4a1e30');
    form(g, C5([[14, 42], [26, 45], [38, 42], [39, 46], [26, 49], [13, 46]]), Y, '#97482f', { cuts: [-0.3, 0.4] }); form(g, C5([[15, 46], [20, 47], [20, 54], [14, 54]]), Y, '#97482f', { cuts: [-0.2, 0.5] });
    form(g, C5([[12, 20], [14, 11], [20, 6], [26, 5], [32, 6], [38, 11], [40, 20], [26, 22]]), ['#d8ea86', '#86cc80', '#4aa890', '#3a7c9c'], '#1f5c60', { cuts: [-0.5, 0.15, 0.66], on: q => rows(q, 7, '#3f9a80', '22 30,21 31,21 31,20 32,20 32,20 32,19 33,19 33,19 33,19 33') });
    form(g, C5([[9, 18], [26, 20], [43, 18], [44, 22], [26, 25], [8, 22]]), ['#fff8e8', '#ffe8cc', '#eab8b0'], '#8a4a5c', { cuts: [-0.1, 0.5], on: q => { for (let x = 13; x < 42; x += 4) q.rect(x, 18, 1, 7, '#eab8b0'); } }); form(g, R5(26, 4.5, 4.4, 4.4, 2), ['#fffaf0', '#ffe8cc', '#eab8b0'], '#8a4a5c', { cuts: [-0.2, 0.5] });
  }],

  gummy: [46, 40, g => {
    const L = '#93305e', P = ['#ffdc86', '#ffa47a', '#f8727c', '#d84c90', '#a24aa8']; feet5(g, 23, 39, 7.5, P.slice(2), L, 4.6, 2.8);
    for (const s of [-1, 1]) form(g, R5(23 + s * 19, 31, 3.4, 4.4, 2), P.slice(1, 4), L, { cuts: [-0.2, 0.5] });
    form(g, C5([[23, 13], [30, 11], [39, 16], [43, 26], [39, 35], [23, 38], [7, 35], [3, 26], [7, 16], [16, 11]]), P, L, { cuts: [-0.5, 0.06, 0.52, 0.86], seed: 2 }); rows(g, 13, L, '23,23,24,24'); g.rect(11, 17, 3, 2, '#fff3c0').rect(9, 20, 1, 2, '#fff3c0'); look5(g, 14, 31, 25, '#4a1f3d', '#ff5f7c');
    g.rect(22, 7, 2, 6, '#2f8a6a'); leaf5(g, [[24, 8], [28, 3], [36, 2], [35, 7], [29, 10]]); leaf5(g, [[21, 8], [17, 4], [10, 4], [12, 9], [17, 10]]); bloom5(g, 22, 7, '#fff2e4', '#f0a8b8');
  }],
  onigiri: [44, 40, g => {
    const L = '#7a6aa4', W = ['#ffffff', '#fff6ea', '#f2d2e2', '#bcc0f0']; feet5(g, 22, 39, 6.5, ['#ffc8b0', '#f0938c'], '#9c4a68', 4.4, 2.8);
    for (const s of [-1, 1]) form(g, R5(22 + s * 17.5, 30, 3.2, 4.2, 2), W.slice(1), L, { cuts: [0, 0.5] });
    form(g, C5([[22, 3], [27, 5], [35, 18], [40, 29], [38, 36], [22, 38], [6, 36], [4, 29], [9, 18], [17, 5]]), W, L, { cuts: [-0.45, 0.35, 0.72], seed: 4 }); for (const [x, y] of [[18, 10], [13, 18], [31, 17]]) g.rect(x, y, 2, 1, '#cbbfe6').set(x + 2, y + 1, '#cbbfe6');
    form(g, C5([[14, 30], [30, 30], [31, 37], [22, 38], [13, 37]]), ['#86b878', '#4f8a70', '#2f6670'], '#1f4450', { cuts: [-0.5, 0.35] }); look5(g, 13, 29, 22, '#3a2848', '#ff9c9c', '-'); leaf5(g, [[30, 6], [35, 3], [39, 5], [35, 9]]); bloom5(g, 27, 7, '#ffa8bc', '#e0608c');
  }],
  shroom: [50, 40, g => {
    const S = ['#fff0d0', '#ffdcb4', '#f2aa98', '#cc8098']; feet5(g, 25, 39, 5, S.slice(1), '#93485c', 4, 2.8);
    for (const s of [-1, 1]) form(g, R5(25 + s * 12, 31, 3, 4.2, 2), S.slice(1), '#93485c'); form(g, R5(25, 29, 12.5, 9, 2.8), S, '#93485c', { cuts: [-0.9, 0.5, 0.95] });
    form(g, C5([[2, 20], [5, 10], [14, 3], [25, 1], [36, 3], [45, 10], [48, 20], [44, 25], [35, 23], [25, 21], [15, 23], [6, 25]]), ['#ffb060', '#f8605c', '#d83c74', '#9a3c94'], '#6e1d56', { cuts: [-0.52, 0.16, 0.56], seed: 3, on: q => { for (const [x, y, a, b] of [[15, 10, 4.6, 3.8], [29, 6, 4.6, 2.8], [38, 14, 4, 4], [8, 18, 2.6, 2.8], [25, 15, 2.5, 2]]) q.ell(x, y, a, b, '#f8c4ac').ell(x - 0.4, y - 0.8, a - 0.6, b - 0.8, '#fff6e0'); } });
    look5(g, 18, 31, 27, '#4a1f3d', '#f98a80', 'w');
  }],
  batty: [64, 40, g => {
    const L = '#3c2880', P = ['#a8c8ff', '#9a90f0', '#9460d8', '#b850b8'];
    for (const s of [-1, 1]) {
      form(g, C5(mir(32, s, [[12, 14], [19, 6], [28, 6], [31, 14], [29, 21], [25, 20], [23, 25], [18, 22], [15, 26], [11, 24]])), ['#86dce0', '#6c94e4', '#6a5cd0', '#5640a4'], L, { cuts: [-0.4, 0.12, 0.6], flip: s > 0, on: q => { for (const [x, y, n] of [[17, 14, 2], [19, 13, 2], [21, 12, 2], [23, 11, 2], [17, 18, 3], [20, 17, 4]]) q.rect(s > 0 ? 32 + x : 32 - x - n, y, n, 1, '#4c48b4'); } });
      form(g, C5(mir(32, s, [[3, 10], [8, 1], [11, 1], [13, 14]])), P, L, { cuts: [0, 0.7, 1] }); form(g, C5(mir(32, s, [[6, 10], [9, 4], [11, 12]])), ['#ffb0c4', '#f084a8'], null);
    }
    feet5(g, 32, 35, 4, ['#8474dc', '#5c46b0'], L, 3, 2.6); form(g, R5(32, 20, 15, 13, 2.05), P, L, { cuts: [-0.45, 0.25, 0.74], seed: 5 }); form(g, R5(32.5, 28, 6.5, 3.6, 2), ['#f6e8ff', '#e0c0f0'], null, { cuts: [0.3] }); look5(g, 24, 39, 18, '#2c1648', '#ff84ac', 'w'); g.set(23, 13, '#fff0b0').set(27, 11, '#fff0b0').set(39, 13, '#fff0b0');
  }],
  chick: [48, 40, g => {
    const L = '#a0483a'; feet5(g, 24, 39, 5, ['#ff9c4c', '#e8603c'], '#8f3434', 4, 2.6);
    form(g, C5([[24, 11], [35, 15], [41, 25], [38, 34], [24, 38], [10, 34], [7, 25], [13, 15]]), ['#fff6a8', '#ffda60', '#ffae58', '#f47c64'], L, { cuts: [-0.42, 0.4, 0.82], seed: 1 }); for (const s of [-1, 1]) form(g, C5(mir(24, s, [[14, 23], [20, 24], [22, 29], [18, 32], [13, 30]])), ['#ffda60', '#ff9e60', '#f06c78'], L, { cuts: [-0.2, 0.45] });
    look5(g, 15, 32, 22, '#4f2a2c', '#ff8a78', 'none'); rows(g, 23, '#f2803c', '23-25,22-26,23-25'); rows(g, 25, '#b8503c', '23-25,24');
    g.rect(24, 8, 1, 5, '#7c4450').rect(25, 6, 1, 2, '#7c4450'); leaf5(g, [[23, 11], [20, 7], [15, 8], [18, 12]]); rows(g, 1, '#ff7a54', '28,27-29,25-31,26-30,26-30,26 30'); rows(g, 4, '#d83c5c', '28-30,28-30,30');
  }],
};
const spr5 = k => { const [w, h, f] = V5[k], g = new Pix(w, h); f(g); return g; };
function stamp5(g, q, x, y, sh = '#6cacb4', lift = 0) {
  let b = q.h; while (b && !q.d.slice((b - 1) * q.w, b * q.w).some(Boolean)) b--;
  if (sh) g.ell(x, y, q.w * (lift ? 0.2 : 0.34), 3.2, sh);
  for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { const c = q.get(i, j); if (c) g.set(Math.round(x - q.w / 2) + i, y - b - lift + j + 1, c); }
}
