'use strict';
// HUD, menus, input and the frame loop.

let btns = []; // clickable areas, rebuilt every frame by the draw functions
function panel(x, y, w, h, fill = '#fff9e2', edge = INK) {
  x = snap(x); y = snap(y); w = Math.round(w); h = Math.round(h);
  cx.fillStyle = edge; cx.fillRect(x + 2, y, w - 4, h); cx.fillRect(x, y + 2, w, h - 4); cx.fillRect(x + 1, y + 1, w - 2, h - 2);
  cx.fillStyle = fill; cx.fillRect(x + 2, y + 1, w - 4, h - 2); cx.fillRect(x + 1, y + 2, w - 2, h - 4);
}
const over = (x, y, w, h) => !In.touch && In.mx >= x && In.mx < x + w && In.my >= y && In.my < y + h;
function button(label, x, y, w, f, o = {}) {
  const h = o.h || 20, hot = over(x, y, w, h);
  panel(x, y, w, h, hot ? '#ffe27a' : o.fill || '#f08a9c');
  text(label, x + w / 2, y + h / 2 - 5 + (hot ? -1 : 0), { a: 1 });
  btns.push({ x, y, w, h, f });
}

// --- HUD --------------------------------------------------------------------------------
function drawHud() {
  const p = G.p, I = SPR.icon;
  let x = 6;
  for (let i = 0; i < p.maxhp; i += 2, x += 17) cx.drawImage(p.hp >= i + 2 ? I.heart : p.hp > i ? I.halfheart : I.noheart, x, 5);
  for (let i = 0; i < p.armor; i++, x += 17) cx.drawImage(I.armor, x, 5);
  for (let i = 0; i < p.blanks; i++) cx.drawImage(I.blank, 6 + i * 13, 24, 14, 14);
  cx.drawImage(I.key, 6, 41, 14, 14); text(p.keys, 22, 43);
  cx.drawImage(I.candy, 38, 41, 14, 14); text(p.candy, 54, 43);
  drawXpBar(6, 58);
  p.items.forEach((id, i) => cx.drawImage(I[id], 6 + (i % 4) * 15, 74 + Math.floor(i / 4) * 15, 14, 14));

  // weapon card, bottom right (raised above the touch buttons on phones)
  const w = p.guns[p.gi], gw = 74, gx = VW - gw - 6, gy = In.touch ? 76 : VH - 42;
  panel(gx, gy, gw, 36);
  cx.drawImage(SPR.gun[w.id], snap(gx + 5), snap(gy + 5), 42, 27);
  text(w.mag, gx + gw - 6, gy + 6, { a: 2, c: p.rel > 0 ? '#ffb0c0' : '#ffffff' });
  text(w.g.ammo ? w.ammo : 'inf', gx + gw - 6, gy + 19, { a: 2, c: '#8fe6ff' });
  if (p.guns.length > 1) for (let i = 0; i < p.guns.length; i++) { cx.fillStyle = INK; cx.fillRect(gx + 4 + i * 7, gy - 6, 5, 5); cx.fillStyle = i === p.gi ? '#ffe27a' : '#fff9e2'; cx.fillRect(gx + 5 + i * 7, gy - 5, 3, 3); }

  if (G.boss) {
    const bw = Math.min(240, VW - 190), bx = (VW - bw) / 2, by = In.touch ? 24 : VH - 22, q = clamp(G.boss.hp / G.boss.max, 0, 1);
    panel(bx, by, bw, 10, '#8a7fa8'); cx.fillStyle = '#f0607a'; cx.fillRect(snap(bx + 2), snap(by + 2), (bw - 4) * q, 6); cx.fillStyle = '#ffa0ac'; cx.fillRect(snap(bx + 2), snap(by + 2), (bw - 4) * q, 2);
    text(G.boss.d.name, VW / 2, by - 12, { a: 1 });
  }
  if (!In.k.Tab) drawMap(VW - 72, 6, 66, 50, 1);
}
// sparkle bar: fills as you scoop things off the ground, pulses on every pickup
function drawXpBar(x, y) {
  const p = G.p, w = 84, need = XP.need(p.lvl), full = G.state === 'levelup', pop = G.t - (G.xpT === undefined ? -9 : G.xpT);
  G.xpShow = full ? 1 : G.xpShow > p.xp / need + 0.5 ? 0 : (G.xpShow || 0) + (Math.min(1, p.xp / need) - (G.xpShow || 0)) * 0.2;
  panel(x, y, w, 11, '#8a7fa8'); const q = (w - 4) * clamp(G.xpShow, 0, 1);
  cx.fillStyle = pop < 0.12 ? '#ffffff' : '#ffd86a'; cx.fillRect(snap(x + 2), snap(y + 2), q, 7); cx.fillStyle = '#fff3b8'; cx.fillRect(snap(x + 2), snap(y + 2), q, 2);
  center(SPR.fx.star, x + 2 + q, y + 5.5, 0, 1 + Math.max(0, 0.25 - pop) * 3);
  text('Lv ' + p.lvl, x + w / 2, y + 1, { a: 1 });
}
function wrap(s, w) {
  const out = ['']; for (const word of s.split(' ')) { const t = out[out.length - 1], n = t ? t + ' ' + word : word; if (t && textWidth(n) > w) out.push(word); else out[out.length - 1] = n; }
  return out;
}
function drawLevelUp() {
  veil('rgba(57,64,122,.66)');
  const p = G.p, n = G.offer.length, w = Math.min(118, (VW - 12) / 3 - 6), lines = id => wrap(BUFFS[id].name, w - 8).length + wrap(BUFFS[id].desc, w - 8).length, tag = id => comboWith(id) ? wrap(COMBOS[comboWith(id)].name, w - 8) : [],
    h = Math.max(112, ...G.offer.map(id => 61 + (lines(id) + (comboWith(id) ? tag(id).length + 1 : 0)) * 10 + (comboWith(id) ? 5 : 0))), tot = n * (w + 6) - 6, y = Math.max(62, VH / 2 - 44);
  text('Level up!', VW / 2, y - 54, { a: 1, k: 3, c2: '#ffe9a0' });
  text('Pick a treat to keep for this run', VW / 2, y - 18, { a: 1 });
  let hint = '';
  G.offer.forEach((id, i) => {
    const b = BUFFS[id], x = (VW - tot) / 2 + i * (w + 6), hot = over(x, y, w, h), t = clamp((G.lvT - i * 0.07) * 4, 0, 1);
    const slide = (1 - t) * (1 - t) * 60, Y = y + slide - (hot ? 3 : 0), beat = jig(G.t * (hot ? 8 : 5) + i * 1.4), have = p.buffs[id] || 0;
    panel(x, Y, w, h, hot ? '#ffe9a0' : b.rare ? '#ffe4ee' : '#fff9e2', hot ? '#d9485a' : INK);
    shadow(x + w / 2, Y + 47, 14);
    spr(SPR.icon[b.icon], x + w / 2, Y + 46 - Math.max(0, beat) * 3, 2 * (1 - beat * 0.08), 2 * (1 + beat * 0.1));
    wrap(b.name, w - 8).forEach((s, j) => text(s, x + w / 2, Y + 54 + j * 10, { a: 1, c: b.rare ? '#ffb8d4' : '#ffe27a' }));
    const off = wrap(b.name, w - 8).length * 10;
    wrap(b.desc, w - 8).forEach((s, j) => text(s, x + w / 2, Y + 57 + off + j * 10, { a: 1 }));
    const T = tag(id), ty = Y + h - 5 - (T.length + 1) * 10;
    if (T.length) { cx.fillStyle = '#b48cff'; cx.fillRect(snap(x + 1), snap(ty - 2), w - 2, T.length * 10 + 14); text('Combo!', x + w / 2, ty, { a: 1, c: '#ffe27a' }); T.forEach((s, j) => text(s, x + w / 2, ty + 10 + j * 10, { a: 1 })); if (hot) hint = COMBOS[comboWith(id)].desc; }
    if (have) text('x' + have, x + w - 5, Y + 4, { a: 2, c: '#8fe6ff' });
    if (!In.touch) text(i + 1, x + 5, Y + 4, { c: '#8fe6ff' });
    btns.push({ x, y, w, h, f: () => pickBuff(i) });
  });
  text(hint || (In.touch ? 'Tap a card' : 'Click a card or press 1, 2 or 3'), VW / 2, y + h + 8, { a: 1, c: hint ? '#ffe27a' : '#c9c8f2' });
}
function drawMap(x, y, w, h, k) {
  const L = G.L, cw = 13 * k, ch = 10 * k, here = G.room || L.start;
  cx.save(); cx.beginPath(); cx.rect(x, y, w, h); cx.clip();
  cx.fillStyle = 'rgba(44,42,90,' + (k > 1 ? 0.7 : 0.28) + ')'; cx.fillRect(x, y, w, h);
  const c = k > 1 ? { cx: (Math.min(...L.rooms.map(r => r.cx)) + Math.max(...L.rooms.map(r => r.cx))) / 2, cy: (Math.min(...L.rooms.map(r => r.cy)) + Math.max(...L.rooms.map(r => r.cy))) / 2 } : here;
  const px = r => x + w / 2 + (r.cx - c.cx) * cw, py = r => y + h / 2 + (r.cy - c.cy) * ch;
  const known = r => r.seen || r.links.some(o => o.seen);
  cx.fillStyle = '#a3a2da';
  for (const r of L.rooms) for (const o of r.links) if (o.id > r.id && (r.seen || o.seen)) cx.fillRect(snap(Math.min(px(r), px(o)) - k), snap(Math.min(py(r), py(o)) - k), Math.abs(px(r) - px(o)) + 2 * k, Math.abs(py(r) - py(o)) + 2 * k);
  for (const r of L.rooms) if (known(r)) {
    const rw = 10 * k, rh = 7 * k, X = snap(px(r) - rw / 2), Y = snap(py(r) - rh / 2);
    cx.fillStyle = r === here ? '#ffffff' : INK; cx.fillRect(X - 1, Y - 1, rw + 2, rh + 2);
    cx.fillStyle = !r.seen ? '#77749c' : { boss: '#f0607a', shop: '#ffe27a', gun: '#ff9ec4', item: '#8fd0f0' }[r.type] || (r.cleared ? '#fff9e2' : '#c9c8f2'); cx.fillRect(X, Y, rw, rh);
    const mark = r.seen ? { boss: '!', shop: '$', gun: 'G', item: 'T' }[r.type] : '?';
    if (k > 1 && mark) text(mark, px(r), py(r) - 5, { a: 1 });
  }
  cx.restore();
}
function drawBanner() {
  const m = G.msg; if (!m || G.state === 'dead' || G.state === 'win') return;
  const al = Math.min(1, m.t * 3, (2.6 - m.t) * 6 + 0.05), y = VH * 0.2;
  text(m.a, VW / 2, y, { a: 1, k: textWidth(m.a) * 2 < VW - 20 ? 2 : 1, al, c: '#ffffff', c2: '#ffe9a0' });
  text(m.b, VW / 2, y + 24, { a: 1, al });
}
function drawCursor() {
  if (In.touch) return;
  const x = In.mx, y = In.my;
  if (G.state !== 'play') { cx.drawImage(SPR.fx.star, snap(x - 4), snap(y - 4)); return; }
  const r = 5 + Math.min(4, G.p.kick);
  for (const [c, o] of [[INK, 1], ['#ffffff', 0]]) { cx.fillStyle = c; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) cx.fillRect(snap(x + a - (b ? 1 : 2) - o), snap(y + b - (b ? 2 : 1) - o), (b ? 2 : 4) + o * 2, (b ? 4 : 2) + o * 2); }
  cx.fillStyle = '#ff5f7f'; cx.fillRect(snap(x - 1), snap(y - 1), 2, 2);
}

