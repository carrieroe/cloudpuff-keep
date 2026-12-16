'use strict';
// World simulation: player, bullets, rooms, pickups. Drawing lives in render.js and ui.js.

const G = { state: 'title', t: 0, floor: 0, sel: 0, diff: 1, zones: [], L: null, p: null, foes: [], spawns: [], pops: [], pb: [], eb: [], fx: [], items: [], portal: null, cam: { x: 0, y: 0 }, vx: 0, vy: 0, shake: 0, stop: 0, boss: null, msg: null, best: null };
const In = { k: {}, hit: {}, mx: 240, my: 100, down: false, click: false, touch: false, mv: null, aim: null, scale: 1 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// --- run setup -----------------------------------------------------------------
function startRun() {
  const h = HEROES[G.sel];
  G.p = { hero: h, x: 0, y: 0, r: 5, hp: h.hp, maxhp: h.hp, armor: h.armor, blanks: h.blanks, keys: 1, candy: 0, xp: 0, lvl: 1, buffs: {}, combos: [], rush: 0, guns: [], gi: 0, items: [], inv: 0, roll: 0, rollCd: 0, hopAsk: 0, vx: 0, vy: 0, rx: 0, ry: 0, rel: 0, cd: 0, aim: 0, walk: 0, moving: false, kick: 0,
    st: { spd: h.spd, dmg: 1, rate: 1, reload: 1, mag: 1, bspd: 1, bounce: 0, pierce: 0, homing: 0, extra: 0, luck: 0, magnet: 1, rollDmg: 0, rollCd: 1, thorns: 0, candy: 1, blanks: 0 } };
  G.run = { t: 0, kills: 0, rooms: 0, candy: 0, champs: 0 };
  G.offered = new Set([h.gun]); G.isBest = false;
  addGun(h.gun, true); if (h.item) addItem(h.item, true);
  enterFloor(0);
}
function enterFloor(f) {
  G.floor = f; G.L = genFloor(f);
  Object.assign(G, { foes: [], spawns: [], pops: [], zones: [], pb: [], eb: [], fx: [], items: [], portal: null, boss: null, near: null, state: 'play', stop: 0, shake: 0 });
  const s = G.L.start, p = G.p;
  p.x = (s.mx + 0.5) * TS; p.y = (s.my + 0.5) * TS; p.inv = 1; p.blink = false; p.roll = p.vx = p.vy = 0; s.seen = s.cleared = true; s.fade = 0;
  if (f) { p.keys++; p.hp = Math.min(p.maxhp, p.hp + mode().rest); p.blanks = Math.max(p.blanks, p.hero.blanks + p.st.blanks); }
  for (const r of G.L.rooms) {
    const x = (r.mx + 0.5) * TS, y = (r.my + 0.5) * TS;
    if (r.type === 'gun' || r.type === 'item') { r.cleared = true; r.props.push({ kind: 'chest', what: r.type, x, y, w: 24, h: 12, room: r }); }
    if (r.type === 'shop') {
      r.cleared = true;
      r.props.push({ kind: 'keeper', x, y: y - 34, w: 30, h: 14, room: r });
      const stock = [['pickup', 'heart'], ['pickup', pick(['key', 'armor'])], ['pickup', pick(['ammo', 'blank'])], ['item', rollItem()], ['gun', rollGun()]];
      stock.forEach(([kind, id], i) => drop(kind, id, x + (i - 2) * 42, y + 18, { ped: 1, room: r, price: kind === 'pickup' ? PICKUPS[id].price : kind === 'item' ? 48 : 45 + GUNS[id].tier * 10 }));
    }
  }
  G.cam.x = p.x; G.cam.y = p.y;
  banner(THEMES[f].name, 'Floor ' + (f + 1) + ' of ' + (LAST_FLOOR + 1) + ', ' + mode().name);
  Snd.song = f; Snd.boss = false; Snd.step = 0;
}
function rollGun() {
  const all = Object.keys(GUNS).filter(k => GUNS[k].tier > 0), fresh = all.filter(k => !G.offered.has(k) && (GUNS[k].tier < 2 || Math.random() < 0.35 + G.floor * 0.3));
  const id = pick(fresh.length ? fresh : all); G.offered.add(id); return id;
}
function rollItem() {
  const all = Object.keys(ITEMS), fresh = all.filter(k => !G.offered.has(k) && !G.p.items.includes(k));
  const id = pick(fresh.length ? fresh : all); G.offered.add(id); return id;
}
const magSize = w => Math.round(w.g.mag * G.p.st.mag);
const banner = (a, b) => { G.msg = { a, b, t: 2.6 }; };
function addGun(id, quiet) {
  const p = G.p, g = GUNS[id], own = p.guns.findIndex(w => w.id === id);
  if (own >= 0) { p.guns[own].ammo += g.ammo; p.gi = own; } else { const w = { id, g, ammo: g.ammo, mag: 0 }; w.mag = magSize(w); p.guns.push(w); p.gi = p.guns.length - 1; }
  p.rel = 0; if (!quiet) { banner(g.name, g.desc); Snd.play('bigget'); }
}
function addItem(id, quiet) {
  const p = G.p; p.items.push(id); ITEMS[id].f(p);
  if (!quiet) { banner(ITEMS[id].name, ITEMS[id].desc); Snd.play('bigget'); }
}

// --- collision -------------------------------------------------------------------
function tileSolid(x, y) {
  const L = G.L, i = Math.floor(y / TS) * L.W + Math.floor(x / TS);
  return L.map[i] !== 1 || (L.lock !== null && L.lock.doorSet.has(i));
}
const overlap = (q, x, y, rx, ry) => Math.abs(q.x - x) < q.w / 2 + rx && Math.abs(q.y - y) < q.h / 2 + ry;
function nearProps(x, y) {
  const tx = x / TS, ty = y / TS;
  for (const r of G.L.rooms) if (tx > r.x - 2 && tx < r.x + r.w + 2 && ty > r.y - 2 && ty < r.y + r.h + 2) return r.props;
  return [];
}
// returns a bit mask of blocked axes: 1 = x, 2 = y
function move(e, dx, dy, o = {}) {
  const rx = e.r, ry = e.r * 0.7, props = o.fly ? [] : nearProps(e.x, e.y).filter(q => !overlap(q, e.x, e.y, rx, ry));
  const bad = (x, y) => tileSolid(x - rx, y - ry) || tileSolid(x + rx, y - ry) || tileSolid(x - rx, y + ry) || tileSolid(x + rx, y + ry) || props.some(q => overlap(q, x, y, rx, ry));
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4) || 1; let hit = 0;
  for (let i = 0; i < n; i++) {
    if (o.ghost || !bad(e.x + dx / n, e.y)) e.x += dx / n; else hit |= 1;
    if (o.ghost || !bad(e.x, e.y + dy / n)) e.y += dy / n; else hit |= 2;
  }
  return hit;
}
function roomSpot(r, away) {
  for (let t = 0; t < 60; t++) {
    const x = rnd(r.x + 1.2, r.x + r.w - 1.2) * TS, y = rnd(r.y + 1.2, r.y + r.h - 1.2) * TS;
    if (Math.hypot(x - G.p.x, y - G.p.y) < away) continue;
    if ([[-10, -8], [10, -8], [-10, 8], [10, 8]].some(([a, b]) => tileSolid(x + a, y + b))) continue;
    if (r.props.some(q => overlap(q, x, y, 11, 9))) continue;
    return [x, y];
  }
  return null;
}

