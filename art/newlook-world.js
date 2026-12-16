'use strict';
// New-look test copy: the game's drawing functions, taught about the finer pixel grid, and the start-up that swaps the art in.
// No game rules change here.
// --- drawing functions that must scale the new art --------------------------------------------------------
const cardK = img => Math.max(1, Math.floor(43 * S / img.tall)) / S; // hero cards on the title screen: whole pixels, and always inside the box
const kOf = img => !img.art ? 1 : G.state === 'title' && img.tall ? cardK(img) : artK();
spr = function (img, x, y, sx = 1, sy = 1, rot = 0) { const k = kOf(img); if (img.tall && G.state === 'title') { sx /= sy > 1 ? sy : 1; sy = Math.min(sy, 1); } cx.save(); cx.translate(snap(x), snap(y)); if (rot) cx.rotate(rot); cx.scale(sx * k, sy * k); cx.drawImage(img, -img.width / 2, -img.height); cx.restore(); };
center = function (img, x, y, rot = 0, k = 1) {
  const a = img.art ? artK() : 1; if (!rot && k === 1) { cx.drawImage(img, snap(x - img.width * a / 2), snap(y - img.height * a / 2), img.width * a, img.height * a); return; }
  cx.save(); cx.translate(snap(x), snap(y)); cx.rotate(rot); cx.scale(k * a, k * a); cx.drawImage(img, -img.width / 2, -img.height / 2); cx.restore();
};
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
  if (L.look !== undefined) drawPlaces(L, vx, vy);
  else if (aw > 0 && ah > 0) cx.drawImage(L.img, ax, ay, aw, ah, ax, ay, aw, ah);
  const on = (x, y, m = 40) => x > vx - m && x < vx + VW + m && y > vy - m && y < vy + VH + m;
  if (L.lock) for (const [x, y] of L.lock.doors) L.look !== undefined ? spr(decorOf(L.look).gateC, (x + 0.5) * TS, (y + 1) * TS + 2) : cx.drawImage(SPR.prop.gateH, x * TS, y * TS);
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
  if (L.look === undefined) for (const h of L.halls) { const a = Math.min(h.a.fade, h.b.fade); if (h.a.cy === h.b.cy) cover(h.x, h.y - 1, h.w, h.h + 2, a); else cover(h.x - 1, h.y, h.w + 2, h.h, a); }
  if (L.look === undefined) for (const r of L.rooms) cover(r.x - 1, r.y - 1, r.w + 2, r.h + 2, r.fade);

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