// --- screens -------------------------------------------------------------------------------
function drawSky() {
  cx.fillStyle = '#55c8f7'; cx.fillRect(0, 0, VW, VH);
  cx.fillStyle = '#7ad6fa'; cx.fillRect(0, VH * 0.55, VW, VH);
  const C = SPR.cloud[0];
  for (let i = 0; i < 9; i++) { const k = 1 + (i % 3), img = C[i % 3], w = img.width * k, sp = VW + w + 60; cx.drawImage(img, snap(((i * 137 + G.t * (3 + i % 3 * 3)) % sp) - w), snap((i * 71) % (VH * 0.75) - 20), w, img.height * k); }
  // one big cream cloud bank behind the cards, with the palm island in front
  for (let i = -1; i < VW / 120 + 1; i++) cx.drawImage(C[2], snap(i * 120), snap(VH - 116), 256, 116);
  cx.fillStyle = '#e0e9da'; cx.fillRect(0, VH - 18, VW, 18);
}
function drawTitle() {
  drawSky();
  { const tw = SPR.tower, q = VH < 360 ? 1 : 2; cx.drawImage(tw, snap(VW / 2 - tw.width * q / 2), snap(VH - 100 - tw.height * q), tw.width * q, tw.height * q); }
  const big = VW > 390 ? 4 : 3, k = VH < 360 ? 1 : 2;
  const ty = Math.max(4, Math.min(VH - 130 - k * 38 - big * 9, VH * 0.3)), off = Math.min(VW / 2 - 4, 236); // title a little above mid-screen, the hero floats between it and the cards
  const bob = Math.sin(G.t * 2) * 2, h = HEROES[G.sel], hy = ty + big * 9 + k * 39 + 7 + bob;
  cx.drawImage(SPR.palms[0], snap(VW / 2 - off), snap(VH - 160)); cx.drawImage(SPR.palms[1], snap(VW / 2 + off - 44), snap(VH - 156));
  drawBroomRider(h.id, VW / 2, hy, 1, -0.1 + Math.sin(G.t * 2) * 0.04, k);
  for (let i = 0; i < 4; i++) { const t = (G.t * 0.7 + i / 4) % 1; cx.globalAlpha = 1 - t; cx.drawImage(SPR.fx[i % 2 ? 'star' : 'heart'], snap(VW / 2 - 30 * k - t * 50), snap(hy + Math.sin(i * 3 + t * 5) * 8)); } cx.globalAlpha = 1;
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
}
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function veil(c = 'rgba(44,42,90,.6)') { cx.fillStyle = c; cx.fillRect(0, 0, VW, VH); }
function drawEnd(won) {
  veil(won ? 'rgba(60,70,150,.55)' : 'rgba(44,42,90,.7)');
  const y = VH / 2 - 92, s = SPR.hero[G.p.hero.id], r = G.run;
  text(won ? 'You did it!' : 'Nap time...', VW / 2, y, { a: 1, k: 3, c2: won ? '#ffe27a' : '#c9c8f2' });
  text(won ? 'Algo finally got his nap. Shh, tiptoe out.' : 'The clouds caught you. Try again after a snack.', VW / 2, y + 36, { a: 1 });
  cx.save(); cx.translate(snap(VW / 2), y + 116); { const q = jig(G.t * (won ? 8 : 3)) * (won ? 0.1 : 0.05); cx.scale(2 * (1 - q), 2 * (1 + q)); } const im = won ? s.happy : s.blink; cx.drawImage(im, -im.width / 2, -im.height); cx.restore();
  text(mode().name + '   Floor ' + (G.floor + 1) + '   ' + r.kills + ' foes popped   ' + r.candy + ' candies   ' + clock(r.t), VW / 2, y + 124, { a: 1, c: '#8fe6ff' });
  if (G.isBest) text('New best run!', VW / 2, y + 138, { a: 1, c: '#ffe27a' });
  button('Again', VW / 2 - 88, y + 154, 84, startRun); button('Title', VW / 2 + 4, y + 154, 84, () => { G.state = 'title'; }, { fill: '#5a64a8' });
}
function drawPause() {
  veil(); const y = VH / 2 - 92;
  text('Paused', VW / 2, y, { a: 1, k: 3 }); text(THEMES[G.floor].name + ', floor ' + (G.floor + 1) + ' of ' + (LAST_FLOOR + 1) + ', ' + mode().name, VW / 2, y + 23, { a: 1, c: '#8fe6ff' });
  const rows = [['Move', 'WASD or arrows'], ['Aim and fire', 'Mouse'], ['Dodge (nothing can hurt you)', 'Space or right click'], ['Flip tables, open, buy', 'E'], ['Hush bell (clears bullets)', 'Q'], ['Reload', 'R'], ['Switch toys', 'Wheel or 1 to 9'], ['Big map', 'Hold Tab'], ['Mute', 'M']];
  rows.forEach(([a, b], i) => { text(a, VW / 2 - 6, y + 34 + i * 11, { a: 2, c: '#ffe27a' }); text(b, VW / 2 + 6, y + 34 + i * 11); });
  button('Resume', VW / 2 - 88, y + 146, 84, () => { G.state = 'play'; }); button('Quit run', VW / 2 + 4, y + 146, 84, () => { G.state = 'title'; }, { fill: '#5a64a8' });
  if (G.p.combos.length) wrap('Combos: ' + G.p.combos.map(c => COMBOS[c].name).join(', '), Math.min(VW - 24, 290)).forEach((s, i) => text(s, VW / 2, y + 172 + i * 10, { a: 1, c: '#ffb8d4' }));
}
function drawIntro() {
  const d = G.boss.d, q = clamp((2.4 - G.introT) * 4, 0, 1), y = VH * 0.68;
  cx.fillStyle = '#39407a'; cx.fillRect(0, 0, VW, 18 * q); cx.fillRect(0, VH - 18 * q, VW, 18);
  cx.fillStyle = 'rgba(232,96,106,.92)'; cx.fillRect(0, y - 8, VW * q, 46); cx.fillStyle = '#ffe27a'; cx.fillRect(0, y - 8, VW * q, 2); cx.fillRect(0, y + 36, VW * q, 2);
  text(d.name, VW / 2 + (1 - q) * 200, y - 2, { a: 1, k: textWidth(d.name) * 3 < VW ? 3 : 2 }); text(d.title, VW / 2 - (1 - q) * 200, y + 24, { a: 1, c: '#ffe9a0' });
}

