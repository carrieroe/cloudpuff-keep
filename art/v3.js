'use strict';
// Third pass: the flat, hand-placed look of v2 made small, round and compact. Heads are two thirds of the body, faces sit low and wide.
// Each entry: [draw, width, height, outline colour]. The outline is always a deep shade of the character's own colour, never black.
const grid = (g, x, y, pal, s) => s.trim().split('\n').forEach((r, j) => [...r.trim()].forEach((k, i) => { if (pal[k]) g.set(x + i, y + j, pal[k]); }));
const face3 = (g, x1, x2, y, ink, cheek, glint) => { for (const x of [x1, x2]) { g.rect(x, y, 2, 3, ink); if (glint) g.rect(x, y + 2, 2, 1, glint); } g.rect(x1 - 3, y + 3, 2, 1, cheek).rect(x2 + 3, y + 3, 2, 1, cheek); };

function carrie3(g, f = 0) {
  const b = f % 2, up = f === 1 ? 1 : 0, vp = f === 3 ? 1 : 0;
  rows(g, 33 - up, '#e8486a', '9-11,8-11'); rows(g, 33 - vp, '#a62a5e', '15-17,15-18'); g.rect(10, 32, 2, 1 - up, '#2e2780').rect(15, 32, 2, 1 - vp, '#2e2780');
  grid(g, 0, 1 - b, { h: '#4b46b0', H: '#6f70dc', d: '#2e2780', r: '#e8486a', R: '#a62a5e', g: '#ffc64a', k: '#46356f', K: '#2f2257', l: '#6f5aa4', s: '#ecb684', S: '#c07c55', b: '#ea8465', e: '#2a1b45', i: '#8a4a3c', m: '#a62a5e', c: '#7fe0f5', w: '#ffffff', n: '#4b46b0', N: '#2e2780' }, `
...........hhhhh............
........hhhhhhHHHH..........
......hhhhhhhhhhHHH.........
.....hhhdddhhhhhhHHH........
....hhd...ddhhhhhhHH........
...chd.....dhhhhhhhHH.......
..cwc......dhhhhhhhhH.......
...c.......RrrrrgggrrH......
..........dRrrrrgdgrrhh.....
..hhhhhhhhdRrrrrgggrrhhHHHH.
.hhhhhhhhhhhhhhhhhhhhhhhhhHH
.hhhhhhhhhhhhhhhhhhhhhhhhhhh
..ddhhhhhhhhhhhhhhhhhhhhhhd.
....RRRRRRRRRRRRRRRRRRRRR...
...KKKKKKKKKKKKKKKKKKKKKKK..
...kkllkkkkkkkkkkkkkkkkkkK..
...klkkkkkkkkSkkkkkkkkkkkK..
...klkkkkSSkSssSkkkSSkkkkK..
...kkkkssssssssssssssskkkK..
...kkkssseesssssssseeskkkK..
...kkkssseesssssssseeskkkK..
...kkkssseisssssssseiskkkK..
...KkkbbsssssssssssssbbkkK..
...KkkkssssssmmssssssskkKK..
...KKkkkSSSSSSSSSSSSSkkkKK..
...KKKkRrrrrrggrrrrrrkkKK...
....KKkNnrrrrggrrrnnnkKKK...
....KKsNnnnnrrnnnnnnnsKK....
.....ssNnnnnnnnnnnnnnss.....
.......RRrrrrrrrrrrrr.......
`);
}
// the round body the animals share; y0 = top of the head
function chibi(g, y, fur, furD, coat, coatD, foot, footD, f) {
  const b = f % 2, up = f === 1 ? 1 : 0, vp = f === 3 ? 1 : 0;
  rows(g, y + 20 - up, foot, '8-11,7-11'); rows(g, y + 20 - vp, footD, '16-19,16-20');
  rows(g, y + 13 - b, coat, '8-19,7-20,6-21,6-21,6-21,6-21,7-20'); rows(g, y + 13 - b, coatD, '8-9,7-9,6-8,6-8,6-8,6-9,7-20'); rows(g, y + 16 - b, fur, '22,22-23,22'); rows(g, y + 16 - b, furD, '5,4-5,5');
  rows(g, y - b, fur, '9-18,6-21,5-22,4-23,3-24,3-24,3-24,3-24,3-24,3-24,3-24,4-23,5-22,7-20'); rows(g, y + 2 - b, furD, '5,4-5,3-4,3-4,3-4,3-4,3-4,3-5,3-5,4-7,5-10,7-20');
}
function mochi3(g, f = 0) {
  const b = f % 2, F = '#fff4e0', D = '#d3b8e0', P = '#ff8fab', Q = '#d4558c', K = '#4c2746', y = 12 - b;
  rows(g, 27, D, '3-4,2-5,2-5,3-4');
  rows(g, 1 - b, F, '10-11,9-12,9-12,9-12,9-12,9-12,9-12,9-12,9-12,9-12,9-13,9-13'); rows(g, 1 - b, D, '10,9,9,9,9,9,9,9,9,9,9,9'); rows(g, 3 - b, P, same(8, '11'));
  rows(g, 4 - b, F, '18-21,17-23,16-24,16-25,15-25,15-18,15-18,15-18'); rows(g, 6 - b, D, '22-24,21-25,21-25,21-25,21-25,22-24'); rows(g, 6 - b, '#ecd9ec', '19-21,19-20');
  chibi(g, 12, F, D, P, Q, F, D, f); rows(g, 25 - b, F, '10-17,12-15'); rows(g, 31 - b, F, '7-20'); rows(g, 31 - b, D, '7-9');
  face3(g, 9, 18, y + 6, K, '#ffb3c2'); g.rect(14, y + 8, 2, 1, Q).rect(14, y + 10, 2, 1, K).set(13, y + 9, K).set(16, y + 9, K);
  rows(g, 9 - b, P, '3-5 10-12,2-6 9-13,2-6 9-13,3-5 10-12'); rows(g, 11 - b, Q, '2-4 11-13,3-5 10-12'); rows(g, 10 - b, Q, '7-8,7-8');
}
function purrin3(g, f = 0) {
  const b = f % 2, F = '#ffa64f', D = '#dc6a3f', W = '#fff0d2', N = '#4b5cc0', M = '#333a8c', K = '#4a2138', y = 12 - b, s = [0, 1, 0, -1][f];
  rows(g, 19 + s, W, '1-2,0-3,0-3'); rows(g, 22 + s, F, '0-3,0-3,0-3,1-4,1-5,2-6,3-6'); rows(g, 23 + s, D, '0-3,,1-4');
  rows(g, 6 - b, F, '4-5 22-23,4-6 21-23,4-8 19-23,4-9 18-23,4-9 18-23,4-9 18-23,4-9 18-23'); rows(g, 8 - b, '#ff8fab', '5 22,5-6 21-22,5-7 20-22'); rows(g, 6 - b, D, '4,4,4,4,4,4');
  chibi(g, 12, F, D, N, M, '#8a5040', '#613246', f); rows(g, 20 - b, W, '12-17,11-18,10-19,11-18,12-17'); rows(g, 15 - b, D, '3-5 23-24,,3-5 23-24');
  rows(g, 25 - b, '#ffffff', '8-19,10-17'); rows(g, 25 - b, '#e8486a', '12-13 16-17,12-17'); g.rect(14, 26 - b, 2, 2, '#ffc64a');
  face3(g, 9, 18, y + 6, K, '#ff8a6a', '#2f8a6a'); g.rect(14, y + 8, 2, 1, '#e2567c').set(13, y + 10, K).rect(14, y + 9, 2, 1, K).set(16, y + 10, K);
  rows(g, 6 - b, '#ffffff', '10-17,8-19,8-19,9-18'); rows(g, 6 - b, '#c9c3e6', '10,8-9,8-9,9'); rows(g, 10 - b, N, '9-18'); rows(g, 11 - b, M, '9-20,11-21'); g.rect(14, 8 - b, 2, 2, '#ffc64a');
}
function kuma3(g, f = 0) {
  const b = f % 2, F = '#b5714a', D = '#7f4342', W = '#ffe3b8', R = '#e8486a', Q = '#a62a5e', K = '#3c1c30', T = '#42b59c', U = '#23797f', y = 12 - b;
  rows(g, 8 - b, F, '4-6 21-23,3-7 20-24,3-7 20-24,3-7 20-24,4-6 21-23'); rows(g, 9 - b, '#e09a72', '4-6 21-23,4-6 21-23'); rows(g, 9 - b, D, '3,3,3');
  chibi(g, 12, F, D, R, Q, F, D, f); for (let x = 7; x < 21; x += 3) g.rect(x, 29 - b, 2, 1, W);
  rows(g, 19 - b, W, '13-18,12-19,12-19,13-18'); face3(g, 8, 20, y + 6, K, '#e8825c'); g.rect(14, y + 7, 4, 2, K).rect(15, y + 9, 1, 1, K).set(14, y + 10, K).set(16, y + 10, K);
  rows(g, 25 - b, '#ffc64a', '7-20,7-20'); rows(g, 25 - b, '#dd8a35', '7-9,7-9'); rows(g, 27 - b, '#ffc64a', '7-9,7-9,7-9'); rows(g, 30 - b, '#dd8a35', '7 9');
  rows(g, 5 - b, T, '11-17,9-19,8-20,7-21,7-21'); rows(g, 5 - b, U, '11-12,9-11,8-10,7-9,7-9'); rows(g, 10 - b, W, '6-22,6-22'); rows(g, 10 - b, '#d9a98c', '6-8,6-8'); rows(g, 2 - b, W, '13-15,12-16,13-15'); g.rect(12, 3 - b, 1, 1, '#d9a98c');
}

