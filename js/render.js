'use strict';
// Drawing the world. One world pixel = S screen pixels, with S always a whole number so art stays crisp.
const cv = document.getElementById('game'), cx = cv.getContext('2d');
let S = 3, VW = 480, VH = 270;
function resize() {
  const d = window.devicePixelRatio || 1, w = Math.max(1, Math.round(innerWidth * d)), h = Math.max(1, Math.round(innerHeight * d));
  S = Math.max(1, Math.round(Math.min(w / 440, h / 250)));
  while (S > 1 && (w / S < 330 || h / S < 215)) S--;
  cv.width = w; cv.height = h; VW = w / S; VH = h / S; In.scale = d / S;
}
const snap = v => Math.round(v * S) / S;

// idle jelly motion: returns -1 (squashed) .. 1 (stretched) with a little overshoot so it feels springy
const jig = a => (Math.sin(a) + 0.28 * Math.sin(2 * a + 0.6)) / 1.15;
// a hit or a landing rings like pudding, then settles; t0 is when it happened
const wobble = (t0, amp) => { const u = G.t - t0; return t0 === undefined || u > 0.6 ? 0 : -amp * Math.exp(-7 * u) * Math.cos(u * 26); };
// squash and stretch around the feet: s > 0 is taller and thinner, s < 0 is shorter and wider
const jelly = (img, x, y, s, flip = 1) => spr(img, x, y, flip * (1 - s * 0.85), 1 + s);

// draw an image anchored at its bottom centre, with optional squash and flip
function spr(img, x, y, sx = 1, sy = 1, rot = 0) {
  cx.save(); cx.translate(snap(x), snap(y)); if (rot) cx.rotate(rot);
  cx.scale(sx, sy); cx.drawImage(img, -img.width / 2, -img.height); cx.restore();
}
function center(img, x, y, rot = 0, k = 1) {
  if (!rot && k === 1) { cx.drawImage(img, snap(x - img.width / 2), snap(y - img.height / 2)); return; }
  cx.save(); cx.translate(snap(x), snap(y)); cx.rotate(rot); cx.scale(k, k); cx.drawImage(img, -img.width / 2, -img.height / 2); cx.restore();
}
function shadow(x, y, r) { cx.fillStyle = 'rgba(44,42,90,.22)'; cx.beginPath(); cx.ellipse(x, y, r, r * 0.42, 0, 0, TAU); cx.fill(); }
// o: c colour, k scale, a align (0 left, 1 centre, 2 right), o outline, c2 lower-half colour, al alpha
function text(s, x, y, o = {}) {
  const { c = '#ffffff', k = 1, a = 0, o: out = INK, c2, al = 1 } = o, img = textCanvas(String(s), c, out, c2);
  cx.globalAlpha = al; cx.drawImage(img, snap(x - img.width * k * a / 2), snap(y), img.width * k, img.height * k); cx.globalAlpha = 1;
}
const iconOf = it => it.kind === 'gun' ? SPR.gun[it.id] : SPR.icon[it.id];