// --- effects ------------------------------------------------------------------------
function puff(x, y, kind, n, spd = 70, color) {
  if (G.fx.length > 400) return;
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(spd * 0.3, spd); G.fx.push({ kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 12, t: 0, life: rnd(0.3, 0.75), color: color || pick(['#fff9e2', '#ffe27a', '#8fe6ff', '#ffb0c0']), s: irnd(1, 3) }); }
}
const wave = (x, y, r, color) => G.fx.push({ kind: 'ring', x, y, vx: 0, vy: 0, t: 0, life: 0.45, R: r, color });
const floatText = (x, y, s, color = '#ffffff') => G.fx.push({ kind: 'text', x, y, vx: 0, vy: -22, t: 0, life: 0.9, s, color });
function explode(x, y, r, dmg, hostile, g) {
  const hits = [];
  wave(x, y, r * 1.2, '#fff9e2'); puff(x, y, 'dot', 18, 130); puff(x, y, 'cloud', 8, 60);
  G.shake = Math.max(G.shake, 6); Snd.play('boom');
  for (const f of [...G.foes]) if (Math.hypot(f.x - x, f.y - 5 - y) < r + f.r) { hurtFoe(f, dmg, Math.atan2(f.y - y, f.x - x), 130); hits.push(f); }
  if (g) { hits.forEach(touchFoe); if (hits.length) onShotHit(hits[0], g, dmg); } // exploding shots carry hit buffs too
  for (const q of [...nearProps(x, y)]) if (q.hp && Math.hypot(q.x - x, q.y - y) < r + 8) hurtProp(q, dmg);
  if (hostile && Math.hypot(G.p.x - x, G.p.y - 4 - y) < r + 3) hurtPlayer();
}

