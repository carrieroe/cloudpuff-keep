'use strict';
// Builds one random floor: a graph of rooms on a coarse grid, carved into a tile map.
const TS = 16, CW = 42, CH = 30, PAD = 15; // CW, CH = grid cell in tiles (even, and bigger than the biggest room), PAD = open sky around the whole floor
const rnd = (a, b) => a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = irnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function genFloor(floor) {
  const rooms = [], at = new Map(), key = (x, y) => x + ',' + y;
  const inB = (x, y) => Math.abs(x) <= 3 && Math.abs(y) <= 2;
  const add = (cx, cy, type, from) => {
    const r = { cx, cy, type, links: [], depth: from ? from.depth + 1 : 0, id: rooms.length, seen: false, cleared: false, fade: 1, doors: [], props: [], foes: 0 };
    rooms.push(r); at.set(key(cx, cy), r);
    if (from) link(from, r);
    return r;
  };
  const link = (a, b) => { a.links.push(b); b.links.push(a); };
  const free = r => DIRS.map(([x, y]) => [r.cx + x, r.cy + y]).filter(([x, y]) => inB(x, y) && !at.has(key(x, y)));

  const start = add(0, 0, 'start');
  for (let n = 6 + Math.min(floor, 4), tries = 0; n > 0 && tries < 400; tries++) {
    const host = Math.random() < 0.6 ? rooms[rooms.length - 1] : pick(rooms), f = free(host);
    if (!f.length || host.links.length >= 3) continue;
    add(...pick(f), 'fight', host); n--;
  }
  // a few loops so the map is not a pure tree
  const fights = rooms.filter(r => r.type === 'fight');
  for (const r of fights) for (const [x, y] of [[1, 0], [0, 1]]) {
    const o = at.get(key(r.cx + x, r.cy + y));
    if (o && o.type === 'fight' && !r.links.includes(o) && Math.random() < 0.3) link(r, o);
  }
  // special rooms hang off fight rooms as dead ends; the boss is as deep as possible
  const attach = (type, hosts) => { for (const h of hosts) { const f = free(h); if (f.length) return add(...pick(f), type, h); } };
  // a crowded map can run out of free spots, so try again until everything fits
  if (!attach('boss', [...fights].sort((a, b) => b.depth - a.depth))) return genFloor(floor);
  for (const t of ['gun', 'item', 'shop']) if (!attach(t, shuffle([...fights]))) return genFloor(floor);

  // place rooms on the tile map
  const minX = Math.min(...rooms.map(r => r.cx)), minY = Math.min(...rooms.map(r => r.cy));
  const W = (Math.max(...rooms.map(r => r.cx)) - minX+ 1) * CW + 2 * PAD, H = (Math.max(...rooms.map(r => r.cy)) - minY + 1) * CH + 2 * PAD;
  const map = new Uint8Array(W * H);
  const size = { start: [21, 14], fight: null, boss: [36, 25], gun: [14, 11], item: [14, 11], shop: [21, 14] };
  for (const r of rooms) {
    [r.w, r.h] = size[r.type] || [irnd(24, 34), irnd(17, 23)];
    r.mx = (r.cx - minX) * CW + CW / 2 + PAD; r.my = (r.cy - minY) * CH + CH / 2 + PAD;
    r.x = r.mx - (r.w >> 1); r.y = r.my - (r.h >> 1);
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) map[y * W + x] = 1;
  }
  const halls = [];
  for (const a of rooms) for (const b of a.links) {
    if (b.id < a.id) continue;
    if (a.cy === b.cy) {
      const [l, r] = a.cx < b.cx ? [a, b] : [b, a];
      halls.push({ a, b, x: l.x + l.w, y: l.my - 1, w: r.x - l.x - l.w, h: 3 });
      for (let i = -1; i < 2; i++) { l.doors.push([l.x + l.w, l.my + i, 0]); r.doors.push([r.x - 1, l.my + i, 0]); }
    } else {
      const [t, d] = a.cy < b.cy ? [a, b] : [b, a];
      halls.push({ a, b, x: t.mx - 1, y: t.y + t.h, w: 3, h: d.y - t.y - t.h });
      for (let i = -1; i < 2; i++) { t.doors.push([t.mx + i, t.y + t.h, 1]); d.doors.push([t.mx + i, d.y - 1, 1]); }
    }
  }
  for (const h of halls) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) map[y * W + x] = 1;
  rooms.forEach(r => r.doorSet = new Set(r.doors.map(([x, y]) => y * W + x)));

  // furniture
  for (const r of rooms) {
    const pillar = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) map[(y + j) * W + x + i] = 2; };
    if (r.type === 'fight') {
      const L = irnd(0, 4), qx = Math.floor(r.w / 4), qy = Math.floor(r.h / 4);
      if (L === 1) for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pillar(sx ? r.x + r.w - qx - 3 : r.x + qx, sy ? r.y + r.h - qy - 2 : r.y + qy, 3, 2);
      if (L === 2) { pillar(r.x + qx, r.my - 1, 3, 3); pillar(r.x + r.w - qx - 3, r.my - 1, 3, 3); }
      if (L === 3) pillar(r.mx - 3, r.my - 1, 6, 2);
      if (L === 4) { pillar(r.x + qx, r.y + qy, 6, 2); pillar(r.x + r.w - qx - 6, r.y + r.h - qy - 2, 6, 2); }
    }
    const spot = (pad, gap) => {
      for (let t = 0; t < 40; t++) {
        const x = rnd(r.x + pad, r.x + r.w - pad) * TS, y = rnd(r.y + pad, r.y + r.h - pad) * TS, tx = x / TS, ty = y / TS;
        if (Math.abs(tx - r.mx - 0.5) < 2.4 || Math.abs(ty - r.my - 0.5) < 2.4) continue; // keep door lanes open
        let ok = true;
        for (let j = -2; j <= 2 && ok; j++) for (let i = -2; i <= 2; i++) if (map[Math.floor(ty + j * 0.7) * W + Math.floor(tx + i * 0.9)] !== 1) { ok = false; break; }
        if (ok && r.props.every(p => Math.hypot(p.x - x, p.y - y) > gap)) return [Math.round(x), Math.round(y)];
      }
    };
    const put = (kind, n, pad, gap, o) => { for (let i = 0; i < n; i++) { const s = spot(pad, gap); if (s) r.props.push({ kind, x: s[0], y: s[1], room: r, ...o() }); } };
    if (r.type === 'fight') {
      put('table', irnd(2, 4), 2.6, 46, () => ({ w: 30, h: 16, hp: 45 }));
      put('jar', irnd(1, 3), 1.6, 30, () => ({ w: 13, h: 10, hp: 8 }));
    }
    if (r.type === 'boss') put('table', 4, 3, 60, () => ({ w: 30, h: 16, hp: 70 }));
    if (r.type !== 'boss') {
      // pots line the corners
      for (const [sx, sy] of shuffle([[0, 0], [1, 0], [0, 1], [1, 1]]).slice(0, irnd(1, 4)))
        r.props.push({ kind: 'pot', v: irnd(0, 2), room: r, w: 11, h: 9, hp: 5, x: (sx ? r.x + r.w - 0.9 : r.x + 0.9) * TS, y: (sy ? r.y + r.h - 0.8 : r.y + 1) * TS });
    }
  }
  // walls around every floor tile
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (!map[y * W + x]) {
    let n = false;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (map[(y + j) * W + x + i] === 1) n = true;
    if (n) map[y * W + x] = 2;
  }
  return { rooms, halls, map, W, H, start, lock: null, ...paintFloor(map, W, H, floor) };
}

