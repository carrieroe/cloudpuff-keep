'use strict';
// The new look: the game's drawing functions, taught about the finer pixel grid, and the start-up that swaps the art in.
// The rules added since 1.1 live in newlook-rooms.js and newlook-weather.js.
// --- drawing functions that must scale the new art --------------------------------------------------------
const cardK = img => Math.max(1, Math.floor(43 * S / img.tall)) / S; // hero cards on the title screen: whole pixels, and always inside the box
const kOf = img => !img.art ? 1 : G.state === 'title' && img.tall ? cardK(img) : artK();
spr = function (img, x, y, sx = 1, sy = 1, rot = 0) { if (LIT.on && LIT.cast && img.width) castShadow(img, x, y, sx); img = facing(img, sx < 0); const k = kOf(img); if (img.tall && G.state === 'title') { sx /= sy > 1 ? sy : 1; sy = Math.min(sy, 1); } cx.save(); cx.translate(snap(x), snap(y)); if (rot) cx.rotate(rot); cx.scale(sx * k, sy * k); cx.drawImage(img, -img.width / 2, -img.height); cx.restore(); };
center = function (img, x, y, rot = 0, k = 1) {
  const a = img.art ? artK() : 1; if (!rot && k === 1) { cx.drawImage(img, snap(x - img.width * a / 2), snap(y - img.height * a / 2), img.width * a, img.height * a); return; }
  cx.save(); cx.translate(snap(x), snap(y)); cx.rotate(rot); cx.scale(k * a, k * a); cx.drawImage(img, -img.width / 2, -img.height / 2); cx.restore();
};
const _whiteOf = whiteOf; whiteOf = c => { const w = _whiteOf(c); w.art = c.art; w.tall = c.tall; return w; };