// --- player ----------------------------------------------------------------------------
// n = half hearts lost
function hurtPlayer(n = 1) {
  const p = G.p; if (p.inv > 0 || p.roll > 0 || G.state !== 'play') return;
  p.inv = 1.3; p.blink = true; G.shake = 8; G.stop = 0.09; G.hurtT = 0.35;
  if (p.armor > 0) { p.armor--; blank(false); } else p.hp = Math.max(0, p.hp - n);
  Snd.play('hurt'); puff(p.x, p.y - 8, 'heart', 8);
  G.eb = G.eb.filter(b => Math.hypot(b.x - p.x, b.y - p.y) > 34);
  const m = p.st.thorns * 14;
  for (let i = 0; i < m; i++) pushBullet({ ...GUNS.heartbow, dmg: 12, pierce: 0, spd: 200 }, p.x, p.y - 5, i * TAU / m);
  if (p.hp <= 0) { G.state = 'dying'; G.dieT = 1.6; Snd.play('dead'); saveBest(false); }
}
// the hush bell: clears every enemy bullet and shoves nearby foes
function blank(sound = true) {
  const p = G.p;
  for (const b of G.eb) puff(b.x, b.y, 'star', 1, 20);
  G.eb = []; G.zones = []; wave(p.x, p.y - 5, 190, '#8fe6ff'); wave(p.x, p.y - 5, 120, '#ffffff'); G.shake = 5; if (sound) Snd.play('blank');
  for (const f of [...G.foes]) if (Math.hypot(f.x - p.x, f.y - p.y) < 120) hurtFoe(f, 6, Math.atan2(f.y - p.y, f.x - p.x), 220);
}
function pushBullet(g, x, y, ang) {
  const st = G.p.st, s = g.spd * st.bspd * rnd(0.94, 1.06);
  G.pb.push({ x, y, vx: Math.cos(ang) * s, vy: Math.sin(ang) * s, s, g, dmg: g.dmg * st.dmg, r: g.r || 4, img: SPR.bullet[g.b], life: g.life || 1.6, t: 0, rot: ang, bounce: (g.bounce || 0) + st.bounce, pierce: (g.pierce || 0) + st.pierce, homing: (g.homing || 0) + st.homing, hit: new Set() });
}
const HOP = 0.42; // seconds in the air when dodging
function updatePlayer(dt) {
  const p = G.p, st = p.st, k = In.k;
  let dx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), dy = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
  if (In.mv) { dx = In.mv.x; dy = In.mv.y; }
  const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
  p.inv -= dt; p.cd -= dt; p.rollCd -= dt; p.kick *= Math.pow(0.000002, dt);
  if (p.inv <= 0) p.blink = false;
  p.hopAsk -= dt; if (In.hit.Space || In.hit.roll) p.hopAsk = 0.16; // a press just before landing still counts
  if (p.hopAsk > 0 && p.roll <= 0 && p.rollCd <= 0) {
    p.hopAsk = 0;
    const a = l > 0.1 ? Math.atan2(dy, dx) : p.aim;
    p.roll = HOP; p.rx = Math.cos(a); p.ry = Math.sin(a); p.rollHit = new Set(); Snd.play('roll'); puff(p.x, p.y + 3, 'cloud', 5, 40);
  }
  if (p.roll > 0) {
    // springs off fast, then eases down to walking pace before touching the ground
    p.roll -= dt; const t = clamp(1 - p.roll / HOP, 0, 1), s = 215 * Math.sqrt(st.spd) * (1.25 - 0.75 * t * t);
    p.vx = p.rx * s; p.vy = p.ry * s; move(p, p.vx * dt, p.vy * dt);
    if (Math.random() < dt * 40) G.fx.push({ kind: p.hero.id === 'witch' ? 'star' : 'cloud', x: p.x - p.rx * 8, y: p.y, vx: -p.rx * 20, vy: -p.ry * 20, t: 0, life: 0.4, s: 2 });
    const bonk = st.rollDmg + (combo('dash') ? 14 : 0);
    if (bonk) for (const f of [...G.foes]) if (!p.rollHit.has(f) && Math.hypot(f.x - p.x, f.y - p.y) < f.r + 10) { p.rollHit.add(f); hurtFoe(f, bonk, Math.atan2(p.ry, p.rx), 160); touchFoe(f); }
    if (p.roll <= 0) { p.landT = G.t; p.rollCd = 0.28 * st.rollCd; p.inv = Math.max(p.inv, 0.08); }
  } else { // a quick glide between speeds, so starts, stops and landings never jerk
    const q = 1 - Math.exp(-20 * dt), s = 98 * st.spd; p.vx += (dx * s - p.vx) * q; p.vy += (dy * s - p.vy) * q; move(p, p.vx * dt, p.vy * dt);
  }
  p.moving = l > 0.1; if (p.moving) p.walk += dt * 9;

  // aim: mouse, or the right stick (gentle push = auto-aim) on touch screens
  let firing = In.down;
  if (In.touch) {
    firing = !!In.aim;
    if (In.aim) {
      p.aim = Math.atan2(In.aim.y, In.aim.x);
      if (Math.hypot(In.aim.x, In.aim.y) < 0.35) { const f = nearestFoe(p.x, p.y, 260); if (f) p.aim = Math.atan2(f.y - p.y, f.x - p.x); }
    } else if (p.moving) p.aim = Math.atan2(dy, dx);
  } else p.aim = Math.atan2(In.my + G.vy - (p.y - 5), In.mx + G.vx - p.x);

  const n = p.guns.length, was = p.gi;
  for (let i = 0; i < 9; i++) if (In.hit['Digit' + (i + 1)] && i < n) p.gi = i;
  if (In.hit.next) p.gi = (p.gi + 1) % n;
  if (In.hit.prev) p.gi = (p.gi + n - 1) % n;
  if (p.gi !== was) { p.rel = 0; p.cd = 0.12; Snd.play('reload'); }
  const w = p.guns[p.gi], g = w.g, full = magSize(w);
  if (p.rel > 0) {
    p.rel -= dt;
    if (p.rel <= 0) { w.mag = g.ammo ? Math.min(full, w.ammo) : full; Snd.play('ready'); }
  } else if (((In.hit.KeyR && w.mag < full) || w.mag <= 0) && (!g.ammo || w.ammo > 0)) { p.rel = p.relMax = g.reload * st.reload; Snd.play('reload'); }
  else if (firing && p.cd <= 0 && p.roll <= 0) {
    if (w.mag <= 0) { Snd.play('empty'); floatText(p.x, p.y - 34, 'No ammo!'); p.cd = 0.6; }
    else {
      w.mag--; if (g.ammo) w.ammo--;
      p.cd = g.rate * st.rate * (p.rush > 0 ? 0.7 : 1); p.kick = 3 + (g.kick || 0); G.shake = Math.max(G.shake, (g.kick || 0) * 0.7); Snd.play(g.snd);
      const c = Math.cos(p.aim), s = Math.sin(p.aim); let mx = p.x + c * 18, my = p.y - 1 + s * 18;
      if (tileSolid(mx, my)) { mx = p.x; my = p.y - 4; }
      const total = g.n + st.extra, arc = g.n > 2 ? g.spread : Math.max(g.spread * 0.8, 0.13 * (total - 1));
      for (let i = 0; i < total; i++) pushBullet(g, mx, my, p.aim + (total > 1 ? (i / (total - 1) - 0.5) * arc : 0) + rnd(-0.5, 0.5) * g.spread * (total > 2 ? 0.4 : 1));
      comboShot(mx, my);
      G.fx.push({ kind: 'flash', x: mx, y: my, vx: 0, vy: 0, t: 0, life: 0.06 });
    }
  }
  if (In.hit.KeyQ && p.blanks > 0) { p.blanks--; blank(); }
}