// --- Cloudpuff Cellar's monsters ---
function gummy3(g, f = 0) { const P = '#ff8f7a', L = '#ffc08c', D = '#e4587e', X = '#b23a78', K = '#4a1f3d', s = f % 2;
  rows(g, 8 + s, P, '9-15,6-18,4-20,3-21,2-22,2-22,1-23,1-23,1-23,1-23,1-23,1-23' + (s ? '' : ',1-23') + ',2-22,4-9 15-20'); rows(g, 8 + s, D, '9,6-7,4-5,3-4,2-3,2-3,1-2,1-2,1-2,1-3,1-4,1-6' + (s ? '' : ',1-8') + ',2-22,4-9 15-20'); rows(g, 21, X, '2-8,4-9');
  rows(g, 9 + s, L, '14-17,15-19,17-20,18-21'); face3(g, 7, 16, 14 + s, K, D); g.set(11, 17 + s, K).rect(12, 18 + s, 1, 1, K).set(13, 17 + s, K);
  g.rect(12, 5 + s, 1, 4, '#1f7a70'); rows(g, 1 + s, '#8ed05a', '15-19,14-20,13-20,13-18'); rows(g, 3 + s, '#3aa372', '17-20,13-18'); rows(g, 3 + s, '#3aa372', '6-9,6-11,8-11'); rows(g, 3 + s, '#8ed05a', '7-8'); }