drawBroomRider = function (hero, x, y, f, tilt, k = 1) {
  const s = SPR.hero[hero], q = k === 1 ? artK() : Math.max(1, Math.floor(40 * k * S / 60)) / S; // the big one floats between title and cards, so it must not outgrow its space
  cx.save(); cx.translate(snap(x), snap(y)); cx.scale(f * q, q); cx.rotate(tilt);
  if (hero === 'witch') cx.drawImage(facing(SPR.ride, f < 0), -42, -58);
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
  beginLight(L);
  const ax = Math.max(0, Math.floor(vx)), ay = Math.max(0, Math.floor(vy)), aw = Math.min(L.img.width - ax, Math.ceil(VW) + 2), ah = Math.min(L.img.height - ay, Math.ceil(VH) + 2);
  if (L.look !== undefined) drawPlaces(L, vx, vy);
  else if (aw > 0 && ah > 0) cx.drawImage(L.img, ax, ay, aw, ah, ax, ay, aw, ah);
  const on = (x, y, m = 40) => x > vx - m && x < vx + VW + m && y > vy - m && y < vy + VH + m;
  if (L.lock) for (const [x, y] of L.lock.doors) L.look !== undefined ? spr(decorOf(L.look).gateC, (x + 0.5) * TS, (y + 1) * TS + 2) : cx.drawImage(SPR.prop.gateH, x * TS, y * TS);
  if (L.look !== undefined) { drawPools(L, on); drawPoofs(true); }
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
  list.push([G.p.y, drawPlayer]); if (L.look !== undefined) listGrass(L, on, list);
  list.sort((a, b) => a[0] - b[0]).forEach(([, f, o]) => f(o));
  LIT.on = false; applyLight(L); drawDust(L); drawMist(L);

  // sky covers everything not discovered yet
  const cover = (x, y, w, h, a) => {
    const X = x * TS, Y = y * TS;
    if (a <= 0 || X > vx + VW || X + w * TS < vx || Y > vy + VH || Y + h * TS < vy) return;
    cx.globalAlpha = a; cx.drawImage(L.sky, X, Y, w * TS, h * TS, X, Y, w * TS, h * TS); cx.globalAlpha = 1;
  };
  if (L.look === undefined) for (const h of L.halls) { const a = Math.min(h.a.fade, h.b.fade); if (h.a.cy === h.b.cy) cover(h.x, h.y - 1, h.w, h.h + 2, a); else cover(h.x - 1, h.y, h.w + 2, h.h, a); }
  if (L.look === undefined) for (const r of L.rooms) cover(r.x - 1, r.y - 1, r.w + 2, r.h + 2, r.fade);

  drawAuras();
  for (const b of G.pb) if (on(b.x, b.y, 12)) center(b.img, b.x, b.y, b.rot);
  for (const b of G.eb) if (on(b.x, b.y, 14)) center(b.img, b.x, b.y);
  applyGlow(L);
  for (const f of G.fx) drawFx(f);
  drawPoofs(false); drawWeather(L); drawHush();
  if (G.state === 'play' && G.near) drawPrompt(G.near);
  cx.restore();
};
// --- scoreboard: every run ends with a score, and the best fifty are kept on this device ---------------------------
const SCORES = { key: 'cloudpuff-scores', boost: [1, 1.5, 2], list: [], mine: null };
function loadScores() {
  let a = []; try { a = JSON.parse(localStorage.getItem(SCORES.key)); } catch (e) { /* storage unavailable or unreadable */ }
  SCORES.list = (Array.isArray(a) ? a : []).filter(q => q && Number.isFinite(q.score) && Number.isFinite(q.floor) && MODES[q.mode] && HEROES.some(h => h.name === q.hero)).slice(0, 50);
}
function scoreOf(r, floor, m, won) { // further is better, then foes, champions, rooms and candy; a win adds a bonus that grows with speed; harder modes multiply it all
  const raw = floor * 500 + r.kills * 10 + r.champs * 50 + r.rooms * 40 + r.candy * 5 + (won ? 3000 + Math.max(0, 1800 - Math.round(r.t)) : 0); return Math.round(raw * SCORES.boost[m]);
}
function addScore(won) {
  loadScores(); const me = SCORES.mine = { score: scoreOf(G.run, G.floor, G.diff, won), hero: G.p.hero.name, mode: G.diff, floor: G.floor + 1, won: !!won };
  const i = SCORES.list.findIndex(q => q.score < me.score); SCORES.rank = i < 0 ? SCORES.list.length : i; SCORES.list.splice(SCORES.rank, 0, me); SCORES.list.length = Math.min(50, SCORES.list.length);
  SCORES.at = G.t + (won ? 2.4 : 1.6); try { localStorage.setItem(SCORES.key, JSON.stringify(SCORES.list)); } catch (e) { /* storage unavailable */ }
}
// draw something at a whole multiple of the usual size, for phones where everything comes out small
function zoomed(z, f) {
  const was = [S, VW, VH, In.mx, In.my], from = btns.length; S *= z; VW /= z; VH /= z; In.mx /= z; In.my /= z; cx.setTransform(S, 0, 0, S, 0, 0); f();
  [S, VW, VH, In.mx, In.my] = was; cx.setTransform(S, 0, 0, S, 0, 0); for (const b of btns.slice(from)) { b.x *= z; b.y *= z; b.w *= z; b.h *= z; }
}
const tallZoom = () => VH > VW * 1.2 ? Math.max(1, Math.floor(VW / 310)) : 1;
// tall screens: hero and score on top, then big rows
function drawEndTall(won) {
  const s = SPR.hero[G.p.hero.id], r = G.run, me = SCORES.mine, w = Math.min(VW - 12, 344), x = (VW - w) / 2, y = Math.max(4, (VH - 392) / 2), py = y + 50, o = '#7460b0', age = Math.max(0, G.t - SCORES.at), top = SCORES.rank === 0;
  text(won ? 'You did it!' : 'Nap time...', VW / 2, y, { a: 1, k: 3, c2: won ? '#ffe27a' : '#c9c8f2' }); text(won ? 'Algo finally got his nap. Shh, tiptoe out.' : 'The clouds caught you. Try again after a snack.', VW / 2, y + 33, { a: 1 });
  panel(x, py, w, 276); const hx = x + 58, tx = x + 106 + (w - 106) / 2, q = jig(G.t * (won ? 8 : 3)) * (won ? 0.08 : 0.04), im = won ? s.happy : s.blink, k = Math.max(1, Math.round(74 * S / im.tall)) / S; shadow(hx, py + 84, 20);
  cx.save(); cx.translate(snap(hx), snap(py + 87)); cx.scale(k * (1 - q), k * (1 + q)); cx.drawImage(im, -im.width / 2, -im.height); cx.restore();
  text(top ? 'New best!' : 'Your score', tx, py + 18, { a: 1, k: 2, o, c: top ? '#ffe27a' : '#ffffff' }); text(Math.round(me.score * Math.min(1, age / 0.9)), tx, py + 44, { a: 1, k: 3, o });
  for (let i = 0; i < 6; i++) {
    const n = i === 5 && SCORES.rank > 5 ? SCORES.rank : i, e = SCORES.list[n] || (n === SCORES.rank ? me : null), ry = py + 96 + i * 29, mine = n === SCORES.rank, c = { k: 2, o: mine ? '#b0568c' : e ? o : '#c8bce8' };
    if (mine) { cx.fillStyle = mix('#ffe6a4', '#ffd0dc', 0.5 + 0.5 * Math.sin(G.t * 4)); cx.fillRect(snap(x + 6), snap(ry), snap(w - 12), 28); }
    text(n < 50 ? n + 1 : '50+', x + 38, ry + 5, { ...c, a: 2 }); if (!e) { text('...', x + 50, ry + 5, c); continue; }
    text(e.hero, x + 48, ry + 5, c); text(e.score, x + w - 12, ry + 5, { ...c, a: 2 });
    text(MODES[e.mode].name, x + w - 136, ry + 3, { o: deepOf(SOFT[MODES[e.mode].color]) }); text(e.won ? 'Won' : 'Floor ' + e.floor, x + w - 136, ry + 14, { o: c.o });
  }
  text(mode().name + '  Floor ' + (G.floor + 1) + '  ' + r.kills + ' popped  ' + r.candy + ' candies  ' + clock(r.t), VW / 2, py + 283, { a: 1, c: '#8fe6ff' });
  const bw = Math.min(150, (w - 10) / 2); button('Again', VW / 2 - bw - 4, py + 302, bw, startRun, { h: 36, k: 2 }); button('Title', VW / 2 + 4, py + 302, bw, () => { G.state = 'title'; }, { fill: '#5a64a8', h: 36, k: 2 });
}
const newDrawEnd = function (won) {
  veil(won ? 'rgba(60,70,150,.55)' : 'rgba(44,42,90,.7)'); if (!SCORES.mine) addScore(won);
  if (VH > VW * 1.2 && VH / tallZoom() > 400) return zoomed(tallZoom(), () => drawEndTall(won));
  zoomed(tallZoom(), () => {
    const y = Math.max(1, VH / 2 - 112), s = SPR.hero[G.p.hero.id], r = G.run, me = SCORES.mine, w = Math.min(VW - 12, 344), x = (VW - w) / 2, py = y + 49, lw = 98, o = '#7460b0', age = Math.max(0, G.t - SCORES.at);
    text(won ? 'You did it!' : 'Nap time...', VW / 2, y, { a: 1, k: 3, c2: won ? '#ffe27a' : '#c9c8f2' });
    text(won ? 'Algo finally got his nap. Shh, tiptoe out.' : 'The clouds caught you. Try again after a snack.', VW / 2, y + 33, { a: 1 });
    panel(x, py, w, 122);
    // left: the hero and this run's score, counting up
    const lx = x + lw / 2 + 2, q = jig(G.t * (won ? 8 : 3)) * (won ? 0.08 : 0.04), im = won ? s.happy : s.blink, k = Math.max(1, Math.floor(66 * S / im.tall)) / S; shadow(lx, py + 76, 18);
    cx.save(); cx.translate(snap(lx), snap(py + 79)); cx.scale(k * (1 - q), k * (1 + q)); cx.drawImage(im, -im.width / 2, -im.height); cx.restore();
    text(SCORES.rank === 0 ? 'New best!' : 'Your score', lx, py + 84, { a: 1, o, c: SCORES.rank === 0 ? '#ffe27a' : '#ffffff' }); text(Math.round(me.score * Math.min(1, age / 0.9)), lx, py + 97, { a: 1, k: 2, o });
    // right: the best runs so far; a run further down takes the last line with its own place
    const rx = x + lw + 6, rw = w - lw - 14; text('Scoreboard', rx + rw / 2, py + 6, { a: 1, o });
    for (let i = 0; i < 6; i++) {
      const n = i === 5 && SCORES.rank > 5 ? SCORES.rank : i, e = SCORES.list[n] || (n === SCORES.rank ? me : null), ry = py + 20 + i * 16, mine = n === SCORES.rank;
      if (mine) { const b = 0.5 + 0.5 * Math.sin(G.t * 4); cx.fillStyle = mix('#ffe6a4', '#ffd0dc', b); cx.fillRect(snap(rx), snap(ry), snap(rw), 15); }
      const c = { o: mine ? '#b0568c' : e ? o : '#c8bce8' }; text(n < 50 ? n + 1 : '50+', rx + 14, ry + 3, { ...c, a: 2 });
      if (!e) { text('...', rx + 22, ry + 3, c); continue; }
      text(e.hero, rx + 21, ry + 3, c); if (rw > 200) { text(MODES[e.mode].name, rx + 64, ry + 3, { o: deepOf(SOFT[MODES[e.mode].color]) }); text(e.won ? 'Won' : 'F' + e.floor, rx + rw - 62, ry + 3, c); }
      text(e.score, rx + rw - 4, ry + 3, { ...c, a: 2 });
    }
    text(mode().name + '  Floor ' + (G.floor + 1) + '  ' + r.kills + ' popped  ' + r.candy + ' candies  ' + clock(r.t), VW / 2, py + 127, { a: 1, c: '#8fe6ff' });
    button('Again', VW / 2 - 88, py + 143, 84, startRun); button('Title', VW / 2 + 4, py + 143, 84, () => { G.state = 'title'; }, { fill: '#5a64a8' });
  });
};