// --- foes ------------------------------------------------------------------------------
function spawnFoe(r, id, elite) { const s = roomSpot(r, 70) || [(r.mx + 0.5) * TS, (r.my + 0.5) * TS]; G.spawns.push({ x: s[0], y: s[1], id, elite, t: 0.8, room: r }); }
function initFoe(e, brain) { Object.assign(e, { max: e.hp, brain, wait: 0.25, mv: 'none', mx: 0, my: 0, kx: 0, ky: 0, flash: 0, tell: 0, t: rnd(0, 5), wa: rnd(0, TAU), born: 0 }); G.foes.push(e); return e; }
// a glitter champion is bigger, tougher, wears a crown and bursts into a ring of shots
function makeFoe(id, x, y, room, elite) {
  const d = FOES[id], e = { id, d, x, y, room, elite, r: d.r * (elite ? 1.2 : 1), hp: d.hp * (1 + G.floor * 0.4 + Math.max(0, G.floor - 2) * 0.3) * mode().hp * (elite ? 2.4 : 1), spd: d.spd * (1 + heat() * 0.06) * (elite ? 1.1 : 1), fly: d.fly, ghost: d.ghost, heavy: d.heavy, spr: SPR.foe[id] };
  return initFoe(e, d.brain(e));
}
function makeBoss(r) {
  const d = BOSSES[G.floor], e = { id: d.id, d, boss: true, x: (r.mx + 0.5) * TS, y: (r.my + 0.5) * TS, room: r, r: d.r, hp: d.hp * mode().hp, spd: d.spd, fly: d.fly, heavy: 1, spr: SPR.boss[d.id] };
  G.boss = initFoe(e, shufflePatterns(e, d.patterns));
}
function nearestFoe(x, y, R, skip) {
  let b = null, m = R;
  for (const f of G.foes) { const d = Math.hypot(f.x - x, f.y - 5 - y); if (d < m && !(skip && skip.has(f))) { m = d; b = f; } }
  return b;
}
function hurtFoe(e, dmg, ang, kb = 60) {
  if (e.dead) return;
  if (e.burn > 0 && e.chill > 0 && combo('steam')) dmg *= 1.25;
  e.hp -= dmg; e.flash = 0.09; e.hitT = G.t; Snd.play('hit');
  if (!e.heavy) { e.kx += Math.cos(ang) * kb; e.ky += Math.sin(ang) * kb; }
  if (e.boss && !e.rage && e.hp < e.max * mode().rage) { e.rage = true; G.shake = 8; wave(e.x, e.y - 20, 90, '#ff8fa0'); floatText(e.x, e.y - 60, e.d.grump || 'Grumpy now!', '#ffe27a'); }
  if (e.hp > 0) return;
  e.dead = true; G.foes.splice(G.foes.indexOf(e), 1); G.run.kills++;
  puff(e.x, e.y - 8, 'heart', 6, 60); puff(e.x, e.y - 8, 'cloud', 7, 50); puff(e.x, e.y - 8, 'star', 4, 90); cuteBurst(e.x, e.y - 8); Snd.play('kill'); onFoePopped(e);
  if (e.boss) {
    G.eb = []; G.zones = []; G.spawns = []; [...G.foes].forEach(f => hurtFoe(f, 9999, 0)); G.stop = 0.35; G.shake = 14; Snd.play('bosspop'); Snd.boss = false; G.boss = null;
    puff(e.x, e.y - 20, 'heart', 40, 170); puff(e.x, e.y - 20, 'star', 30, 200); wave(e.x, e.y - 20, 160, '#fff9e2');
    for (let i = 0; i < 24; i++) drop('pickup', 'candy', e.x, e.y, { pop: 130 });
  } else {
    G.stop = Math.max(G.stop, 0.025);
    if (dmg < 9000) { // not when a boss takes its helpers with it
      if (e.d.split) for (const s of [-1, 1]) { const q = makeFoe(e.d.split, e.x + s * 6, e.y, e.room); q.kx = s * 130; }
      if (e.elite) { G.run.champs++; ring(e, 12, 84, { r: 4 }, rnd(0, 1)); if (Math.random() < 0.35) drop('pickup', pick(['halfheart', 'armor', 'key', 'blank']), e.x, e.y, { pop: 50 }); }
    }
    const n = Math.max(1, Math.round(rnd(1, 3.4) * G.p.st.candy)) + (e.elite ? 6 : 0); for (let i = 0; i < n; i++) drop('pickup', 'candy', e.x, e.y, { pop: 60 });
  }
}
function updateFoes(dt) {
  const p = G.p;
  for (const s of [...G.spawns]) { s.t -= dt; if (s.t <= 0) { G.spawns.splice(G.spawns.indexOf(s), 1); makeFoe(s.id, s.x, s.y, s.room, s.elite); puff(s.x, s.y - 6, 'cloud', 6, 40); } }
  for (const e of [...G.foes]) {
    if (e.dead) continue;
    e.t += dt; e.born += dt; e.flash -= dt; e.tell -= dt; if (e.hop > 0) e.hop -= dt; if (e.jump > 0) e.jump -= dt;
    e.wait -= dt;
    for (let i = 0; i < 8 && e.wait <= 0 && !e.dead; i++) e.wait += (e.brain.next().value || 0.05) * (e.boss ? 1 : mode().pace);
    if (e.dead) continue;
    let vx = 0, vy = 0; const a = Math.atan2(p.y - e.y, p.x - e.x), d = distP(e);
    if (e.mv === 'chase') { vx = Math.cos(a) * e.spd; vy = Math.sin(a) * e.spd; }
    else if (e.mv === 'keep') { const q = d < 80 ? -1 : d > 125 ? 1 : 0, o = 0.6 * Math.sin(e.t); vx = (Math.cos(a) * q - Math.sin(a) * o) * e.spd; vy = (Math.sin(a) * q + Math.cos(a) * o) * e.spd; }
    else if (e.mv === 'wander') { if (Math.random() < dt * 2) e.wa = Math.random() < 0.5 ? a + rnd(-1, 1) : rnd(0, TAU); vx = Math.cos(e.wa) * e.spd; vy = Math.sin(e.wa) * e.spd; }
    else if (e.mv === 'dir' || e.mv === 'bounce') { vx = e.mx; vy = e.my; }
    const slow = chillSpeed(e); vx *= slow; vy *= slow;
    for (const o of G.foes) if (o !== e && !e.boss && !o.boss && e.id !== 'cacti') { const q = Math.hypot(e.x - o.x, e.y - o.y); if (q < e.r + o.r && q > 0.01) { vx += (e.x - o.x) / q * 40; vy += (e.y - o.y) / q * 40; } }
    let hit = move(e, (vx + e.kx) * dt, (vy + e.ky) * dt, { fly: e.fly || e.boss, ghost: e.ghost || e.boss });
    const r = e.room, m = e.boss ? 1.7 : 0.6, x = clamp(e.x, (r.x + m) * TS, (r.x + r.w - m) * TS), y = clamp(e.y, (r.y + m) * TS, (r.y + r.h - 0.6) * TS);
    if (x !== e.x) hit |= 1;
    if (y !== e.y) hit |= 2;
    e.x = x; e.y = y;
    if (e.mv === 'bounce') { if (hit & 1) e.mx = -e.mx; if (hit & 2) e.my = -e.my; }
    if (hit && e.mv === 'wander') e.wa = rnd(0, TAU);
    e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
    if (e.boss && e.mv !== 'none') for (const q of [...r.props]) if (q.hp && overlap(q, e.x, e.y, e.r, e.r * 0.5)) hurtProp(q, 999);
    const airborne = e.jump > 0.1 && e.jump < 0.6;
    if (e.born > 0.4 && !airborne && Math.hypot(e.x - p.x, (e.y - (e.boss ? 8 : 0) - p.y) * 1.15) < e.r * 0.85 + 4) hurtPlayer(e.d.hard ? 2 : 1);
  }
}