// --- touch sticks ------------------------------------------------------------------------------
const sticks = {};
const touchButtons = () => [['Dodge', VW - 44, VH - 118, 'roll'], ['Use', VW - 88, VH - 118, 'use'], ['Bell', VW - 132, VH - 118, 'KeyQ'], ['Swap', VW - 44, 120, 'next'], ['II', VW / 2 - 18, 4, 'Escape']];
function drawTouch() {
  for (const [l, x, y] of touchButtons()) { cx.globalAlpha = 0.8; panel(x, y, 38, l === 'II' ? 18 : 26, '#5a64a8'); cx.globalAlpha = 1; text(l, x + 19, y + (l === 'II' ? 4 : 8), { a: 1 }); }
  for (const id in sticks) { const s = sticks[id]; cx.globalAlpha = 0.4; cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(s.x0, s.y0, 24, 0, TAU); cx.fill(); cx.globalAlpha = 0.8; cx.beginPath(); cx.arc(s.x0 + s.x * 24, s.y0 + s.y * 24, 10, 0, TAU); cx.fill(); cx.globalAlpha = 1; }
}

// --- frame ----------------------------------------------------------------------------------------
function draw() {
  cx.setTransform(S, 0, 0, S, 0, 0); cx.imageSmoothingEnabled = false; btns = [];
  const s = G.state;
  if (s === 'title') drawTitle();
  else {
    drawWorld();
    if (s === 'intro') drawIntro();
    else if (s === 'play' || s === 'pause' || s === 'levelup' || s === 'winning' || s === 'fade') drawHud();
    if (s !== 'intro' && s !== 'pause' && s !== 'levelup') drawBanner();
    if (s === 'play' && In.touch) drawTouch();
    if (s === 'play' && In.k.Tab) { const w = Math.min(VW - 40, 280), h = Math.min(VH - 40, 170); drawMap((VW - w) / 2, (VH - h) / 2, w, h, 3); }
    if (G.hurtT > 0) veil('rgba(255,90,120,' + G.hurtT * 0.6 + ')');
    if (s === 'fade') veil('rgba(255,249,226,' + Math.min(1, G.fadeT * 2) + ')');
    if (s === 'pause') drawPause();
    if (s === 'levelup') drawLevelUp();
    if (s === 'dead' || s === 'win') drawEnd(s === 'win');
  }
  drawCursor();
}
function frame(dt) {
  if (In.click && G.state !== 'play') { const b = btns.find(q => In.mx >= q.x && In.mx < q.x + q.w && In.my >= q.y && In.my < q.y + q.h); if (b) { b.f(); In.click = false; In.down = false; } }
  if (In.hit.KeyM) Snd.mute();
  update(dt); draw();
  In.hit = {}; In.click = false;
}
let lastT = 0;
function loop(t) { const dt = Math.min(0.033, (t - lastT) / 1000 || 0.016); lastT = t; frame(dt); requestAnimationFrame(loop); }

