'use strict';
// Cloudpuff Cellar in the fifth-pass pixel look: 300 x 210, flat tones only, laid in brushed patches.
const prop5 = (w, h, f) => { const g = new Pix(w, h); f(g); return g; };
const toad5 = c => prop5(44, 46, g => {
  form(g, C5([[17, 20], [27, 20], [29, 40], [22, 44], [15, 40]]), ['#fff2dc', '#ffdcc8', '#dca4bc'], '#80486c', { cuts: [-0.4, 0.3] });
  form(g, C5([[2, 20], [8, 8], [22, 2], [36, 8], [42, 20], [32, 24], [22, 22], [12, 24]]), c, '#6a2a6a', { cuts: [-0.4, 0.25, 0.65] });
  g.ell(13, 12, 3.4, 2.8, '#fff2e0').ell(26, 8, 3.2, 2.2, '#fff2e0').ell(33, 16, 3, 2.8, '#fff2e0').ell(21, 17, 2.2, 1.6, '#fff2e0');
});
const pot5 = (c, d) => prop5(30, 40, g => {
  leaf5(g, [[15, 25], [8, 17], [2, 18], [5, 25]]); leaf5(g, [[15, 25], [22, 17], [28, 18], [25, 25]]); g.rect(14, 13, 2, 12, '#36996a');
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; g.ell(15 + Math.cos(a) * 5, 8 + Math.sin(a) * 4.6, 3.4, 3, i < 3 ? d : c); } g.ell(15, 8, 2.4, 2.4, '#ffc64a');
  form(g, C5([[6, 25], [24, 25], [21, 38], [15, 39], [9, 38]]), ['#ffc49c', '#f08e70', '#c85c74'], '#7c3450', { cuts: [-0.4, 0.3] }); g.rect(4, 24, 22, 4, '#7c3450').rect(5, 25, 20, 2, '#ffb088').rect(17, 25, 8, 2, '#e07c70');
});
const jar5 = c => prop5(26, 26, g => {
  form(g, R5(13, 16, 11, 9.4, 3), c, '#70203f', { cuts: [-0.5, 0.3, 0.75] }); form(g, R5(13, 16.5, 6, 4.6, 2.4), ['#fff6e0'], null); g.rect(10, 15, 1, 2, '#5a2340').rect(15, 15, 1, 2, '#5a2340').rect(12, 18, 2, 1, '#5a2340');
  form(g, C5([[3, 7], [7, 2], [19, 2], [23, 7], [19, 9], [13, 8], [7, 9]]), ['#e4f4bc', '#a4d8a8', '#5cac9c'], '#2c6c68', { cuts: [-0.2, 0.4] });
});
const bush5 = (w, deep) => prop5(w, 34, g => form(g, m => { for (let i = 0; i < 5; i++) { const t = i / 4; m.ell(10 + t * (w - 20), 26 - Math.sin(t * Math.PI) * 10, 9 + (i % 2) * 2, 9, 1); } m.rect(4, 26, w - 8, 7, 1); },
  deep ? ['#a8d880', '#5cae88', '#3a8490', '#305c80'] : ['#d4ec7c', '#84c86c', '#42a07c', '#2e7c84'], '#23606a', { cuts: [-0.5, 0.1, 0.6], on: q => { for (const [x, y] of [[0.3, 16], [0.55, 12], [0.75, 19], [0.45, 23], [0.2, 25], [0.65, 26]]) { const a = Math.round(x * w), c = deep ? '#7cc890' : '#c0e47c'; q.rect(a, y, 3, 1, c).set(a - 1, y + 1, c).set(a + 3, y + 1, c); } } }));