// --- bullets ------------------------------------------------------------------------------
const turn = (from, to, max) => from + clamp(Math.atan2(Math.sin(to - from), Math.cos(to - from)), -max, max);
function updateBullets(dt) {
  const p = G.p;
  for (const b of [...G.pb]) {
    b.t += dt; b.life -= dt; const g = b.g;
    if (b.homing && b.t > 0.06 && !b.ret) {
      const f = nearestFoe(b.x, b.y, 130, b.hit);
      if (f) { const a = turn(Math.atan2(b.vy, b.vx), Math.atan2(f.y - (f.boss ? 20 : 6) - b.y, f.x - b.x), b.homing * dt); b.vx = Math.cos(a) * b.s; b.vy = Math.sin(a) * b.s; }
    }
    if (g.back && b.t > 0.42) {
      if (!b.ret) { b.ret = true; b.hit.clear(); b.life = 2.5; }
      const a = Math.atan2(p.y - 5 - b.y, p.x - b.x); b.vx = Math.cos(a) * b.s; b.vy = Math.sin(a) * b.s;
      if (Math.hypot(p.x - b.x, p.y - 5 - b.y) < 12) { b.life = 0; continue; }
    }
    b.rot = g.spin ? b.rot + dt * 12 : Math.atan2(b.vy, b.vx);
    const n = Math.ceil(Math.hypot(b.vx, b.vy) * dt / 6) || 1;
    for (let i = 0; i < n && b.life > 0; i++) {
      b.x += b.vx * dt / n; if (!b.ret && tileSolid(b.x, b.y)) bounceOr(b, 'x', dt / n);
      if (b.life <= 0) break;
      b.y += b.vy * dt / n; if (!b.ret && tileSolid(b.x, b.y)) bounceOr(b, 'y', dt / n);
      if (b.life <= 0) break;
      for (const f of G.foes) {
        const top = f.boss ? 24 : 7 + (FOE_ANIM[f.id].float || 0) * 0.7, R = f.boss ? f.r + 2 : f.r + 3;
        if (b.hit.has(f) || Math.hypot(f.x - b.x, (f.y - top - b.y) * 0.88) >= R + b.r * 0.6) continue;
        b.hit.add(f);
        if (g.boom) b.life = 0; else { hurtFoe(f, b.dmg, Math.atan2(b.vy, b.vx), 34 + (g.kick || 0) * 14); puff(b.x, b.y, 'dot', 3, 60); onShotHit(f, g, b.dmg); if (b.pierce-- <= 0) b.life = 0; else pinball(b); }
        break;
      }
      if (b.life > 0) hitProps(b, b.dmg);
    }
    if (b.life <= 0 && g.boom) explode(b.x, b.y, g.boom, b.dmg, false, g);
  }
  G.pb = G.pb.filter(b => b.life > 0);

  for (const b of [...G.eb]) {
    b.t += dt; b.life -= dt;
    if (b.w) b.a += b.w * dt * Math.max(0, 1 - b.t / 3);
    if (b.hom && b.t < 3) b.a = turn(b.a, Math.atan2(p.y - 5 - b.y, p.x - b.x), b.hom * dt);
    let s = b.spd;
    if (b.stop) {
      if (b.t > b.go) { if (!b.gone) { b.gone = true; b.a = Math.atan2(p.y - 5 - b.y, p.x - b.x) + rnd(-0.12, 0.12); } s = b.gs * Math.min(1, (b.t - b.go) * 3); }
      else s *= Math.max(0, 1 - b.t / b.stop);
    }
    b.x += Math.cos(b.a) * s * dt; b.y += Math.sin(b.a) * s * dt;
    if (b.burst && b.t > b.burst) { b.life = 0; for (let i = 0; i < b.bn; i++) shoot(b.x, b.y, i * TAU / b.bn, 76, { r: 3 }); Snd.play('pop'); continue; }
    if (tileSolid(b.x, b.y)) { b.life = 0; puff(b.x, b.y, 'dot', 2, 30, '#ff8fb5'); continue; }
    hitProps(b, 5);
    if (b.life > 0 && p.roll <= 0 && p.inv <= 0 && Math.hypot(p.x - b.x, p.y - 5 - b.y) < b.r + 3) { b.life = 0; hurtPlayer(b.r >= 10 && bossHard() ? 2 : 1); if (G.state !== 'play') break; }
  }
  G.eb = G.eb.filter(b => b.life > 0);
}
// lightning hops from the foe that was hit to the nearest one it hasn't touched yet, weaker each time
function chainZap(from, g, dmg) {
  const body = f => f.y - (f.boss ? 24 : 8), done = new Set([from]); let x = from.x, y = body(from);
  zapBurst(x, y);
  for (let i = 0; i < g.chain; i++) {
    const to = nearestFoe(x, y, g.chainR, done); if (!to) return;
    const tx = to.x, ty = body(to); done.add(to); dmg *= g.chainDmg;
    G.fx.push({ kind: 'arc', x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 0.22, x0: x, y0: y, x1: tx, y1: ty });
    zapBurst(tx, ty); hurtFoe(to, dmg * (to.chill > 0 && combo('freeze') ? 2 : 1), Math.atan2(ty - y, tx - x), 20); touchFoe(to); x = tx; y = ty;
  }
}
function bounceOr(b, ax, dt) {
  b[ax] -= b['v' + ax] * dt;
  if (b.g.back) { b.t = Math.max(b.t, 0.43); return; }
  if (b.bounce > 0) { b.bounce--; b['v' + ax] *= -1; b.hit.clear(); pinball(b); return; }
  b.life = 0; puff(b.x, b.y, 'dot', 3, 40);
}
function hitProps(b, dmg) {
  for (const q of nearProps(b.x, b.y)) {
    if (!q.hp || (q.kind === 'table' && !q.flip)) continue; // bullets fly over a standing table
    if (Math.abs(q.x - b.x) < q.w / 2 + 1 && b.y > q.y - q.h / 2 - 8 && b.y < q.y + q.h / 2 + 1) {
      if (b.hit) { if (b.hit.has(q)) continue; b.hit.add(q); }
      if (!b.hit || b.pierce <= 0) b.life = 0;
      hurtProp(q, dmg); return;
    }
  }
}
function hurtProp(q, dmg) {
  if (!(q.hp > 0)) return;
  q.hp -= dmg; q.flash = 0.06; if (q.hp > 0) return;
  q.hp = 0; q.room.props.splice(q.room.props.indexOf(q), 1); Snd.play('break');
  puff(q.x, q.y - 4, 'dot', 12, 80, q.kind === 'jar' ? '#ff6f7a' : '#d99a5b');
  if (q.kind === 'jar') explode(q.x, q.y - 4, 42, 32, true);
  if (q.kind === 'pot' && Math.random() < 0.35) drop('pickup', 'candy', q.x, q.y, { pop: 40 });
}