// phones held upright: the name on two big lines, the castle in full view below it, then a large Play button and large hero cards
const tallTitle = () => {
  if (VH < VW * 1.2 || VH < 500) return null; const big = Math.max(3, Math.floor((VW - 44) / textWidth('Cloudpuff'))), top = 38 + Math.max(0, VH - 620) * 0.14, play = VH - 240, end = top + big * 21;
  return { big, top, end, play, ground: play - 22 - Math.max(0, play - end - 200) * 0.18 };
};
function drawTitleTall() {
  const T = tallTitle(), k = Math.round(1.5 * S) / S, h = HEROES[G.sel], room = T.ground - T.end, hk = clamp(room / 110, room > 140 ? 1.6 : 1.4, 2.4), hy = T.ground - room * 0.3 + Math.sin(G.t * 2) * 3;
  drawNewSky(T); drawBroomRider(h.id, VW / 2, hy, 1, -0.1 + Math.sin(G.t * 2) * 0.04, hk);
  for (let i = 0; i < 4; i++) { const t = (G.t * 0.7 + i / 4) % 1; cx.globalAlpha = 1 - t; center(SPR.fx[i % 2 ? 'star' : 'heart'], VW / 2 - 30 * hk - t * 50, hy + Math.sin(i * 3 + t * 5) * 8); } cx.globalAlpha = 1;
  const name = { a: 1, k: T.big, c: '#ffffff', c2: '#ffe9a0', o: '#39407a' }; text('Cloudpuff', VW / 2, T.top, name); text('Keep', VW / 2, T.top + T.big * 10, name);
  button('Play', VW / 2 - Math.min(120, VW * 0.32), T.play, Math.min(240, VW * 0.64), openModes, { h: 50, k: 3 });
  const gap = 6, cw = Math.min(110, (VW - 16 - gap * 3) / 4), tot = cw * 4 + gap * 3, y = T.play + 62, ch = 104;
  HEROES.forEach((q, i) => {
    const x = (VW - tot) / 2 + i * (cw + gap), on = i === G.sel, H = SPR.hero[q.id], img = on ? H.happy : (G.t + i) % 3 < 0.14 ? H.blink : H.f[0], z = Math.max(1, Math.floor(Math.min(74 * S / H.f[0].tall, (cw + 8) * S / H.f[0].width))) / S, sq = Math.min(jig(G.t * (on ? 8 : 5) + i * 1.3), 0) * (on ? 0.08 : 0.04);
    panel(x, y, cw, ch, on ? '#ffe9a0' : '#fff9e2', on ? '#d9485a' : INK); shadow(x + cw / 2, y + 80, 17);
    cx.save(); cx.translate(snap(x + cw / 2), snap(y + 82)); cx.scale(z * (1 - sq), z * (1 + sq)); cx.drawImage(img, -img.width / 2, -img.height); cx.restore(); // only ever squashes down, so hats stay inside the card
    text(q.name, x + cw / 2, y + 84, { a: 1, k, o: '#7460b0' }); btns.push({ x, y, w: cw, h: ch, f: () => { G.sel = i; Snd.play('pop'); } });
  });
  const fit = s => textWidth(s) * k < VW - 10 ? k : 1, say = (s, yy) => text(s, VW / 2, yy, { a: 1, k: fit(s) });
  say(h.desc, y + ch + 9); say(h.hp / 2 + ' hearts' + (h.armor ? ', 1 shield' : ''), y + ch + 27);
  say(In.touch || matchMedia('(pointer: coarse)').matches ? 'Left thumb moves, right thumb aims' : 'WASD move   Mouse aim and fire', y + ch + 50);
  if (G.best) { const s = G.best.won ? MODES[G.best.mode || 0].name + ' clear: ' + clock(G.best.t) : 'Best: floor ' + G.best.floor + ', ' + G.best.kills + ' foes'; text(s, 8, 12, { k: textWidth(s) * k < VW - 112 ? k : 1 }); }
  button(Snd.muted ? 'Sound off' : 'Sound on', VW - 92, 6, 86, () => Snd.mute(), { fill: '#5a64a8', h: 28, k });
}
// the title screen and the pointer, with the new sky and sparkles
const drawTitlePage = function () {
  drawAhead();
  { const z = tallZoom(); let tall = 0; zoomed(z, () => { if (tallTitle()) { tall = 1; drawTitleTall(); } }); if (tall) return; }
  drawNewSky();
  const big = VW > 390 ? 4 : 3, k = VH < 360 ? 1 : 2;
  const ty = Math.max(4, Math.min(VH - 130 - k * 38 - big * 9, VH * 0.3)); // title a little above mid-screen, the hero floats between it and the cards
  const bob = Math.sin(G.t * 2) * 2, h = HEROES[G.sel], hy = ty + big * 9 + k * 39 + (k > 1 ? 7 : -1) + bob; // on short screens the hero sits close under the name, to leave Play some air
  drawBroomRider(h.id, VW / 2, hy, 1, -0.1 + Math.sin(G.t * 2) * 0.04, k);
  for (let i = 0; i < 4; i++) { const t = (G.t * 0.7 + i / 4) % 1; cx.globalAlpha = 1 - t; center(SPR.fx[i % 2 ? 'star' : 'heart'], VW / 2 - 30 * k - t * 50, hy + Math.sin(i * 3 + t * 5) * 8); } cx.globalAlpha = 1;
  text('Cloudpuff Keep', VW / 2, ty, { a: 1, k: big, c: '#ffffff', c2: '#ffe9a0', o: '#39407a' });
  const cw = Math.min(84, (VW - 20) / 4 - 4), tot = (cw + 4) * 4 - 4, ch = Math.max(54, ...HEROES.map(q => { const im = SPR.hero[q.id].f[0]; return Math.ceil(im.tall * cardK(im)) + 15; })), y = VH - 33 - ch; // boxes grow when the smallest whole-pixel hero is taller than usual
  HEROES.forEach((q, i) => {
    const x = (VW - tot) / 2 + i * (cw + 4), on = i === G.sel;
    panel(x, y, cw, ch, on ? '#ffe9a0' : over(x, y, cw, ch) ? '#ffffff' : '#fff9e2', on ? '#d9485a' : INK);
    const beat = jig(G.t * (on ? 8 : 5) + i * 1.3), H = SPR.hero[q.id];
    jelly(on ? H.happy : (G.t + i) % 3 < 0.14 ? H.blink : H.f[0], x + cw / 2, y + ch - 11, Math.min(beat, 0.15) * (on ? 0.1 : 0.05)); // mostly a downward squish, so hats and ears stay inside the box
    text(q.name, x + cw / 2, y + ch - 12, { a: 1, o: '#7460b0' });
    btns.push({ x, y, w: cw, h: ch, f: () => { G.sel = i; Snd.play('pop'); } });
  });
  text(h.desc + '  ' + h.hp / 2 + ' hearts' + (h.armor ? ', 1 shield' : ''), VW / 2, VH - 30, { a: 1 });
  // the one big button, between the broom and the heroes; it opens the mode pop-up
  const low = hy - bob + (k > 1 ? 8 : 12), ph = clamp(y - low - 6, 24, 30); button('Play', VW / 2 - 66, (low + y - ph) / 2, 132, openModes, { h: ph, k: 2 }); // midway between the two
  const hint = In.touch ? 'Left thumb moves, right thumb aims and fires' : 'WASD move   Mouse aim and fire   Space dodge   E use   Q hush bell   R reload';
  if (textWidth(hint) < VW - 8) text(hint, VW / 2, VH - 14, { a: 1 });
  if (G.best) text((G.best.won ? MODES[G.best.mode || 0].name + ' clear: ' + clock(G.best.t) : 'Best: floor ' + G.best.floor + ', ' + G.best.kills + ' foes'), 6, 9);
  button(Snd.muted ? 'Sound off' : 'Sound on', VW - 62, 5, 58, () => Snd.mute(), { fill: '#5a64a8', h: 18 });
};

