'use strict';
// New-look test copy: every floor has weather of its own. It rolls in, stays a little while and moves on, and it changes how the floor plays.

// tint: what the light turns to. say: one line the first time it happens. snd: pitch and loudness of the sound it makes
const WEATHER = [
  { kind: 'rain', name: 'Spring shower', say: 'Orbs slow down, and grass hides you better', tint: '#a4b0e4', snd: [2600, 0.05] },
  { kind: 'wind', name: 'Sea breeze', say: 'It pushes everything. Shelter behind rocks', tint: '#dce4f0', snd: [520, 0.09] },
  { kind: 'mist', name: 'Moon mist', say: 'Stay far away and foes lose sight of you', tint: '#9c98d8', snd: [300, 0.03] },
  { kind: 'snow', name: 'Snow flurry', say: 'The ground gets slippery, and foes slow down', tint: '#c0ccf0', snd: [800, 0.05] },
  { kind: 'leaves', name: 'Whirling leaves', say: 'Whirlwinds swallow orbs, then spit them out', tint: '#e8b8a8', snd: [1300, 0.05] },
  { kind: 'storm', name: 'Thunderstorm', say: 'Lightning strikes the circles. Lure foes in', tint: '#8084c0', snd: [2000, 0.07] },
];
const SKYNOW = { noise: null, told: {}, map: null };
function updateWeather(dt) {
  const L = G.L; if (L.look === undefined) return;
  const D = WEATHER[L.look], W = L.wx || (L.wx = { kind: D.kind, on: false, t: rnd(9, 13), k: 0, dir: pick([-1, 1]), twirls: [], bolt: 1 }), boss = L.lock && L.lock.type === 'boss'; W.t -= dt;
  if (boss) { W.on = false; W.t = 20; } // boss fights are busy enough
  else if (W.t <= 0) { W.on = !W.on; W.t = W.on ? rnd(15, 19) : rnd(16, 24); if (W.on) { W.dir = pick([-1, 1]); if (!SKYNOW.told[D.kind]) { SKYNOW.told[D.kind] = 1; banner(D.name, D.say); } } }
  W.k = clamp(W.k + (W.on ? dt : -dt) / 1.8, 0, 1); if (!W.k) { W.twirls = []; return; }
  const fight = L.lock && !boss; if (D.kind === 'wind') blow(W, dt); else if (D.kind === 'leaves') twirl(W, dt, fight); else if (D.kind === 'storm' && fight && W.on && W.k > 0.9) strike(W, dt);
}
function blow(W, dt) { // steady, with gusts. Whoever stands just behind cover is sheltered
  const p = G.p, gust = W.dir * W.k * (0.7 + 0.45 * Math.sin(G.t * 1.3)), lee = nearProps(p.x, p.y).some(q => q.cover && Math.abs(q.y - p.y) < q.h / 2 + 12 && (p.x - q.x) * W.dir > 0 && (p.x - q.x) * W.dir < q.w / 2 + 34);
  if (!lee && p.roll <= 0) move(p, gust * 30 * dt, 0);
  for (const b of G.eb) b.x += gust * 34 * dt; for (const b of G.pb) b.x += gust * 20 * dt;
  for (const e of G.foes) if (!e.dead && !e.boss && !e.heavy) move(e, gust * (e.fly ? 26 : 14) * dt, 0, { fly: e.fly, ghost: e.ghost });
}
function twirl(W, dt, fight) { // three little whirlwinds wander the room, swallow orbs, and spit them back out
  const r = G.L.lock, p = G.p; if (!fight) { W.twirls = W.twirls.filter(z => (z.grow -= dt * 1.5) > 0); return; }
  while (W.on && W.twirls.length < 3) { const s = roomSpot(r, 80); if (!s) break; W.twirls.push({ x: s[0], y: s[1], a: rnd(0, TAU), held: 0, burst: 0, t: rnd(0, 9), grow: 0 }); }
  for (const z of W.twirls) {
    z.t += dt; z.grow = clamp(z.grow + (W.on ? dt : -dt * 1.5), 0, 1); z.a += Math.sin(G.t * 0.9 + z.t) * dt; z.x += Math.cos(z.a) * 30 * dt; z.y += Math.sin(z.a) * 22 * dt;
    const x0 = (r.x + 2) * TS, x1 = (r.x + r.w - 2) * TS, y0 = (r.y + 2.5) * TS, y1 = (r.y + r.h - 1.5) * TS; if (z.x < x0 || z.x > x1) z.a = Math.PI - z.a; if (z.y < y0 || z.y > y1) z.a = -z.a; z.x = clamp(z.x, x0, x1); z.y = clamp(z.y, y0, y1);
    if (z.grow > 0.6) for (const b of G.eb) if (!b.spat && b.life > 0 && z.held < 8 && Math.hypot(b.x - z.x, b.y - z.y + 8) < 17) { b.life = 0; if (!z.held) z.burst = 1.8; z.held++; puff(b.x, b.y, 'star', 1, 20); }
    if (z.held && (z.burst -= dt) <= 0) { const n = z.held, o = rnd(0, TAU), m = G.eb.length; for (let i = 0; i < n; i++) shoot(z.x, z.y - 8, o + i * TAU / n, 74, { r: 3 }); for (const b of G.eb.slice(m)) b.spat = 1; z.held = 0; Snd.play('pop'); }
    const dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy) || 1; if (d < 24 && z.grow > 0.6 && p.roll <= 0) { const f = 70 * (1 - d / 30) * dt / d; move(p, (dx - dy * 1.4) * f, (dy + dx * 1.4) * f); }
  }
  W.twirls = W.twirls.filter(z => W.on || z.grow > 0); G.eb = G.eb.filter(b => b.life > 0);
}
function strike(W, dt) {
  W.bolt -= dt; if (W.bolt > 0) return; W.bolt = rnd(0.8, 1.4) * mode().pace;
  const f = Math.random() < 0.45 && G.foes.length ? pick(G.foes) : G.p, n = G.zones.length; zone(f.x + rnd(-46, 46), f.y + rnd(-36, 36), 22, 1.15); if (G.zones.length > n) G.zones[n].sky = 1;
}
const _updateZones = updateZones;
updateZones = function (dt) { // lightning is nobody's friend
  const due = G.zones.filter(z => z.sky && z.t <= dt); _updateZones(dt); for (const z of due) for (const e of [...G.foes]) if (!e.dead && Math.hypot(e.x - z.x, e.y - z.y) < z.r + e.r * 0.5) hurtFoe(e, 22, 0, 0);
};
const _updateBullets = updateBullets;
updateBullets = function (dt) { // rain weighs orbs down
  const W = G.L.wx, slow = W && W.kind === 'rain' ? 0.18 * W.k : 0; if (slow) for (const b of G.eb) { b.px = b.x; b.py = b.y; }
  _updateBullets(dt); if (slow) for (const b of G.eb) if (b.px !== undefined) { b.x -= (b.x - b.px) * slow; b.y -= (b.y - b.py) * slow; }
};
const _updateRooms = updateRooms;
updateRooms = function (dt) { _updateRooms(dt); if (G.state === 'play') updateWeather(dt); if (G.state === 'play') updatePools(dt); };