function onigiri3(g, f = 0) { const W = '#fffaf0', D = '#cfc0e6', N = '#3f6f66', M = '#2a4d55', K = '#3a2848', b = f % 2;
  rows(g, 21, '#ef8f78', '6-8 14-16'); rows(g, 2 - b, W, '10-13,8-15,7-16,6-17,6-17,5-18,4-19,4-19,3-20,3-20,2-21,2-21,2-21,1-22,1-22,1-22,1-22,2-21,3-20'); rows(g, 2 - b, D, '10,8-9,7-8,6-7,6-7,5-6,4-5,4-5,3-4,3-4,2-3,2-3,2-3,1-2,1-2,1-3,1-5,2-7 16-21,3-20');
  rows(g, 16 - b, N, '7-16,7-16,7-16,7-16,7-16'); rows(g, 16 - b, M, '7-8,7-8,7-8,7-8,7-16'); face3(g, 7, 15, 11 - b, K, '#f5a08c'); g.rect(11, 14 - b, 2, 1, K); g.set(13, 5 - b, D).set(16, 8 - b, D); }
function shroom3(g, f = 0) { const R = '#f0505e', L = '#ff8a5c', D = '#b8326c', X = '#7f2365', W = '#fff0d2', E = '#e6b394', S = '#fbe0b4', Z = '#d59a82', K = '#4a1f3d', b = f % 2;
  rows(g, 13, S, '6-18,5-19,5-19,5-19,5-19,5-19,5-19,6-18,6-9 14-17'); rows(g, 13, Z, '6-18,5-7,5-6,5-6,5-6,5-7,5-9,6-18,6-9 14-17'); face3(g, 9, 16, 15, K, '#f2957e'); g.rect(13, 18, 1, 1, K);
  rows(g, 1 + b, R, '9-15,7-18,5-20,4-21,3-22,2-23,1-23,1-24,0-24,0-24,0-24,1-23,3-21'); rows(g, 1 + b, L, '13-15,14-18,16-20,18-21,20-22'); rows(g, 4 + b, D, '4,3,2-3,1-2,1-3,0-3,0-5,0-24,1-23,3-21'); rows(g, 12 + b, X, '1-12,3-21');
  rows(g, 3 + b, W, '9-11,8-12,8-12,9-11'); rows(g, 5 + b, E, '8-9,9-10'); rows(g, 6 + b, W, '17-19,16-20,16-20,17-19'); rows(g, 8 + b, E, '16-17,17-18'); rows(g, 8 + b, W, '3-5,3-5'); g.rect(13, 9 + b, 2, 1, W).rect(15, 2 + b, 2, 1, W); }