// --- pickups and interaction -----------------------------------------------------------------
function drop(kind, id, x, y, o = {}) { const a = rnd(0, TAU), s = o.pop ? rnd(0.3, 1) * o.pop : 0; G.items.push({ kind, id, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: rnd(0, 3), age: 0, r: 4, ...o }); }
function takePickup(id) {
  const p = G.p;
  if (id === 'heart' || id === 'halfheart') { if (p.hp >= p.maxhp) return false; p.hp = Math.min(p.maxhp, p.hp + (id === 'heart' ? 2 : 1)); }
  else if (id === 'armor') p.armor++;
  else if (id === 'key') p.keys++;
  else if (id === 'blank') p.blanks++;
  else if (id === 'ammo') { const g = p.guns.filter(w => w.g.ammo && w.ammo < w.g.ammo); if (!g.length) return false; g.forEach(w => { w.ammo = Math.min(w.g.ammo, Math.round(w.ammo + w.g.ammo * 0.5)); }); }
  else { p.candy++; G.run.candy++; Snd.play('coin'); return true; }
  Snd.play('get'); floatText(p.x, p.y - 34, '+ ' + PICKUPS[id].name, '#ffe27a'); return true;
}
function updateItems(dt) {
  const p = G.p; let near = null, best = 26;
  for (const it of [...G.items]) {
    it.t += dt; it.age += dt;
    const d = Math.hypot(it.x - p.x, it.y - p.y);
    if (it.vx || it.vy) { move(it, it.vx * dt, it.vy * dt, { fly: true }); it.vx *= Math.pow(0.03, dt); it.vy *= Math.pow(0.03, dt); }
    if (it.kind === 'pickup' && !it.price) {
      if (it.id === 'candy' && it.age > 0.45 && d > 1 && d < (G.L.lock ? 34 * p.st.magnet : 400)) { const s = Math.min(d, (90 + it.age * 110) * dt); it.x += (p.x - it.x) / d * s; it.y += (p.y - it.y) / d * s; }
      if (it.age > 0.35 && d < 13 && takePickup(it.id)) { G.items.splice(G.items.indexOf(it), 1); p.xp += it.id === 'candy' ? XP.candy : XP.other; G.xpT = G.t; }
    } else if (d < best) { best = d; near = { it, x: it.x, y: it.y }; }
  }
  for (const q of nearProps(p.x, p.y)) {
    if (!((q.kind === 'table' && !q.flip) || (q.kind === 'chest' && !q.open))) continue;
    const d = Math.max(0, Math.abs(q.x - p.x) - q.w / 2) + Math.max(0, Math.abs(q.y - p.y) - q.h / 2);
    if (d < 13 && d < best) { best = d; near = { q, x: q.x, y: q.y }; }
  }
  if (G.portal && Math.hypot(G.portal.x - p.x, G.portal.y - p.y) < 22) near = { portal: 1, x: G.portal.x, y: G.portal.y };
  G.near = near;
  if (near && G.state === 'play' && (In.hit.KeyE || In.hit.use)) interact(near);
}
function interact({ it, q, portal }) {
  const p = G.p, no = s => { Snd.play('no'); floatText(p.x, p.y - 34, s, '#ffb0c0'); };
  G.near = null;
  if (portal) { G.state = 'fade'; G.fadeT = 0; Snd.play('bigget'); return; }
  if (it) {
    if (it.price && p.candy < it.price) return no('Need more candy');
    if (it.kind === 'gun') addGun(it.id); else if (it.kind === 'item') addItem(it.id); else if (!takePickup(it.id)) return no('Already full');
    if (it.price) p.candy -= it.price;
    puff(it.x, it.y - 10, 'star', 12); G.items.splice(G.items.indexOf(it), 1); return;
  }
  if (q.kind === 'chest') {
    if (p.keys < 1) return no('Needs a heart key');
    p.keys--; q.open = true; Snd.play('get'); puff(q.x, q.y - 12, 'star', 20, 90); drop(q.what, q.what === 'gun' ? rollGun() : rollItem(), q.x, q.y + 28, { ped: 1 }); return;
  }
  // flip the table away from the player and use it as cover
  const dx = (q.x - p.x) / q.w, dy = (q.y - p.y) / q.h; Snd.play('flip');
  if (Math.abs(dx) > Math.abs(dy)) { q.flip = 'v'; q.w = 10; q.h = 26; q.x += Math.sign(dx) * 10; } else { q.flip = 'h'; q.w = 30; q.h = 9; q.y += Math.sign(dy) * 5; }
  q.ft = 0.15; puff(q.x, q.y, 'cloud', 6, 50);
  for (const f of [...G.foes]) if (overlap(q, f.x, f.y, f.r + 6, f.r + 6)) hurtFoe(f, 8, Math.atan2(dy, dx), 180);
}