// copies of the title screen and the pointer, with the new sky and sparkles
const newDrawTitle = function () {
  drawAhead();
  drawNewSky();
  const big = VW > 390 ? 4 : 3, k = VH < 360 ? 1 : 2;
  const ty = Math.max(4, Math.min(VH - 130 - k * 38 - big * 9, VH * 0.3)); // title a little above mid-screen, the hero floats between it and the cards
  const bob = Math.sin(G.t * 2) * 2, h = HEROES[G.sel], hy = ty + big * 9 + k * 39 + 7 + bob;
  drawBroomRider(h.id, VW / 2, hy, 1, -0.1 + Math.sin(G.t * 2) * 0.04, k);
  for (let i = 0; i < 4; i++) { const t = (G.t * 0.7 + i / 4) % 1; cx.globalAlpha = 1 - t; center(SPR.fx[i % 2 ? 'star' : 'heart'], VW / 2 - 30 * k - t * 50, hy + Math.sin(i * 3 + t * 5) * 8); } cx.globalAlpha = 1;
  text('Cloudpuff Keep', VW / 2, ty, { a: 1, k: big, c: '#ffffff', c2: '#ffe9a0', o: '#39407a' });
  const cw = Math.min(84, (VW - 20) / 4 - 4), tot = (cw + 4) * 4 - 4, y = VH - 112;
  HEROES.forEach((q, i) => {
    const x = (VW - tot) / 2 + i * (cw + 4), on = i === G.sel;
    panel(x, y, cw, 54, on ? '#ffe9a0' : over(x, y, cw, 54) ? '#ffffff' : '#fff9e2', on ? '#d9485a' : INK);
    const beat = jig(G.t * (on ? 8 : 5) + i * 1.3), H = SPR.hero[q.id];
    jelly(on ? H.happy : (G.t + i) % 3 < 0.14 ? H.blink : H.f[0], x + cw / 2, y + 43, Math.min(beat, 0.15) * (on ? 0.1 : 0.05)); // mostly a downward squish, so hats and ears stay inside the box
    text(q.name, x + cw / 2, y + 42, { a: 1 });
    btns.push({ x, y, w: cw, h: 54, f: () => { G.sel = i; Snd.play('pop'); } });
  });
  const M = mode(), mx = VW / 2 + 46; // picking a mode shows what it does in place of the hero line
  text(over(mx, VH - 42, 78, 20) || G.t - (G.diffT ?? -9) < 2.5 ? M.desc : h.desc + '  ' + h.hp / 2 + ' hearts' + (h.armor ? ', 1 shield' : ''), VW / 2, VH - 55, { a: 1 });
  button(M.name, mx, VH - 42, 78, () => setMode(G.diff + 1), { fill: M.color });
  button('Play', VW / 2 - 42, VH - 42, 84, startRun);
  const hint = In.touch ? 'Left thumb moves, right thumb aims and fires' : 'WASD move   Mouse aim and fire   Space dodge   E use   Q hush bell   R reload';
  if (textWidth(hint) < VW - 8) text(hint, VW / 2, VH - 14, { a: 1 });
  if (G.best) text((G.best.won ? MODES[G.best.mode || 0].name + ' clear: ' + clock(G.best.t) : 'Best: floor ' + G.best.floor + ', ' + G.best.kills + ' foes'), 6, VH - 37);
  button(Snd.muted ? 'Sound off' : 'Sound on', VW - 62, VH - 41, 58, () => Snd.mute(), { fill: '#5a64a8', h: 18 });
};
const newDrawCursor = function () {
  if (In.touch) return;
  const x = In.mx, y = In.my;
  if (G.state !== 'play') { center(SPR.fx.star, x, y); return; }
  const r = 5 + Math.min(4, G.p.kick);
  for (const [c, o] of [[INK, 1], ['#ffffff', 0]]) { cx.fillStyle = c; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) cx.fillRect(snap(x + a - (b ? 1 : 2) - o), snap(y + b - (b ? 2 : 1) - o), (b ? 2 : 4) + o * 2, (b ? 4 : 2) + o * 2); }
  cx.fillStyle = '#ff5f7f'; cx.fillRect(snap(x - 1), snap(y - 1), 2, 2);
};

// --- start-up ----------------------------------------------------------------------------------------------
function buildTreats() {
  for (const k in ICONS) SPR.icon[k] = artOf(ICONS[k]); for (const k in GUNS5) SPR.gun[k] = artOf(GUNS5[k]); for (const k in SHOTS) SPR.bullet[k] = artOf(SHOTS[k]); for (const k in SPARKS) SPR.fx[k] = artOf(SPARKS[k]);
  SPR.small = { candy: artOf(SMALL.candy) }; const P = SPR.prop, A = k => artOf(PROPS5[k]);
  P.chest = { item: [A('item0'), A('item1')], gun: [A('gun0'), A('gun1')] }; P.pedestal = A('pedestal'); P.spawn = A('spawn'); P.portal = [0, 1, 2, 3].map(f => artOf(portalArt(f)));
  P.keeper = { f: [0, 1, 2, 3].map(f => artOf(keeper5(f))), blink: artOf(keeper5(0, 'blink')) }; buildShots();
}
const _resize = resize; resize = function () { _resize(); if (SPR.foeB.ball) buildShots(); };
buildCast = () => {}; // the old characters are not used here, and drawing them takes seconds

buildUpper = function () {
  buildNewCast(); buildTreats();
  drawEnd = newDrawEnd; drawTitle = newDrawTitle; drawCursor = newDrawCursor; panel = newPanel; drawXpBar = newXpBar; drawHud = newDrawHud; // ui.js has loaded by now
  for (const id of NEW_FOES) SPR.foe[id] = lazyPoses(id); for (const id of NEW_BOSSES) SPR.boss[id] = lazyPoses(id);
};
saveBest = () => {}; // the test copy never touches the real game's best run