// --- sound: one long breath of noise, tuned to the weather and faded up and down with it ----------------------------------------------
const _updateAll = update;
update = function (dt) {
  _updateAll(dt); const c = Snd.ctx, W = G.L && G.L.wx, k = W && (G.state === 'play' || G.state === 'levelup') ? W.k : 0; if (!c || !SKYNOW.noise && !k) return;
  if (!SKYNOW.noise) {
    const n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.6; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(Snd.out); s.start(); SKYNOW.noise = { f, g };
  }
  const [f, v] = WEATHER[G.L && G.L.look || 0].snd, N = SKYNOW.noise, sway = W && W.kind !== 'rain' && W.kind !== 'storm' ? 1 + 0.35 * Math.sin(G.t * 1.3) : 1; N.f.frequency.setTargetAtTime(f * sway, c.currentTime, 0.2); N.g.gain.setTargetAtTime(v * k * sway, c.currentTime, 0.25);
};

// --- drawing ---------------------------------------------------------------------------------------------------------------------------
const _applyLight = applyLight;
applyLight = function (L) { const M = MOODS[L.look], W = L.wx, was = M.amb; if (W && W.k) M.amb = mix(was, WEATHER[L.look].tint, W.k * 0.75); _applyLight(L); M.amb = was; };
const LEAFCOL = { wind: ['#ffb0a8', '#c4ec7c', '#fff0d8'], leaves: ['#fc9c4c', '#e46444', '#ffd070', '#b43c4c'] }, wrapIn = (v, n) => ((v % n) + n) % n;
function drawMist(L) { // over the ground and everyone on it, but under the orbs, so nothing unfair comes out of it
  const W = L.wx; if (!W || W.kind !== 'mist' || !W.k) return; const c = cell(), w = Math.ceil(VW / c) + 2, h = Math.ceil(VH / c) + 2, ox = Math.floor(G.vx / c), oy = Math.floor(G.vy / c); if (!SKYNOW.map || SKYNOW.map.width !== w || SKYNOW.map.height !== h) SKYNOW.map = newCanvas(w, h);
  const g = SKYNOW.map.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(140,132,208,.62)'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.5;
  for (let i = 0; i < 7; i++) g.drawImage(glowSprite('#c8c0f4', 44), Math.round(wrapIn(i * 131 + G.t * 9 - ox, w + 160) - 110), Math.round(wrapIn(i * 71 + G.t * 2 - oy, h + 100) - 60), 150, 54);
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; const R = Math.round(150 / c), q = glowSprite('#ffffff', R), X = Math.round(G.p.x / c) - ox - R, Y = Math.round((G.p.y - 8) / c) - oy - R; g.drawImage(q, X, Y); g.drawImage(q, X, Y);
  cx.globalAlpha = W.k; cx.drawImage(SKYNOW.map, ox * c, oy * c, w * c, h * c); cx.globalAlpha = 1;
}
function drawWeather(L) { // everything is tied to the ground, so it slides past as you walk
  const W = L.wx; if (!W || !W.k) return; const u = artK(), k = W.k, t = G.t, A = VW + 60, B = VH + 60, ax = v => wrapIn(v - G.vx, A) - 30, ay = v => wrapIn(v - G.vy, B) - 30, n = Math.round(VW * VH / 1150 * k), kind = W.kind, R = (x, y, w, h) => cx.fillRect(snap(G.vx + x), snap(G.vy + y), w * u, h * u);
  if (kind === 'rain' || kind === 'storm') {
    const m = kind === 'storm' ? 1.5 : 1; cx.fillStyle = kind === 'rain' ? '#ecf8ff' : '#c4d4ff'; cx.globalAlpha = 0.5;
    for (let i = 0; i < n * m; i++) { const v = 300 + hash(i, 4) * 120, y = ay(hash(i, 2) * B + t * v), x = ax(hash(i, 1) * A - t * v * 0.16); R(x, y, 1, 11); R(x - u, y + 11 * u, 1, 5); }
    cx.globalAlpha = 0.7; for (let i = 0; i < n * 0.5 * m; i++) { // little crowns where drops land
      const a = t * 3 + hash(i, 8), q = a % 1, s = Math.floor(a), x = ax(hash(i, s, 5) * A), y = ay(hash(i, s, 6) * B); if (q < 0.3) { R(x - u, y, 3, 1); R(x, y - u, 1, 1); } else if (q < 0.65) { R(x - 3 * u, y - 2 * u, 1, 1); R(x + 3 * u, y - 2 * u, 1, 1); R(x - 2 * u, y + u, 5, 1); }
    }
  } else if (kind === 'wind') {
    cx.fillStyle = '#ffffff'; for (let i = 0; i < 16 * k; i++) { const a = t * 0.8 + hash(i, 3), q = a % 1, s = Math.floor(a), len = 60 + hash(i, s, 4) * 70, y = ay(hash(i, s, 2) * B), x = ax(hash(i, s, 1) * A) + W.dir * q * 190; cx.globalAlpha = 0.55 * Math.sin(q * Math.PI); for (let j = 0; j < len; j += 6) R(x - W.dir * j, y + Math.sin((j + i * 20) * 0.05) * 4, 9, 1); }
  } else if (kind === 'snow') {
    cx.fillStyle = '#ffffff'; cx.globalAlpha = 0.9; for (let i = 0; i < n * 1.1; i++) { const z = hash(i, 4), v = 60 + z * 60, y = ay(hash(i, 2) * B + t * v), x = ax(hash(i, 1) * A + W.dir * t * v * 1.3 + Math.sin(t * 2 + i) * 8), s = z > 0.4 ? 2 : 1; if (z > 0.8) { R(x - u, y, 3, 1); R(x, y - u, 1, 3); } else R(x, y, s, s); }
  }
  if (LEAFCOL[kind]) { const C = LEAFCOL[kind]; cx.globalAlpha = 1; for (let i = 0; i < 26 * k; i++) { const v = 70 + hash(i, 4) * 60, x = ax(hash(i, 1) * A + W.dir * t * v), y = ay(hash(i, 2) * B + t * 16 + Math.sin(t * 2.2 + i) * 14), f = Math.floor(t * 7 + i) % 4; cx.fillStyle = C[i % C.length]; if (f === 0) R(x, y, 4, 2); else if (f === 2) R(x, y, 2, 4); else { R(x, y, 2, 2); R(x + (f === 1 ? 2 : -2) * u, y + 2 * u, 2, 2); } } }
  for (const z of W.twirls) { // a funnel of stacked rings with leaves riding round it; it swells when it is about to spit
    const full = z.held ? clamp(1.2 - z.burst, 0, 1) : 0, P = (x, y, w, h) => cx.fillRect(snap(x), snap(y), w * u, h * u);
    for (let j = 0; j < 9; j++) {
      const rr = (5 + j * 2.1) * z.grow * (1 + full * 0.25), y = z.y + 4 - j * 4.6, X = z.x + Math.sin(t * 5 + j * 0.6) * 2.5; if (!j) { cx.globalAlpha = 0.3; cx.fillStyle = '#5c2c4c'; cx.beginPath(); cx.ellipse(z.x, z.y + 4, 15 * z.grow, 5 * z.grow, 0, 0, TAU); cx.fill(); }
      for (const [dy, c, o] of [[1, '#b4586c', 0.75], [0, j % 2 ? '#fffaf0' : '#ffd8b0', 0.95]]) { cx.globalAlpha = o; cx.fillStyle = c; for (let a = 0; a < 18; a++) { const q = a / 18 * 5 + t * 9 + j * 0.8; P(X + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.34 + dy * u * 2, 4, 2); } }
      if (j % 2 === 0) { const q = t * 6 + j * 1.7; cx.globalAlpha = 1; cx.fillStyle = LEAFCOL.leaves[j / 2 % 4]; P(X + Math.cos(q) * rr * 1.15, y + Math.sin(q) * rr * 0.36, 4, 3); }
    }
    cx.globalAlpha = 1; cx.fillStyle = full > 0.5 && Math.floor(t * 6) % 2 ? '#ffffff' : '#ff6f9c'; for (let i = 0; i < z.held; i++) { const q = t * 8 + i * TAU / z.held; P(z.x + Math.cos(q) * 13, z.y - 14 + Math.sin(q) * 5, 4, 4); }
  }
  cx.globalAlpha = 1;
}
function drawForecast() { // a small sign at the top while it lasts
  const W = G.L && G.L.wx; if (!W || W.k < 0.3 || G.boss) return; const s = WEATHER[G.L.look].name, w = textWidth(s) + 14; panel(snap(VW / 2 - w / 2), 5, w, 15, '#fff9e2', INK); text(s, VW / 2, 8.5, { a: 1, c: '#5c4488', o: null });
}
