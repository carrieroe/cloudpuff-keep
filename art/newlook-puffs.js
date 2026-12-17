'use strict';
// New-look test copy: soft puffs under the hero's feet and little sparkles where shots land. Looks only, no game rules.
// They live in a list of their own, so they can never crowd out the game's other effects.
const POOF = { list: [], foot: 0, land: 0, hit: null, pics: {} };
// what each floor kicks up: the puff's light and shade, then a small accent [colour, shape]
const KICKED = [
  ['#fbfff0', '#c8e4b8', '#ffa8c8', 'petal'], ['#fffbe8', '#f0cc98', '#fff4d0', 'grain'], ['#e8e4ff', '#a8a0e8', '#ffe890', 'star'],
  ['#ffffff', '#d0d0f4', '#b4ecff', 'star'], ['#fff6d8', '#f0bc84', '#f07848', 'petal'], ['#eef2ff', '#a4acde', '#a8d8ff', 'grain'],
];
function poofPic(n, r) { // one round puff in art pixels, shaded like everything else: lit from the upper left
  const key = n + '/' + r; if (POOF.pics[key]) return POOF.pics[key]; const [a, b] = KICKED[n], s = r * 2 + 2, g = new Pix(s, s);
  g.ell(s / 2, s / 2, r, r * 0.86, b); if (r > 1) g.ell(s / 2 - 0.5, s / 2 - 0.7, r - 0.8, (r - 0.8) * 0.84, a); return POOF.pics[key] = g.canvas();
}
const poof = o => { if (POOF.list.length < 150) POOF.list.push({ t: 0, ...o }); };
function footPuff(x, y, vx, vy, big = 0) { poof({ kind: 'puff', x, y, vx: vx + rnd(-5, 5), vy: vy + rnd(-5, 1), r: 3 + big + irnd(0, 1), life: rnd(0.4, 0.6) }); }
const accent = (x, y, vx, vy) => { const k = KICKED[G.L.look]; poof({ kind: k[3], color: k[2], x, y, vx, vy, fall: 90, life: rnd(0.35, 0.55) }); };

const _updateMotes = updateMotes;
updateMotes = function (dt) {
  const before = G.fx.length; _updateMotes(dt);
  for (let i = G.fx.length - 1; i >= before; i--) { const f = G.fx[i]; if (f.kind === 'cloud' && f.s === 0 && !f.mote) G.fx.splice(i, 1); } // the old walking dust makes way for the new
  const p = G.p, step = Math.floor((p.walk || 0) / 2);
  if (G.L.look !== undefined) {
    if (p.moving && p.roll <= 0 && step !== POOF.foot) { // one soft puff each time a foot comes down, left and right in turn
      const l = Math.hypot(p.vx, p.vy) || 1, dx = p.vx / l, dy = p.vy / l, side = step % 2 ? 3.5 : -3.5;
      footPuff(p.x - dx * 8 - dy * side, p.y + 6 - dy * 2 + dx * side * 0.4, -dx * 26, -dy * 14 - 5); if (Math.random() < 0.45) accent(p.x - dx * 5, p.y + 5, -dx * 20 + rnd(-8, 8), rnd(-30, -16));
    }
    if (p.landT !== undefined && p.landT !== POOF.land && G.t - p.landT < 0.1) { // a landing pushes a ring of them outwards
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8; footPuff(p.x + Math.cos(a) * 6, p.y + 6 + Math.sin(a) * 2.5, Math.cos(a) * 64, Math.sin(a) * 26, 1); } for (let i = 0; i < 3; i++) accent(p.x + rnd(-6, 6), p.y + 4, rnd(-34, 34), rnd(-46, -26));
    }
  }
  POOF.foot = step; POOF.land = p.landT;
  for (const q of POOF.list) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; const f = Math.pow(0.04, dt); q.vx *= f; q.vy = q.vy * f + (q.fall || 0) * dt; }
  POOF.list = POOF.list.filter(q => q.t < q.life);
};

// a hit: one twinkle that blinks open, and a few sparks in the shot's own colour that fly back off the target
const _puffFx = puff; puff = function (x, y, kind, n, spd, color) { if (kind === 'dot' && n === 3 && spd === 60 && !color) { POOF.hit = [x, y]; return; } return _puffFx(x, y, kind, n, spd, color); };
const _onShotHit = onShotHit; onShotHit = function (f, g, dmg) {
  if (!POOF.hit) return _onShotHit(f, g, dmg); // explosions bring their own show
  const [x, y] = POOF.hit, c = hueOf(SPR.bullet[g.b]), away = Math.atan2(y - (f.y - (f.boss ? 24 : 8)), x - f.x), quick = g.rate < 0.1, n = quick ? 2 : Math.min(6, 3 + Math.round(g.dmg / 8)); POOF.hit = null;
  if (!quick || Math.random() < 0.5) poof({ kind: 'twinkle', x, y, vx: 0, vy: 0, color: c, big: g.dmg > 12 ? 4 : 3, life: 0.2 });
  for (let i = 0; i < n; i++) { const a = away + rnd(-1.1, 1.1), s = rnd(60, 130); poof({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 14, fall: 60, color: i % 3 ? c : '#fff6d0', life: rnd(0.22, 0.4) }); }
  return _onShotHit(f, g, dmg);
};
function drawPoofs(ground) { // the puffs lie on the floor, under everyone; the sparkles fly over the top
  const u = artK(), box = (x, y, w, h) => cx.fillRect(x, y, w * u, h * u);
  for (const q of POOF.list) {
    const low = q.kind === 'puff'; if (low !== ground || q.x < G.vx - 12 || q.x > G.vx + VW + 12 || q.y < G.vy - 12 || q.y > G.vy + VH + 12) continue; const k = q.t / q.life, X = snap(q.x), Y = snap(q.y);
    if (low) { const r = Math.max(1, Math.round(q.r * (k < 0.3 ? 0.6 + k * 1.6 : 1.1 - (k - 0.3) * 0.8))), c = poofPic(G.L.look, r); cx.globalAlpha = k < 0.55 ? 1 : k < 0.8 ? 0.65 : 0.35; cx.drawImage(c, X - c.width * u / 2, Y - c.height * u / 2, c.width * u, c.height * u); continue; }
    cx.globalAlpha = k < 0.6 ? 1 : 0.55; cx.fillStyle = q.color;
    if (q.kind === 'twinkle') { const r = Math.max(1, Math.round(q.big * Math.sin(Math.min(1, k + 0.25) * Math.PI) + 1)); box(X - r * u, Y, r * 2 + 1, 1); box(X, Y - r * u, 1, r * 2 + 1); cx.fillStyle = '#ffffff'; box(X - u, Y, 3, 1); box(X, Y - u, 1, 3); }
    else if (q.kind === 'spark') { const s = k < 0.5 ? 2 : 1; box(X, Y, s, s); }
    else if (q.kind === 'star') { box(X - u, Y, 3, 1); box(X, Y - u, 1, 3); }
    else if (q.kind === 'petal') { const a = Math.sin(q.t * 16) > 0; box(X, Y, a ? 3 : 2, a ? 1 : 2); box(X + u, Y + u, 1, 1); } else box(X, Y, 2, 1);
  }
  cx.globalAlpha = 1;
}