// --- mode pop-up: Play opens it, choosing a mode starts the run -------------------------------------------------
const MODE_PAL = ['marsh', 'kettle', 'boo'];
let modesOpen = false, modeAt = 0, modeMx = 0, modeMy = 0;
function openModes() { modesOpen = true; modeAt = G.diff; modeMx = In.mx; modeMy = In.my; G.modeT = G.t; Snd.play('pop'); }
function closeModes() { modesOpen = false; Snd.play('pop'); }
function startMode(i) { modesOpen = false; if (i !== G.diff) setMode(i); startRun(); }
// tall screens (phones held upright): one big row per mode, each with its own description, so a single tap starts
function drawModesTall() {
  const w = Math.min(VW - 16, 340), rh = 78, gap = 8, n = MODES.length, h = 46 + n * (rh + gap) + 2, x = (VW - w) / 2, y = (VH - h) / 2 + Math.max(0, 0.12 - (G.t - G.modeT)) * 60, bw = w - 20, bx = x + 10;
  panel(x, y, w, h); const moved = In.mx !== modeMx || In.my !== modeMy; modeMx = In.mx; modeMy = In.my;
  text('Pick a mode', VW / 2, y + 13, { a: 1, k: 2, o: '#7460b0' });
  MODES.forEach((m, i) => {
    const by = y + 44 + i * (rh + gap); if (moved && over(bx, by, bw, rh)) modeAt = i;
    const on = !In.touch && i === modeAt, s = SPR.foe[MODE_PAL[i]], tone = SOFT[m.color], o = deepOf(tone), tx = bx + 64 + (bw - 68) / 2, q = jig(G.t * (on ? 8 : 4) + i) * 0.04;
    panel(bx, by, bw, rh, on || In.touch ? tone : mix(tone, '#ffffff', 0.5)); shadow(bx + 34, by + 64, 18); const img = on ? s.happy : s.f[0], big = Math.max(1, Math.round(58 * S / s.f[0].tall)) / S; // drawn directly: spr() would shrink it to hero-card size
    cx.save(); cx.translate(snap(bx + 34), snap(by + 68)); cx.scale(big * (1 - q), big * (1 + q)); cx.drawImage(img, -img.width / 2, -img.height); cx.restore();
    const lines = ['']; for (const word of m.desc.split(' ')) { const l = lines.length - 1, t = (lines[l] + ' ' + word).trim(); if (lines[l] && textWidth(t) > bw - 76) lines.push(word); else lines[l] = t; }
    const ty = by + (rh - 24 - lines.length * 13) / 2; text(m.name, tx, ty, { a: 1, k: 2, o }); lines.forEach((l, j) => text(l, tx, ty + 25 + j * 13, { a: 1, o }));
    btns.push({ x: bx, y: by, w: bw, h: rh, f: () => startMode(i) });
  });
  button('x', x + w - 29, y + 9, 22, closeModes, { h: 22, fill: '#5a64a8' });
  btns.push({ x, y, w, h, f: () => {} }, { x: 0, y: 0, w: VW, h: VH, f: closeModes });
}
function drawModes() {
  veil('rgba(52,40,110,.5)'); btns = [];
  if (VH > VW * 1.2 && VH > 320) return zoomed(tallZoom(), drawModesTall); // small phones get it at double size
  const w = Math.min(VW - 12, 316), h = 138, x = (VW - w) / 2, y = (VH - h) / 2 + Math.max(0, 0.12 - (G.t - G.modeT)) * 60, n = MODES.length, cw = (w - 20 - (n - 1) * 6) / n, cy = y + 48;
  panel(x, y, w, h); const moved = In.mx !== modeMx || In.my !== modeMy; modeMx = In.mx; modeMy = In.my; // the mouse only takes over from the keys when it moves
  MODES.forEach((m, i) => { const bx = x + 10 + i * (cw + 6); if (moved && over(bx, cy, cw, 62)) modeAt = i; });
  text('Pick a mode', VW / 2, y + 9, { a: 1, o: '#7460b0' }); text(MODES[modeAt].desc, VW / 2, y + 28, { a: 1, o: '#7460b0' });
  MODES.forEach((m, i) => {
    const bx = x + 10 + i * (cw + 6), on = i === modeAt, s = SPR.foe[MODE_PAL[i]]; const tone = SOFT[m.color]; panel(bx, cy, cw, 62, on ? tone : mix(tone, '#ffffff', 0.5));
    shadow(bx + cw / 2, cy + 43, 12); jelly(on ? s.happy : s.f[0], bx + cw / 2, cy + 44, jig(G.t * (on ? 8 : 4) + i) * (on ? 0.08 : 0.03));
    text(m.name, bx + cw / 2, cy + 48, { a: 1, o: deepOf(tone) });
    btns.push({ x: bx, y: cy, w: cw, h: 62, f: () => { if (In.touch && modeAt !== i) { modeAt = i; Snd.play('pop'); } else startMode(i); } }); // no hovering on a phone: first tap reads, second tap starts
  });
  text(In.touch ? 'Tap again to start' : 'Click to start, Esc to go back', VW / 2, y + h - 18, { a: 1, o: '#7460b0' });
  const bx = x + w - 21; button('x', bx, y + 5, 16, closeModes, { h: 16, fill: '#5a64a8' });
  btns.push({ x, y, w, h, f: () => {} }, { x: 0, y: 0, w: VW, h: VH, f: closeModes });
}
const newDrawTitle = function () {
  if (!modesOpen) return drawTitlePage();
  const mx = In.mx; In.mx = -999; drawTitlePage(); In.mx = mx; drawModes(); // nothing behind the pop-up reacts to the mouse
};
const _update = update; update = function (dt) {
  if (G.state !== 'title') { modesOpen = false; return _update(dt); }
  const H = In.hit, n = MODES.length, go = H.Enter || H.Space, step = (H.ArrowRight || H.KeyD || (modesOpen && (H.ArrowDown || H.KeyS)) ? 1 : 0) - (H.ArrowLeft || H.KeyA || (modesOpen && (H.ArrowUp || H.KeyW)) ? 1 : 0); G.t += dt;
  if (!modesOpen) { if (step) G.sel = (G.sel + step + HEROES.length) % HEROES.length; if (go) openModes(); return; }
  if (step) { modeAt = (modeAt + step + n) % n; Snd.play('pop'); }
  for (let i = 0; i < n; i++) if (H['Digit' + (i + 1)]) return startMode(i);
  if (H.Escape) closeModes(); else if (go) startMode(modeAt);
};
// The mouse pointer: a puffy white glove with one finger out. The finger wags over anything clickable and pokes on a click.
const HAND = { at: -1e9, tip: [4, 1] };
addEventListener('pointerdown', () => { HAND.at = performance.now(); });
function buildHand(down) { // down: the pointing finger is lowered
  const b = new Buf(36, 38), bean = (x0, y0, x1, y1, r) => [x0, y0, x1, y1, r], run = (list, g, dx, dy, c) => { for (const [x0, y0, x1, y1, r] of list) for (let i = 0; i <= 14; i++) if (r + g > 0.5) b.ell(x0 + (x1 - x0) * i / 14 + dx + 1, y0 + (y1 - y0) * i / 14 + dy + 1, r + g, r + g, u32(c)); };
  const finger = down ? bean(3.5, 9, 12, 14, 3.3) : bean(4.5, 4.2, 10.5, 14.5, 3.3), hand = [finger, bean(3.6, 18.6, 11, 20, 2.9), bean(14, 14.5, 21, 15.5, 7), bean(13, 10, 13, 10, 3.3), bean(17.6, 9.2, 17.6, 9.2, 3.3), bean(22.4, 10.4, 22.4, 10.4, 3.3), bean(15, 18, 21, 22, 5.6)], cuff = [bean(16.5, 27, 26.5, 21.5, 4.3)];
  run([...hand, ...cuff], 1.1, 0, 0, '#4c1c78'); run([bean(19.2, 28.2, 26.2, 24, 2.3)], 1.7, 0, 0, '#4c1c78'); run(hand, 0, 0, 0, '#d8a4f4'); run(hand, -0.7, 0.5, -0.6, '#ece0fa'); run(hand, -1.3, 0.9, -0.9, '#ffffff');
  for (const [x, y] of [[16, 8], [20.6, 8.4]]) b.rect(Math.round(x), Math.round(y), 1, 4, u32('#d4c8ee')); // soft creases between the curled fingers
  const C = u32('#d4c8ee'); for (let i = 0; i < 5; i++) b.put(9 + i, 18 - (i >> 2), C);
  run(cuff, 0.5, -0.2, -0.4, '#b8a8dc'); run(cuff, 0, 0, 0, '#e4dcf4'); run(cuff, -1.2, -0.6, -1, '#ffffff'); run([bean(19.2, 28.2, 26.2, 24, 2.3)], 0.6, 0, 0, '#ffffff'); run([bean(19.2, 28.2, 26.2, 24, 2.3)], 0, 0, 0, '#8c7cc0'); run([bean(20, 28.4, 26, 24.8, 1.5)], 0, 0, 0, '#b0a4dc'); return b.done();
}
const newDrawCursor = function () {
  if (In.touch) return; const now = performance.now(), k = artK(), x = In.mx, y = In.my, play = G.state === 'play', since = now - HAND.at, poke = since < 150 || (In.down && now % 180 < 100);
  if (!HAND.f) HAND.f = [buildHand(false), buildHand(true)];
  const over = !play && (q => q && q.w * q.h < VW * VH * 0.25)(btns.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h)), wag = play ? false : poke || (over ? now % 500 < 250 : now % 2400 > 2100);
  const away = poke ? -1 : 0; // in a fight the finger stays put, so the aim is always exactly at its tip
  if (play) { const r = 5 + Math.min(4, G.p.kick); for (const [c, o] of [[INK, 1], ['#ffffff', 0]]) { cx.fillStyle = c; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) cx.fillRect(snap(x + a - 1 - o / 2), snap(y + b - 1 - o / 2), 2 + o, 2 + o); } } // four aiming dots still open up with the kick of each shot
  if (since < 260) { const q = since / 260, r = (7 + q * 9) * k, d = q < 0.6 ? 3 : 2; for (let i = 0; i < 5; i++) { const a = Math.PI * (0.65 + i * 0.3), X = snap(x + Math.cos(a) * r - 1.5 * k), Y = snap(y + Math.sin(a) * r - 1.5 * k); cx.fillStyle = '#e0689c'; cx.fillRect(X - k, Y - k, (d + 2) * k, (d + 2) * k); cx.fillStyle = '#ffe27a'; cx.fillRect(X, Y, d * k, d * k); } } // little sparks on a click
  cx.drawImage(HAND.f[+wag], snap(x - (HAND.tip[0] - away) * k), snap(y - (HAND.tip[1] - away) * k), 36 * k, 38 * k);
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
  drawEnd = newDrawEnd; drawTitle = newDrawTitle; drawCursor = newDrawCursor; panel = newPanel; button = newButton; drawXpBar = newXpBar; drawHud = function () { drawForecast(); newDrawHud(); }; drawLevelUp = newDrawLevelUp; // ui.js has loaded by now
  for (const id of NEW_FOES) SPR.foe[id] = lazyPoses(id); for (const id of NEW_BOSSES) SPR.boss[id] = lazyPoses(id);
};
const _saveBest = saveBest; saveBest = won => { _saveBest(won); addScore(won); }; // the title shows the best run, the end screen the scoreboard