// --- level ups ----------------------------------------------------------------------------------
function offerBuffs() {
  const p = G.p, pool = Object.keys(BUFFS).filter(k => { const b = BUFFS[k]; return (p.buffs[k] || 0) < b.max && (!b.ok || b.ok(p)) && (!b.rare || Math.random() < 0.4); });
  p.xp -= XP.need(p.lvl); p.lvl++;
  G.offer = rollOffer(pool); G.lvT = 0; G.state = 'levelup'; Snd.play('bigget');
}
function pickBuff(i) {
  const p = G.p, id = G.offer[i]; if (!id || G.lvT < 0.45) return; // short grace so a stray shot can't choose for you
  BUFFS[id].f(p); p.buffs[id] = (p.buffs[id] || 0) + 1;
  G.state = 'play'; In.down = false; p.inv = Math.max(p.inv, 0.8); p.blink = false; p.landT = G.t;
  Snd.play('get'); puff(p.x, p.y - 10, 'star', 18, 90); puff(p.x, p.y - 10, 'heart', 8, 70); wave(p.x, p.y - 5, 50, '#ffe27a'); floatText(p.x, p.y - 36, BUFFS[id].name + '!', '#ffe27a');
  unlockCombos();
}

// --- rooms ---------------------------------------------------------------------------------------
function nextWave(r) {
  r.waves--; const n = clamp(Math.round(r.w * r.h / 135) + heat() + mode().extra + irnd(0, 1), 3, 7 + mode().extra + (G.floor > 2 ? 1 : 0));
  for (let i = 0; i < n; i++) spawnFoe(r, pick(POOLS[G.floor]), Math.random() < mode().elite + G.floor * 0.01);
}
function updateRooms(dt) {
  const L = G.L, p = G.p, tx = p.x / TS, ty = p.y / TS; G.room = null;
  for (const r of L.rooms) {
    if (tx > r.x - 1 && tx < r.x + r.w + 1 && ty > r.y - 1 && ty < r.y + r.h + 1) { G.room = r; r.seen = true; }
    if (r.seen && r.fade > 0) r.fade = Math.max(0, r.fade - dt * 4);
    if (!r.cleared && !L.lock && tx > r.x + 0.9 && tx < r.x + r.w - 0.9 && ty > r.y + 0.9 && ty < r.y + r.h - 0.9) {
      L.lock = r; Snd.play('lock');
      if (r.type === 'boss') { makeBoss(r); r.fade = 0; G.state = 'intro'; G.introT = 2.4; Snd.boss = true; Snd.step = 0; }
      else { r.waves = 1 + (Math.random() < 0.55 ? 1 : 0) + (G.floor > 0 && Math.random() < 0.3 ? 1 : 0) + (G.floor > 2 && Math.random() < 0.4 ? 1 : 0); nextWave(r); }
    }
  }
  const r = L.lock;
  if (!r || G.foes.length || G.spawns.length) return;
  if (r.waves > 0) { nextWave(r); return; }
  r.cleared = true; L.lock = null; G.run.rooms++; for (const b of G.eb) puff(b.x, b.y, 'star', 1, 20); G.eb = []; G.zones = []; Snd.play('clear');
  if (combo('cozy') && p.hp < p.maxhp && Math.random() < 0.5) { p.hp++; floatText(p.x, p.y - 34, 'Cozy!', '#ffb0c0'); puff(p.x, p.y - 8, 'heart', 8); }
  const x = (r.mx + 0.5) * TS, y = (r.my + 0.5) * TS;
  if (r.type === 'boss') {
    if (G.floor === LAST_FLOOR) { G.state = 'winning'; G.dieT = 2.4; Snd.play('win'); saveBest(true); return; }
    drop('gun', rollGun(), x - 46, y + 10, { ped: 1 }); drop('item', rollItem(), x + 46, y + 10, { ped: 1 });
    drop('pickup', 'heart', x - 14, y + 30); drop('pickup', 'heart', x + 14, y + 30); drop('pickup', 'ammo', x, y + 40);
    G.portal = { x, y: y - 24 }; banner('Sweet victory!', 'Hop in the rainbow when ready');
  } else if (Math.random() < (0.45 + p.st.luck) * mode().loot) {
    const s = r.props.some(q => overlap(q, x, y, 6, 6)) || tileSolid(x, y) ? [p.x, p.y] : [x, y];
    const bag = ['halfheart', 'halfheart', 'key', 'key', 'ammo', 'blank', 'armor']; if (p.hp <= 2) bag.push('heart', 'heart', 'heart'); if (p.guns.length > 1) bag.push('ammo');
    drop('pickup', pick(bag), s[0], s[1], { pop: 20 }); puff(s[0], s[1], 'star', 10);
  }
}