function batty3(g, f = 0) { const P = '#a67be8', L = '#c9a4ff', D = '#7448bd', X = '#4f2f94', K = '#2f1a4f', Q = '#ff9ab8', w = f % 2 ? 4 : 0;
  rows(g, 7 + w, D, '1-4 27-30,0-6 25-31,0-8 23-31,0-9 22-31,0-9 22-31,0-2 4-6 8-9 22-23 25-27 29-31,0 4-5 9 22 26-27 31'); rows(g, 8 + w, X, '4-6 25-27,5-8 23-26,7-9 22-24');
  rows(g, 2, P, '8-9 21-22,8-11 20-22,8-12 19-22,8-13 18-22,9-14 17-21'); rows(g, 4, Q, '9-10 20-21,10-11 19-20,11 19'); rows(g, 6, P, '11-19,9-21,8-22,8-23,7-23,7-23,7-23,7-23,8-23,8-22,9-21,11-19'); rows(g, 7, D, '9,8-9,8,7-8,7-8,7-8,7-9,8-10,8-12,9-21,11-19'); rows(g, 7, L, '16-19,18-20'); rows(g, 14, '#e6d0ff', '13-18,13-18,14-17');
  face3(g, 11, 19, 10, K, Q); g.rect(14, 14, 4, 1, K).set(14, 15, '#ffffff').set(17, 15, '#ffffff'); }
function chick3(g, f = 0) { const Y = '#ffd95c', L = '#fff0a0', D = '#f0a03c', X = '#c9703a', K = '#4f2a2c', b = f % 2;
  rows(g, 21, '#e8743c', '7-9 14-16'); rows(g, 6 - b, Y, '9-15,7-17,5-19,4-20,3-21,3-21,2-22,2-22,2-22,2-22,2-22,3-21,3-21,5-19,7-17'); rows(g, 7 - b, D, '7,5-6,4-5,3-4,3-4,2-3,2-3,2-3,2-4,2-5,3-7,3-9,5-19,7-17'); rows(g, 7 - b, L, '14-16,15-18,17-19');
  rows(g, 13 - b, D, '1-5,0-6,0-6,1-5'); rows(g, 13 - b, L, '2-5'); face3(g, 9, 17, 11 - b, K, '#ff9a6c'); rows(g, 13 - b, '#f2803c', '12-15,13-14'); rows(g, 14 - b, X, '13-14');
  g.rect(12, 3 - b, 1, 3, '#6b4650').rect(13, 2 - b, 2, 1, '#6b4650').rect(15, 0, 2, 2, f % 2 ? '#fff0a0' : '#f0505e'); }

const V3 = { carrie: [carrie3, 28, 36, '#231a4d'], mochi: [mochi3, 28, 36, '#8a4d80'], purrin: [purrin3, 28, 36, '#6b2c45'], kuma: [kuma3, 28, 36, '#4d2238'],
  gummy: [gummy3, 25, 24, '#8e2560'], onigiri: [onigiri3, 24, 23, '#6d5a94'], shroom: [shroom3, 25, 23, '#6b1d55'], batty: [batty3, 32, 20, '#3a2070'], chick: [chick3, 24, 23, '#96502f'] };
const draw3 = (k, f = 0, line = true) => { const [fn, w, h, c] = V3[k], q = new Pix(w, h); fn(q, f); const g = new Pix(w + 2, h + 2); lay3(g, q); if (line) { const add = []; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (!g.get(x, y) && (g.get(x - 1, y) || g.get(x + 1, y) || g.get(x, y - 1) || g.get(x, y + 1))) add.push([x, y]); for (const [x, y] of add) g.set(x, y, c); } return g.canvas(); };
const lay3 = (g, s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.get(x, y); if (c) g.set(x + 1, y + 1, c); } };
