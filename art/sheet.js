'use strict';
// Lays the study out on one 430 x 470 sheet, shown at 3x. Open with #still for a picture without movement.
const SW = 430, SH = 470, cv = document.getElementById('c'), ctx = cv.getContext('2d');
cv.width = SW * 3; cv.height = SH * 3; ctx.imageSmoothingEnabled = false;
const OUT = { carrie: '#171433', mochi: '#6d3a78', purrin: '#4f2038', kuma: '#38182c' };
const make = (w, h, fn, line, ...a) => { const g = new Pix(w, h); fn(g, ...a); if (line) rim(g, line); return g.canvas(); };
const hero = (fn, line = OUT[fn.name]) => [0, 1, 2, 3].map(f => make(64, 68, fn, line, f, 'open'));
const H4 = [carrie, mochi, purrin, kuma].map(fn => hero(fn)), plain = make(64, 68, carrie, null, 0, 'open');
const ride = make(66, 70, carrieBroom, OUT.carrie), happy = make(64, 68, carrie, OUT.carrie, 0, 'happy'), cross = make(64, 68, carrie, OUT.carrie, 0, 'cross');
const F8 = [gummy, shroom, batty, cacti, kettle, boo, chick, pengu].map(fn => [0, 1].map(f => make(48, 48, fn, null, f))), BOSS = [0, 1].map(f => make(72, 72, algo, null, f));
const OLD = [frames(38, 42, carrieWalk).f[0], frames(38, 42, critter('bunny')).f[0], frames(36, 34, CAST.gummy).f[0], frames(72, 66, BIG.algo).f[0]];

const put = (c, x, y) => ctx.drawImage(c, x * 3, y * 3, c.width * 3, c.height * 3);
const say = (s, x, y, c = '#cfc8f2') => { const t = textCanvas(s, c); ctx.drawImage(t, x * 3, y * 3, t.width * 3, t.height * 3); };
const band = (y, h, c) => { ctx.fillStyle = c; ctx.fillRect(0, y * 3, SW * 3, h * 3); };
const still = location.hash === '#still', t0 = performance.now();
function sheet() {
  const t = still ? 0 : (performance.now() - t0) / 1000, w = still ? -1 : Math.floor(t * 7) % 4, i = still ? 0 : Math.floor(t * 2.4) % 2;
  band(0, SH, '#3b3560'); band(18, 92, '#8ea4d6'); band(130, 92, '#8ea4d6'); band(242, 60, '#a9cfae'); band(322, 148, '#8ea4d6');
  say('CARRIE', 6, 5, '#ffcb3d'); say('walk, cheer, cross, broom', 48, 5);
  [w < 0 ? 0 : w, 1, 3].forEach((f, n) => put(H4[0][f], 4 + n * 66, 34)); put(happy, 212, 34); put(cross, 282, 34); put(ride, 356, 32 + (i ? 1 : 0));
  say('MOCHI, PURRIN, KUMA', 6, 117, '#ffcb3d'); say('standing and walking', 128, 117);
  [1, 2, 3].forEach((k, n) => { put(H4[k][0], 6 + n * 142, 146); put(H4[k][w < 0 ? 1 : w], 74 + n * 142, 146); });
  say('MONSTERS', 6, 229, '#ffcb3d'); say('big glossy eyes, outlines in their own color', 62, 229);
  F8.forEach((m, n) => put(m[(i + (still ? 0 : n)) % 2], 6 + n * 53, 251));
  say('ALGO', 6, 309, '#ffcb3d'); put(BOSS[i], 8, 324); say('OUTLINE?', 92, 309, '#ffcb3d'); say('with and without', 144, 309);
  put(H4[0][0], 88, 328); put(plain, 156, 328); say('NOW AND NEW', 246, 309, '#ffcb3d'); say('same pixel size', 320, 309);
  put(OLD[0], 238, 353); put(H4[0][0], 278, 328); put(OLD[3], 350, 330);
  put(OLD[1], 100, 422); put(H4[1][0], 140, 398); put(OLD[2], 216, 430); put(F8[0][0], 258, 420); put(BOSS[0], 350, 396);
  if (!still) requestAnimationFrame(sheet);
}
sheet();