function paintFloor(map, W, H, floor) {
  const th = THEMES[floor], T = SPR.tiles[floor], cv = newCanvas(W * TS, H * TS), g = cv.getContext('2d');
  g.fillStyle = th.bg; g.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < W * H / 70; i++) g.drawImage(pick(SPR.cloud[floor]), Math.round(rnd(-40, cv.width)), Math.round(rnd(-20, cv.height)));
  if (th.palms) for (let i = 0; i < W * H / 220; i++) g.drawImage(SPR.palm, irnd(0, cv.width), irnd(0, cv.height));
  if (th.specks) for (let i = 0; i < W * H / 12; i++) { g.fillStyle = pick(th.specks); g.fillRect(irnd(0, cv.width), irnd(0, cv.height), 1, 1); }
  const sky = newCanvas(cv.width, cv.height); sky.getContext('2d').drawImage(cv, 0, 0); // bare sky hides rooms not found yet
  const m = (x, y) => map[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = m(x, y), X = x * TS, Y = y * TS;
    if (t === 1) {
      const c = (x + y) & 1;
      g.drawImage(Math.random() < 0.07 ? pick(T.deco)[c] : T.floor[c], X, Y);
      if (y > 0 && m(x, y - 1) === 2) { g.fillStyle = 'rgba(90,40,90,.18)'; g.fillRect(X, Y, TS, 5); }
      if (x > 0 && m(x - 1, y) === 2) { g.fillStyle = 'rgba(90,40,90,.10)'; g.fillRect(X, Y, 3, TS); }
    } else if (t === 2) {
      if (y < H - 1 && m(x, y + 1) === 1) g.drawImage(T.face[x & 1], X, Y);
      else {
        g.drawImage(T.top, X, Y); g.fillStyle = th.ice; // icing rim where the wall top meets open space
        if (x < W - 1 && m(x + 1, y) === 1) g.fillRect(X + 13, Y, 3, TS);
        if (x > 0 && m(x - 1, y) === 1) g.fillRect(X, Y, 3, TS);
        if (y > 0 && m(x, y - 1) === 1) g.fillRect(X, Y, TS, 3);
      }
    }
  }
  return { img: cv, sky };
}