function drawBroomRider(hero, x, y, f, tilt, k = 1) {
  const s = SPR.hero[hero];
  cx.save(); cx.translate(snap(x), snap(y)); cx.scale(f * k, k); cx.rotate(tilt);
  if (hero === 'witch') { cx.drawImage(SPR.ride, -34, -40); cx.restore(); return; }
  cx.drawImage(SPR.broom, -22, -7); cx.drawImage(s.happy, -20, -40); cx.drawImage(SPR.broom, 22, 0, 22, 14, 0, -7, 22, 14); cx.restore();
}
function drawPlayer() {
  const p = G.p, s = SPR.hero[p.hero.id], flip = Math.cos(p.aim) < 0 ? -1 : 1, rolling = p.roll > 0;
  const t = rolling ? clamp(1 - p.roll / HOP, 0, 1) : 0, z = 60 * t * (1 - t); // height above the ground
  shadow(p.x, p.y + 4, 8 - z * 0.2);
  if (G.state === 'dying' || G.state === 'dead') { const q = G.state === 'dead' ? 1.6 : 1.6 - G.dieT; spr(s.hurt, p.x, p.y + 6, 1 + q * 0.1, 1 - Math.min(0.35, q * 0.4)); return; }
  if (rolling) {
    const f = Math.abs(p.rx) < 0.01 ? flip : Math.sign(p.rx), pull = 0.14 * Math.cos(t * TAU); // stretched at take-off and touch-down, round at the top
    if (p.hero.id !== 'witch') {
      cx.save(); cx.translate(snap(p.x), snap(p.y + 6 - s.happy.height / 2 - z)); cx.scale(1 - pull * 0.7, 1 + pull); cx.rotate(f * t * t * (3 - 2 * t) * TAU); // the spin eases in and out
      cx.drawImage(s.happy, -s.happy.width / 2, -s.happy.height / 2); cx.restore();
    } else if (t < 0.13 || t > 0.87) jelly(s.happy, p.x, p.y + 6 - z, pull, f); // hops on and off the broom
    else drawBroomRider('witch', p.x, p.y - z, f, p.ry * 0.4 - 0.3 + t * 0.45);
    return;
  }
  if (p.blink && p.inv > 0 && G.hurtT <= 0 && Math.floor(G.t * 18) % 2) return;
  const beat = p.moving ? -Math.sin(p.walk * Math.PI) : jig(G.t * 5.6), sq = beat * (p.moving ? 0.07 : 0.085) + wobble(p.landT, 0.13), up = Math.max(0, beat) * 1.4;
  const behind = Math.sin(p.aim) < -0.5, w = p.guns[p.gi];
  const gun = () => {
    cx.save(); cx.translate(snap(p.x + flip * 6), snap(p.y + 1 - sq * 16 - up)); cx.rotate(p.aim); cx.scale(1, flip);
    if (p.rel > 0) cx.rotate(Math.sin(p.rel * 14) * 0.35 + 0.4);
    cx.drawImage(SPR.gun[w.id], -6 - p.kick, -10); cx.restore();
  };
  if (behind) gun();
  const img = G.hurtT > 0 ? s.hurt : G.state === 'winning' ? s.happy : p.moving ? s.f[Math.floor(p.walk) % 4] : G.t % 3 < 0.14 ? s.blink : s.f[0];
  jelly(img, p.x, p.y + 6 - up, sq, flip);
  if (!behind) gun();
  if (p.rel > 0) { const q = 1 - p.rel / p.relMax; cx.fillStyle = INK; cx.fillRect(snap(p.x - 12), snap(p.y - 34), 24, 4); cx.fillStyle = '#ffffff'; cx.fillRect(snap(p.x - 11), snap(p.y - 33), 22 * q, 2); }
}
function drawFoe(e) {
  const s = e.spr, A = FOE_ANIM[e.id], flip = !e.boss && Math.cos(aimAt(e)) < 0 ? -1 : 1, a = e.t * A.rate, beat = jig(a), walking = e.mv !== 'none';
  let z = A.float ? A.float + Math.sin(a) * A.drift : Math.max(0, beat) * (A.hop || 0), sq = beat * A.amp + wobble(e.hitT, e.boss ? 0.05 : 0.2), k = 1, x = e.x + (A.float ? Math.cos(a * 0.5) * 1.8 : 0);
  let rot = (A.sway || 0) * Math.sin(a * 0.5 + e.wa) + (walking && A.waddle ? A.waddle * Math.sin(e.t * 11) : 0) + clamp((e.lean || 0) / (e.boss ? 2200 : 800), -0.2, 0.2);
  if (e.hop > 0) { const q = 1 - e.hop / 0.35; z += Math.sin(q * Math.PI) * 9; sq = 0.15 * Math.cos(q * TAU); }
  if (e.jump > 0) { z += Math.sin((1 - e.jump / e.jumpT) * Math.PI) * 52; sq = 0.1; }
  if (e.tell > 0) { sq = -0.13; rot *= 0.3; x += Math.sin(G.t * 60) * 0.8; }
  if (e.born < 0.5) k = 1 - Math.exp(-9 * e.born) * Math.cos(e.born * 20); // springs into being
  if (e.elite) k *= 1.28;
  const feet = e.y + (e.boss ? 8 : 6) - z, mid = feet - (e.boss ? 30 : 13);
  shadow(e.x, e.y + 4, (e.boss ? 28 : e.r + 2) * (1 - z / 90));
  // little friends circling the body: the far half is drawn behind it, the near half in front
  const orbit = front => { if (A.orbit) for (let i = 0; i < A.orbit[0]; i++) { const o = e.t * 1.6 + i * TAU / A.orbit[0], d = Math.sin(o); if ((d > 0) === front) center(SPR.fx[A.orbit[2]], x + Math.cos(o) * A.orbit[1], mid + d * A.orbit[1] * 0.35, 0, 0.9 + d * 0.25); } };
  orbit(false);
  const fr = Math.floor(e.t * (e.boss ? 5 : 8)) % 4, still = !walking && e.tell <= 0 && !e.boss && !A.float;
  let img = e.flash > 0 ? s.hurt : e.t % 2.6 < 0.14 ? s.blink : still ? s.f[0] : s.f[fr];
  if (e.flash > 0.05) img = whiteOf(s.hurt);
  if (e.ghost) cx.globalAlpha = 0.86;
  spr(img, x, feet, flip * k * (1 - sq * 0.85), k * (1 + sq), rot); cx.globalAlpha = 1;
  orbit(true);
  if (e.elite) center(SPR.fx.crown, x + flip * k * s.top[0], feet - k * (1 + sq) * s.top[1] - 2, 0.08 * Math.sin(e.t * 3));
  if (e.tell > 0 && !e.boss) text('!', x, e.y - (e.elite ? 54 : 36) - z - Math.abs(Math.sin(G.t * 14)) * 4, { c: '#ffe27a', a: 1 });
}
function drawProp(q) {
  const P = SPR.prop; let img;
  if (q.kind === 'table') img = q.flip ? (q.flip === 'v' ? P.tableV : P.tableH) : P.table;
  else if (q.kind === 'jar') img = P.jar;
  else if (q.kind === 'pot') img = P.pot[q.v];
  else if (q.kind === 'chest') img = P.chest[q.what][q.open ? 1 : 0];
  else img = G.t % 4 < 0.2 ? P.keeper.blink : P.keeper.f[Math.floor(G.t * 4) % 4];
  shadow(q.x, q.y + q.h / 2, q.w / 2 + 2);
  const amp = { pot: 0.055, jar: 0.045, chest: q.open ? 0 : 0.05, keeper: 0.05 }[q.kind] || 0, base = q.y + q.h / 2 + 2, im = q.flash > 0 ? whiteOf(img) : img;
  if (q.ft > 0) spr(im, q.x, base, 1, 0.5 + (0.15 - q.ft) * 3.3); else jelly(im, q.x, base, amp * jig(G.t * 4.2 + q.x * 0.7));
}
function drawItem(it) {
  const img = iconOf(it), j = jig(it.t * 5), b = -Math.max(0, j) * 2.6, sq = j * 0.09;
  if (it.ped) { cx.drawImage(SPR.prop.pedestal, snap(it.x - 12), snap(it.y - 8)); jelly(img, it.x, it.y - 6 + b, sq); }
  else { shadow(it.x, it.y + 3, it.id === 'candy' ? 4 : 6); const k = it.id === 'candy' ? 0.6 : 0.85; spr(img, it.x, it.y + 2 + b, k * (1 - sq), k * (1 + sq)); }
  if (it.price) { const s = String(it.price), w = textWidth(s) + 12; cx.drawImage(SPR.icon.candy, snap(it.x - w / 2 - 1), snap(it.y + 11), 10, 10); text(s, it.x - w / 2 + 11, it.y + 11, { c: G.p.candy >= it.price ? '#ffffff' : '#ffa0a8' }); }
}
function drawWorld() {
  const L = G.L, sh = G.state === 'pause' ? 0 : G.shake * 0.45, vx = G.vx = snap(G.cam.x - VW / 2 + rnd(-sh, sh)), vy = G.vy = snap(G.cam.y - VH / 2 + rnd(-sh, sh));
  cx.fillStyle = THEMES[G.floor].bg; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(-vx, -vy);
  const ax = Math.max(0, Math.floor(vx)), ay = Math.max(0, Math.floor(vy)), aw = Math.min(L.img.width - ax, Math.ceil(VW) + 2), ah = Math.min(L.img.height - ay, Math.ceil(VH) + 2);
  if (aw > 0 && ah > 0) cx.drawImage(L.img, ax, ay, aw, ah, ax, ay, aw, ah);
  const on = (x, y, m = 40) => x > vx - m && x < vx + VW + m && y > vy - m && y < vy + VH + m;
  if (L.lock) for (const [x, y] of L.lock.doors) cx.drawImage(SPR.prop.gateH, x * TS, y * TS);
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
  for (const h of L.halls) { const a = Math.min(h.a.fade, h.b.fade); if (h.a.cy === h.b.cy) cover(h.x, h.y - 1, h.w, h.h + 2, a); else cover(h.x - 1, h.y, h.w + 2, h.h, a); }
  for (const r of L.rooms) cover(r.x - 1, r.y - 1, r.w + 2, r.h + 2, r.fade);

  for (const b of G.pb) if (on(b.x, b.y, 12)) center(b.img, b.x, b.y, b.rot);
  for (const b of G.eb) if (on(b.x, b.y, 14)) center(b.img, b.x, b.y);
  for (const f of G.fx) drawFx(f);
  if (G.state === 'play' && G.near) drawPrompt(G.near);
  cx.restore();
}
function drawFx(f) {
  if (f.mote) { drawMote(f); return; }
  const q = 1 - f.t / f.life;
  if (f.kind === 'arc') { // jagged bolt, re-rolled every frame so it crackles
    const n = Math.max(3, Math.round(Math.hypot(f.x1 - f.x0, f.y1 - f.y0) / 9)), L = Math.hypot(f.x1 - f.x0, f.y1 - f.y0) || 1, px = -(f.y1 - f.y0) / L, py = (f.x1 - f.x0) / L, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, j = i && i < n ? rnd(-5, 5) : 0; pts.push([snap(f.x0 + (f.x1 - f.x0) * t + px * j), snap(f.y0 + (f.y1 - f.y0) * t + py * j)]); }
    cx.globalAlpha = Math.min(1, q * 2); cx.lineJoin = 'round';
    for (const [c, w] of [['#3f6fc4', 5], ['#ffe23a', 3], ['#ffffff', 1]]) { cx.strokeStyle = c; cx.lineWidth = w; cx.beginPath(); pts.forEach(([a, b], i) => i ? cx.lineTo(a, b) : cx.moveTo(a, b)); cx.stroke(); }
    cx.globalAlpha = 1; return;
  }
  if (f.kind === 'ring') { cx.globalAlpha = q; cx.strokeStyle = f.color; cx.lineWidth = 1 + 5 * q; cx.beginPath(); cx.arc(f.x, f.y, Math.max(1, f.R * Math.sqrt(1 - q)), 0, TAU); cx.stroke(); cx.globalAlpha = 1; }
  else if (f.kind === 'text') text(f.s, f.x, f.y, { c: f.color, a: 1, al: Math.min(1, q * 2) });
  else if (f.kind === 'flash') center(SPR.fx.star, f.x, f.y, G.t * 9, 1.7);
  else if (f.kind === 'cloud') { const r = Math.ceil((2 + f.s) * q); cx.fillStyle = '#d5e0d4'; cx.fillRect(snap(f.x - r), snap(f.y - r + 1), r * 2, r * 2); cx.fillStyle = '#fffbe8'; cx.fillRect(snap(f.x - r), snap(f.y - r), r * 2, r * 2 - 1); }
  else if (f.kind === 'dot') { cx.fillStyle = f.color; const s = Math.ceil(f.s * q); cx.fillRect(snap(f.x), snap(f.y), s, s); }
  else center(SPR.fx[f.kind], f.x, f.y, 0, q > 0.35 ? 1 : 0.6);
}
function drawPrompt(n) {
  let a = '', b = '', act;
  if (n.portal) { a = 'Rainbow puddle'; act = 'Dive in'; }
  else if (n.q && n.q.kind === 'table') act = 'Flip';
  else if (n.q) { act = 'Open'; a = n.q.what === 'gun' ? 'Toy chest' : 'Treat chest'; b = G.p.keys ? 'Uses 1 heart key' : 'Needs a heart key'; }
  else { const t = n.it.kind === 'gun' ? GUNS[n.it.id] : n.it.kind === 'item' ? ITEMS[n.it.id] : PICKUPS[n.it.id]; a = t.name; b = t.desc || ''; act = n.it.price ? 'Buy' : 'Take'; }
  const y = n.y - (act === 'Flip' ? 30 : 44);
  if (a) text(a, n.x, y - (b ? 20 : 10), { a: 1, c: '#ffe27a' });
  if (b) text(b, n.x, y - 10, { a: 1 });
  text(In.touch ? act : 'E - ' + act, n.x, y, { a: 1, c: '#8fe6ff' });
}
