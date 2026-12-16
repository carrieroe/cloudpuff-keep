'use strict';
// The cast on one 430 x 432 sheet, shown at 3x. Open with ?still for a picture without movement.
const SW = 430, SH = 432, cv = document.getElementById('c'), ctx = cv.getContext('2d');
cv.width = SW * 3; cv.height = SH * 3; ctx.imageSmoothingEnabled = false;
const make = (w, h, fn, line, ...a) => { const g = new Pix(w, h); fn(g, ...a); if (line) rim(g); return g.canvas(); };
const H4 = [carrie, mochi, purrin, kuma].map(fn => [0, 1, 2, 3].map(f => make(64, 68, fn, 1, f, 'open')));
const ride = make(66, 70, carrieBroom, 1), happy = make(64, 68, carrie, 1, 0, 'happy'), cross = make(64, 68, carrie, 1, 0, 'cross');
const FOE17 = [gummy, onigiri, boo, shroom, batty, cacti, chick, wizpuff, narwhal, donut, pengu, flurry, kettle, marsh, marshling, grumble, comet].map(fn => [0, 1].map(f => make(48, 48, fn, 0, f))), BOSS = [0, 1].map(f => make(72, 72, algo, 0, f));
const OLD = [frames(38, 42, carrieWalk).f[0], frames(38, 42, critter('bunny')).f[0], frames(36, 34, CAST.gummy).f[0], frames(72, 66, BIG.algo).f[0]];

const put = (c, x, y) => ctx.drawImage(c, x * 3, y * 3, c.width * 3, c.height * 3);
const say = (s, x, y, c = '#fff0dc') => put(textCanvas(s, c), x, y);
const band = (y, h, c) => { ctx.fillStyle = c; ctx.fillRect(0, y * 3, SW * 3, h * 3); };
const still = location.search.includes('still'), t0 = performance.now();
function sheet() {
  const t = still ? 0 : (performance.now() - t0) / 1000, w = still ? -1 : Math.floor(t * 7) % 4, i = still ? 0 : Math.floor(t * 2.4) % 2;
  band(0, SH, '#8a5f95'); band(16, 78, '#f9e3cf'); band(110, 78, '#f9e3cf'); band(204, 114, '#dcecc9'); band(334, 98, '#f9e3cf');
  say('CARRIE', 6, 4, '#ffd76a'); [w < 0 ? 0 : w, 1, 3].forEach((f, n) => put(H4[0][f], 4 + n * 68, 20)); put(happy, 212, 20); put(cross, 282, 20); put(ride, 358, 18 + i);
  say('MOCHI, PURRIN AND KUMA', 6, 98, '#ffd76a'); [1, 2, 3].forEach((k, n) => { put(H4[k][0], 6 + n * 142, 115); put(H4[k][w < 0 ? 1 : w], 74 + n * 142, 115); });
  say('MONSTERS', 6, 192, '#ffd76a'); FOE17.forEach((m, n) => put(m[(i + (still ? 0 : n)) % 2], n < 8 ? 6 + n * 53 : 1 + (n - 8) * 47.5, n < 8 ? 209 : 265));
  say('NOW AND NEW', 6, 322, '#ffd76a'); say('Algo is the new one on the right', 84, 322);
  put(OLD[0], 4, 381); put(H4[0][0], 42, 358); put(OLD[1], 112, 382); put(H4[1][0], 150, 358); put(OLD[2], 216, 390); put(FOE17[0][0], 248, 379); put(OLD[3], 292, 361); put(BOSS[i], 358, 355);
  if (!still) requestAnimationFrame(sheet);
}
sheet();