function cellar5() {
  const W = 300, H = 210, g = new Pix(W, H);
  for (let y = 0; y < 46; y++) for (let x = 0; x < W; x++) { const v = Math.abs(x - 150) + y * 0.4 + ((y >> 1) * 37 % 11); g.set(x, y, v < 45 ? '#ffc8b8' : v < 80 ? '#eeb0d0' : v < 120 ? '#b89ce4' : '#8c90e0'); }
  // moss: five flat tones in big brushed patches, warm in the middle, cool at the edges
  const f = new Pix(W, H), T = ['#e0f2b4', '#c6eab4', '#a8deb8', '#8accbc', '#74b8c0'];
  for (let y = 44; y < H; y++) for (let x = 0; x < W; x++) { const yy = y - (y % 3), j = (yy * 53 % 31) - 15, u = (x + j - 150) / 175, v = (y - 122) / 125, s = u * u + v * v + Math.sin((x + j) * 0.042 + yy * 0.05) * 0.09 + Math.sin(x * 0.021 - yy * 0.09 + 2) * 0.1; f.set(x, y, T[s < 0.07 ? 0 : s < 0.36 ? 1 : s < 0.72 ? 2 : s < 1.12 ? 3 : 4]); }
  tidy(f, 2); for (let i = 0; i < f.d.length; i++) if (f.d[i]) g.d[i] = f.d[i];
  for (let i = 0; i < 60; i++) { const x = i * 83 % 290 + 4, y = 58 + i * 47 % 148, k = T.indexOf(g.get(x, y)); if (k < 0) continue; const n = T[i % 2 && k ? k - 1 : Math.min(4, k + 1)], l = 5 + i * 7 % 9; g.rect(x, y, l, 1, n).rect(x + 2, y + 1, l - 1, 1, n); }
  // clouds: two banks, a few tones each, all built from the same round puffs
  const bank = (list, cs) => cs.forEach(([dx, dy, k, c]) => list.forEach(([x, y, r]) => g.ell(x + dx, y + dy, r - k, (r - k) * 0.82, c)));
  bank([[8, 17, 22], [38, 12, 24], [70, 17, 22], [99, 22, 18], [202, 22, 18], [232, 14, 24], [264, 16, 23], [294, 12, 24]], [[0, 2, -1, '#7a6cc4'], [0, 1, 0, '#a48fe0'], [-1, -2, 2, '#ccaeee'], [-3, -6, 7, '#eec8ea']]);
  bank([[0, 34, 20], [26, 30, 19], [52, 34, 18], [78, 31, 20], [103, 37, 14], [197, 37, 14], [222, 31, 20], [248, 34, 18], [274, 29, 20], [300, 33, 20]], [[0, 2, -1, '#9480cc'], [0, 1, 0, '#c8b0ec'], [0, -2, 2, '#f2d4ea'], [-1, -5, 5, '#fff0e6'], [-3, -8, 10, '#fffcf2']]);
  // the round door in its hill
  form(g, C5([[116, 52], [118, 30], [131, 14], [150, 9], [169, 14], [182, 30], [184, 52], [150, 54]]), ['#dcee80', '#98d070', '#54ac7c', '#38848c'], '#23606a', { cuts: [-0.62, 0, 0.56], seed: 2 });
  form(g, C5([[133, 53], [133, 34], [140, 23], [150, 20], [160, 23], [167, 34], [167, 53], [150, 54]]), ['#ffe890', '#ffc458', '#ee8c4c'], '#8e4638', { cuts: [-0.3, 0.5] }); form(g, C5([[137, 53], [137, 35], [143, 27], [150, 25], [157, 27], [163, 35], [163, 53], [150, 54]]), ['#f0a070', '#d06c58', '#a04864'], '#70304c', { cuts: [-0.4, 0.35] });
  g.rect(145, 28, 1, 25, '#8e3f58').rect(155, 28, 1, 25, '#8e3f58').ell(150.5, 35.5, 5, 5, '#8e4638').ell(150.5, 35.5, 4, 4, '#fff0a8').rect(150, 31, 1, 9, '#8e4638').rect(146, 35, 9, 1, '#8e4638').rect(158, 43, 2, 2, '#ffd257');
  bloom5(g, 125, 35, '#fff2e4', '#f0a8b8'); bloom5(g, 174, 27, '#ffa8bc', '#e0608c'); leaf5(g, [[150, 11], [155, 4], [162, 4], [159, 11]]); leaf5(g, [[150, 11], [145, 4], [138, 5], [142, 11]]);
  for (const [x, y, r] of [[150, 61, 10], [141, 76, 11], [154, 92, 12], [143, 109, 12], [157, 126, 13], [145, 145, 13], [158, 164, 14], [146, 184, 14]]) form(g.ell(x + 1, y + 2, r, r * 0.42, '#6cacb4'), R5(x, y, r, r * 0.44, 2.2), ['#fffaf0', '#f6ead8', '#dcc4e0'], '#a290bc', { cuts: [-0.2, 0.45], seed: x });
  for (const [x, y] of [[70, 62], [112, 92], [210, 66], [186, 104], [40, 112], [262, 104], [104, 178], [186, 188], [122, 160], [20, 158]]) g.rect(x, y, 1, 3, '#3f9c7c').rect(x + 2, y - 2, 1, 5, '#5cb474').rect(x + 4, y, 1, 3, '#3f9c7c').set(x - 1, y - 1, '#3f9c7c').set(x + 5, y - 1, '#3f9c7c');
  for (const [x, y, c] of [[92, 70, '#ffffff'], [196, 82, '#ffc4d4'], [36, 176, '#ffc4d4'], [240, 176, '#ffffff'], [118, 120, '#ffffff'], [178, 148, '#ffc4d4']]) g.rect(x - 1, y, 3, 1, c).rect(x, y - 1, 1, 3, c).set(x, y, '#ffb83c');
  stamp5(g, toad5(['#ffd0b4', '#f894a4', '#d46098', '#9c50a4']), 28, 86); stamp5(g, bush5(36), 10, 92, null); stamp5(g, pot5('#b8c4ff', '#8480e4'), 240, 78); stamp5(g, jar5(['#ff9c84', '#ee506c', '#b83478', '#803484']), 264, 80); stamp5(g, jar5(['#b8c0ff', '#8c7ce8', '#6a50c0', '#8c48a8']), 285, 88);
  stamp5(g, bush5(64, 1), 18, 212, null); stamp5(g, bush5(44), 56, 220, null); stamp5(g, bush5(64, 1), 284, 212, null); stamp5(g, bush5(44), 246, 220, null); bloom5(g, 22, 190, '#ffa8bc', '#e0608c'); bloom5(g, 280, 190, '#b8c4ff', '#8480e4'); bloom5(g, 294, 197, '#fff2e4', '#f0a8b8');
  return g;
}