// --- input ------------------------------------------------------------------------------------------
const pos = e => { In.mx = e.clientX * In.scale; In.my = e.clientY * In.scale; };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  Snd.init(); if (!e.repeat) In.hit[e.code] = true; In.k[e.code] = true; In.touch = false;
});
addEventListener('keyup', e => { In.k[e.code] = false; });
addEventListener('blur', () => { In.k = {}; In.down = false; if (G.state === 'play') G.state = 'pause'; });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { In.hit[e.deltaY > 0 ? 'next' : 'prev'] = true; e.preventDefault(); }, { passive: false });
cv.addEventListener('pointerdown', e => {
  Snd.init(); In.touch = e.pointerType === 'touch'; pos(e); e.preventDefault(); window.focus();
  if (!In.touch) { if (e.button === 2) In.hit.roll = true; else if (e.button === 0) In.down = In.click = true; return; }
  if (G.state !== 'play') { In.click = true; return; }
  const b = touchButtons().find(([l, x, y]) => In.mx > x - 3 && In.mx < x + 41 && In.my > y - 3 && In.my < y + (l === 'II' ? 21 : 29));
  if (b) { In.hit[b[3]] = true; return; }
  sticks[e.pointerId] = { x0: In.mx, y0: In.my, x: 0, y: 0, side: In.mx < VW / 2 ? 'mv' : 'aim' }; syncSticks();
});
addEventListener('pointermove', e => {
  const s = sticks[e.pointerId]; pos(e); if (!s) return;
  let x = (In.mx - s.x0) / 24, y = (In.my - s.y0) / 24; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  s.x = x; s.y = y; syncSticks();
});
const lift = e => { if (e.pointerType !== 'touch' && e.button !== 2) In.down = false; delete sticks[e.pointerId]; syncSticks(); };
addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
function syncSticks() { In.mv = In.aim = null; for (const id in sticks) In[sticks[id].side] = sticks[id]; }

// --- boot ---------------------------------------------------------------------------------------------
buildSprites(); buildStorybook(); buildCast(); buildFx(); buildUpper();
try { G.best = JSON.parse(localStorage.getItem('cloudpuff-best')); } catch (e) { /* storage unavailable */ }
try { const i = MODES.findIndex(m => m.id === localStorage.getItem('cloudpuff-mode')); if (i >= 0) G.diff = i; } catch (e) { /* storage unavailable */ }
addEventListener('resize', resize); resize();
requestAnimationFrame(loop);
