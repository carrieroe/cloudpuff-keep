'use strict';
// How buffs work together. Every shot, lightning jump and party pop goes through touchFoe(), so all the
// hit buffs a player owns apply at once, on any toy. COMBOS (in data.js) add a bonus on top for owning a pair.

const buffN = k => G.p.buffs[k] || 0;
// Carrie is born with lightning, so it counts as a buff she already has when pairing combos
const hasBuff = k => buffN(k) > 0 || G.p.hero.knows === k;
const combo = k => G.p.combos.includes(k);
// the first combo that picking this buff would complete, if any
const comboWith = id => Object.keys(COMBOS).find(c => { const q = COMBOS[c].need; return !combo(c) && !hasBuff(id) && q.includes(id) && q.every(k => k === id || hasBuff(k)); });
function unlockCombos() {
  const p = G.p, fresh = Object.keys(COMBOS).filter(c => !combo(c) && COMBOS[c].need.every(hasBuff));
  for (const c of fresh) { p.combos.push(c); banner(COMBOS[c].name + '!', COMBOS[c].desc); }
  if (fresh.length) { Snd.play('win'); for (let i = 0; i < 14; i++) mote(pick(['flower', 'heart', 'star', 'note']), p.x + rnd(-14, 14), p.y - rnd(0, 20), { vy: rnd(-50, -20), vx: rnd(-40, 40) }); }
}
// up to three cards; when a combo is one pick away, one of them usually completes it
function rollOffer(pool) {
  const ready = shuffle(Object.keys(BUFFS).filter(k => comboWith(k))), out = shuffle(pool).slice(0, 3);
  if (ready.length && !out.some(k => comboWith(k)) && Math.random() < 0.6) out[irnd(0, out.length - 1)] = ready[0];
  return out;
}

// --- hits -------------------------------------------------------------------------
function ignite(f) { f.burn = 2.4; f.burnD = 5 * Math.max(1, buffN('cocoa')) * G.p.st.dmg; if (!(f.burnT > 0)) f.burnT = 0.4; }
function touchFoe(f) {
  if (f.dead) return;
  if (buffN('cocoa')) ignite(f);
  if (buffN('chilly')) f.chill = 2;
}
const zapStats = g => ({ chain: (g.chain || 0) + buffN('zap'), chainR: g.chainR || 75, chainDmg: g.chainDmg || 0.5 });
function onShotHit(f, g, dmg) {
  touchFoe(f); const z = zapStats(g); if (z.chain) chainZap(f, z, dmg);
}
const chillSpeed = e => e.chill > 0 ? 1 - 0.22 * Math.max(1, buffN('chilly')) * (e.boss ? 0.5 : 1) : 1;

// --- pops and timers ----------------------------------------------------------------
// pops wait a beat before going off, so a crowd goes pop... pop... pop
function onFoePopped(e) {
  if (combo('rush')) G.p.rush = 2;
  if (!e.boss && buffN('party')) G.pops.push({ x: e.x, y: e.y - 6, t: 0.13 });
}
function partyPop({ x, y }) {
  const R = 42, dmg = 10 * buffN('party') * G.p.st.dmg;
  wave(x, y, R * 1.15, '#ffc0dc'); puff(x, y, 'dot', 14, 120); puff(x, y, 'heart', 5, 90); puff(x, y, 'star', 5, 110); Snd.play('pop');
  for (const f of [...G.foes]) if (!f.dead && Math.hypot(f.x - x, f.y - 5 - y) < R + f.r) { hurtFoe(f, dmg, Math.atan2(f.y - y, f.x - x), 90); touchFoe(f); if (combo('mallow') && !f.dead) { ignite(f); f.burnD *= 2; } }
  if (combo('storm')) chainZap({ x, y: y + 8 }, { chain: 2, chainR: 100, chainDmg: 1 }, dmg);
}
function updateCombos(dt) {
  if (G.p.rush > 0) G.p.rush -= dt;
  for (const q of G.pops) q.t -= dt;
  const due = G.pops.filter(q => q.t <= 0); G.pops = G.pops.filter(q => q.t > 0); due.forEach(partyPop);
  for (const e of [...G.foes]) {
    if (e.dead) continue;
    if (e.chill > 0) { e.chill -= dt; if (Math.random() < dt * 6) mote('flake', e.x + rnd(-9, 9), e.y - rnd(6, e.boss ? 44 : 22)); }
    if (e.burn > 0) {
      e.burn -= dt; e.burnT -= dt; if (Math.random() < dt * 14) mote('ember', e.x + rnd(-8, 8), e.y - rnd(2, e.boss ? 40 : 16));
      if (e.burnT <= 0) { e.burnT += 0.4; hurtFoe(e, e.burnD * 0.4, 0, 0); }
    }
  }
}
// a ring of wishes every sixth shot
function comboShot(x, y) {
  const p = G.p; p.shots = (p.shots || 0) + 1;
  if (!combo('comet') || p.shots % 6) return;
  for (let i = 0; i < 6; i++) pushBullet({ ...GUNS.starwand, dmg: 5 }, x, y, p.aim + i * TAU / 6);
  Snd.play('twinkle');
}
// pinball: shots grow stronger each time they bounce or pierce
function pinball(b) { if (combo('pinball') && (b.pin || 0) < 4) { b.pin = (b.pin || 0) + 1; b.dmg *= 1.25; b.r += 0.6; puff(b.x, b.y, 'star', 2, 50); } }