// --- main update -------------------------------------------------------------------------------------
function update(dt) {
  G.t += dt;
  const s = G.state;
  if (s === 'levelup') { G.lvT += dt; for (let i = 0; i < 3; i++) if (In.hit['Digit' + (i + 1)]) { pickBuff(i); break; } return; }
  if (s === 'pause') { if (In.hit.Escape || In.hit.KeyP) G.state = 'play'; return; }
  if (G.msg && (G.msg.t -= dt) <= 0) G.msg = null;
  if (s === 'play') {
    if (In.hit.Escape || In.hit.KeyP) { G.state = 'pause'; return; }
    if (G.stop > 0) { G.stop -= dt; return; }
    G.run.t += dt;
    for (const f of [updatePlayer, updateFoes, updateZones, updateBullets, updateCombos, updateItems, updateRooms]) if (G.state === 'play') f(dt);
    if (G.state === 'play') updateMotes(dt);
    if (G.state === 'play' && G.p.xp >= XP.need(G.p.lvl)) offerBuffs();
  } else if (s === 'intro') { G.introT -= dt; G.boss.born += dt; G.boss.t += dt; if (G.introT <= 0 || (G.introT < 1.8 && (In.click || In.hit.Space))) G.state = 'play'; }
  else if (s === 'dying' || s === 'winning') { G.dieT -= dt; if (G.dieT <= 0) G.state = s === 'dying' ? 'dead' : 'win'; }
  else if (s === 'fade') { G.fadeT += dt; if (G.fadeT > 0.6) enterFloor(G.floor + 1); }
  else if (s === 'title') {
    if (In.hit.ArrowRight || In.hit.KeyD) G.sel = (G.sel + 1) % HEROES.length;
    if (In.hit.ArrowLeft || In.hit.KeyA) G.sel = (G.sel + HEROES.length - 1) % HEROES.length;
    if (In.hit.ArrowUp || In.hit.KeyW) setMode(G.diff + 1);
    if (In.hit.ArrowDown || In.hit.KeyS) setMode(G.diff - 1);
    if (In.hit.Enter || In.hit.Space) startRun();
    return;
  } else if (In.hit.Enter) G.state = 'title';
  if (!G.L) return;
  G.shake = Math.max(0, G.shake - dt * 26); G.hurtT = Math.max(0, (G.hurtT || 0) - dt);
  for (const f of G.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.kind !== 'text' && !f.mote) { f.vx *= Math.pow(0.1, dt); f.vy *= Math.pow(0.1, dt); } }
  G.fx = G.fx.filter(f => f.t < f.life);
  for (const r of G.L.rooms) for (const q of r.props) { if (q.flash > 0) q.flash -= dt; if (q.ft > 0) q.ft -= dt; }
  let tx = G.p.x, ty = G.p.y - 6;
  if (G.state === 'intro' && G.boss) { tx = G.boss.x; ty = G.boss.y - 16; }
  else if (In.touch) { if (In.aim) { tx += Math.cos(G.p.aim) * 26; ty += Math.sin(G.p.aim) * 20; } }
  else { tx += (In.mx - VW / 2) * 0.2; ty += (In.my - VH / 2) * 0.2; }
  const q = 1 - Math.pow(0.0008, dt); G.cam.x += (tx - G.cam.x) * q; G.cam.y += (ty - G.cam.y) * q;
}
function setMode(i) {
  G.diff = (i + MODES.length) % MODES.length; G.diffT = G.t; Snd.play('pop');
  try { localStorage.setItem('cloudpuff-mode', MODES[G.diff].id); } catch (e) { /* storage unavailable */ }
}
function saveBest(won) {
  const s = { floor: G.floor + 1, kills: G.run.kills, t: Math.round(G.run.t), won, hero: G.p.hero.name, mode: G.diff };
  const score = q => (q.won ? 1e6 * (1 + (q.mode || 0)) - q.t : 0) + q.floor * 1000 + q.kills; // clears rank by difficulty, then speed
  G.isBest = !G.best || score(s) > score(G.best);
  if (G.isBest) { G.best = s; try { localStorage.setItem('cloudpuff-best', JSON.stringify(s)); } catch (e) { /* storage unavailable */ } }
}
