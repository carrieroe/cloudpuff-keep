'use strict';
// New-look test copy: the level-up page. Every treat is a little character of its own, sitting in a painted storybook card.

// --- the treats, 60 x 60 art pixels, lit from the upper left like everything else ------------------------------------------
// four soft tones from light to deep, then the outline
const T_ROSE = ['#ffe8ee', '#ffb8cc', '#f48cb0', '#c870ac', '#8c3c74'], T_MINT = ['#f0fcd8', '#bcecc0', '#84d0b4', '#60a4b0', '#2f6c74'], T_SKY = ['#ecfcff', '#b8e4fa', '#88bcf0', '#7c94dc', '#3c4c94'], T_LILA = ['#f6eeff', '#d8c0fa', '#b098ea', '#8874d0', '#4c3c8c'],
  T_BUTR = ['#fffcd4', '#ffe890', '#fcc470', '#e8946c', '#985040'], T_PEAC = ['#fff2de', '#ffd4ac', '#f6a890', '#d08090', '#8c4458'], T_CREM = ['#fffef6', '#fff2de', '#f0d8de', '#ccb4d8', '#7c5c94'], T_CHOC = ['#e8bc9c', '#bc8070', '#905868', '#684460', '#4c2848'], T_RED = ['#ffc4b8', '#fc8490', '#e0587c', '#a84484', '#702050'];
let treatMood = '';
const soft = (g, shape, t, o = {}) => form(g, shape, t.slice(0, 4), t[4], { cuts: [-0.45, 0.28, 0.8], ...o });
// big shiny eyes, blush and a tiny mouth: 'w' cat smile, 'u' smile, 'o' open and delighted, 'z' asleep
function sweetFace(g, cx, y, gap, m = 'u', ink = '#40245c', cheek = '#ff88a8') {
  const happy = treatMood === 'happy', a = cx - gap - 1, b = cx + gap - 1;
  for (const x of [a, b]) if (m === 'z' && !happy) g.rect(x - 1, y + 2, 1, 1, ink).rect(x, y + 3, 3, 1, ink).rect(x + 3, y + 2, 1, 1, ink); else if (happy) g.rect(x - 1, y + 3, 1, 1, ink).rect(x, y + 2, 1, 1, ink).rect(x + 1, y + 1, 1, 1, ink).rect(x + 2, y + 2, 1, 1, ink).rect(x + 3, y + 3, 1, 1, ink);
    else g.rect(x, y, 3, 5, ink).rect(x, y + 1, 1, 2, '#ffffff').rect(x + 2, y + 3, 1, 1, '#b8a0e0');
  g.rect(a - 4, y + 5, 4, 2, cheek).rect(b + 3, y + 5, 4, 2, cheek); const t = y + 5;
  if (m === 'o' || (happy && m !== 'w')) g.rect(cx - 2, t, 5, 1, ink).rect(cx - 1, t + 1, 3, 2, '#e8547c').rect(cx - 2, t + 1, 1, 1, ink).rect(cx + 2, t + 1, 1, 1, ink).rect(cx - 1, t + 3, 3, 1, ink);
  else if (m === 'w') g.set(cx - 2, t, ink).set(cx - 1, t + 1, ink).set(cx, t, ink).set(cx + 1, t + 1, ink).set(cx + 2, t, ink); else g.set(cx - 1, t, ink).set(cx, t + 1, ink).set(cx + 1, t, ink);
}
const shine = (g, x, y) => g.rect(x, y, 4, 2, '#ffffff').rect(x - 2, y + 2, 2, 3, '#ffffff');
const toes = (g, cx, y, gap, t) => { for (const s of [-1, 1]) soft(g, R5(cx + s * gap, y, 4.6, 3.4, 2), t, { cuts: [-0.3, 0.5, 1] }); };
const sparkle = (g, x, y, c = '#fff4b0', r = 2) => g.rect(x - r, y, r * 2 + 1, 1, c).rect(x, y - r, 1, r * 2 + 1, c).set(x, y, '#ffffff');
const bow = (g, x, y, t, r = 5) => { for (const s of [-1, 1]) soft(g, C5([[x, y], [x + s * r, y - r * 0.8], [x + s * (r + 3), y], [x + s * r, y + r * 0.8]]), t, { cuts: [-0.2, 0.5, 1] }); soft(g, R5(x, y, 2.6, 2.6, 2), t); };
const TREAT = {
  power(g) { // a swirly lollipop with a bow
    soft(g, P5([[28, 36], [33, 36], [33, 58], [28, 58]]), T_CREM); soft(g, R5(30, 22, 20, 20, 2), T_ROSE, { on: q => { for (let i = 0; i < 300; i++) { const a = i * 0.07, r = 11.5 + i * 0.03; q.rect(29 + Math.cos(a) * r, 21 + Math.sin(a) * r, 2, 2, i % 60 < 30 ? '#fff6f4' : '#ffd4e0'); } } });
    form(g, R5(30, 23, 12.5, 11.5, 2.2), ['#fffaf2', '#ffecec'], null, { cuts: [0.6] }); sweetFace(g, 30, 19, 6, 'o'); bow(g, 30, 44, T_LILA, 7); shine(g, 17, 8);
  },
  rapid(g) { // a teacup in a hurry
    soft(g, R5(47, 34, 8.5, 8, 2), T_MINT); g.ell(47, 34, 4, 4, null); toes(g, 28, 54, 8, T_LILA); soft(g, C5([[9, 23], [47, 23], [46, 38], [40, 50], [28, 53], [16, 50], [10, 38]]), T_MINT); soft(g, R5(28, 23, 19.5, 5.6, 2), T_CREM); form(g, R5(28, 23.5, 16, 3.6, 2), ['#d4ec94', '#a4d084'], null, { cuts: [0.2] });
    sweetFace(g, 28, 34, 8, 'o'); g.rect(14, 46, 2, 2, '#ffffff').rect(40, 45, 2, 2, '#ffffff'); form(g, heartM(22, 12, 4), ['#ffffff', '#ffdce8'], null, { cuts: [0.3] }); form(g, heartM(35, 8, 3), ['#ffffff', '#ffdce8'], null, { cuts: [0.3] }); g.rect(0, 32, 5, 1, '#ffffff').rect(1, 38, 6, 1, '#ffffff').rect(0, 44, 5, 1, '#ffffff');
  },
  feet(g) { // two cosy socks, best friends
    for (const [x, y, t, st] of [[33, 3, T_SKY, '#ffffff'], [9, 9, T_ROSE, '#ffffff']]) {
      soft(g, C5([[x + 2, y + 2], [x + 18, y + 2], [x + 18, y + 24], [x + 22, y + 33], [x + 18, y + 43], [x + 2, y + 44], [x - 5, y + 40], [x - 5, y + 33], [x + 2, y + 27]]), t, { on: q => q.rect(x - 8, y + 12, 34, 3, st) }); soft(g, R5(x + 10, y + 4, 10.5, 4.6, 3), T_CREM); form(g, heartM(x + 10, y + 5, 2.4), ['#ff9cb8'], null);
      sweetFace(g, x + 9, y + 23, 5, 'w');
    }
  },
  heart(g) { // a plump heart with wings
    for (const s of [-1, 1]) soft(g, C5(mir(30, s, [[17, 26], [25, 16], [29, 20], [28, 27], [25, 32], [18, 35]])), T_CREM, { flip: s > 0 });
    soft(g, heartM(30, 30, 20), T_RED); sweetFace(g, 30, 25, 8, 'o', '#50183c', '#ffb0b4'); shine(g, 18, 14); sparkle(g, 51, 10); sparkle(g, 8, 47);
  },
  snack(g) { // a mochi bunny with a strawberry hat
    for (const x of [19, 39]) { soft(g, R5(x, 16, 5.6, 11, 2), T_CREM); g.ell(x, 17, 2, 6, '#ffb8cc'); } soft(g, C5([[30, 20], [46, 25], [54, 39], [50, 51], [30, 54], [10, 51], [6, 39], [14, 25]]), T_CREM); sweetFace(g, 30, 34, 9, 'w');
    soft(g, C5([[23, 15], [30, 12], [37, 15], [35, 23], [30, 27], [25, 23]]), T_RED, { on: q => { for (const [x, y] of [[26, 18], [32, 17], [30, 22], [34, 20]]) q.rect(x, y, 1, 2, '#fff4b0'); } }); leaf5(g, [[30, 14], [23, 11], [28, 9], [33, 8], [37, 12]]); for (const x of [17, 43]) soft(g, R5(x, 49, 4, 3, 2), T_CREM);
  },
  shield(g) { // a sleepy star, tucked into a blanket
    soft(g, P5(starP(30, 25, 24, 13)), T_BUTR); sweetFace(g, 30, 21, 7, 'z', '#703c3c'); soft(g, C5([[8, 36], [20, 33], [30, 37], [40, 33], [52, 36], [54, 48], [46, 56], [30, 57], [14, 56], [6, 48]]), T_SKY, { on: q => { for (const [x, y] of [[15, 43], [28, 48], [42, 42], [20, 52], [47, 49], [35, 41]]) sparkle(q, x, y, '#fffbe0', 1); } });
    soft(g, C5([[7, 35], [20, 32], [30, 36], [40, 32], [53, 35], [52, 40], [40, 38], [30, 41], [20, 38], [8, 40]]), T_CREM); g.rect(47, 6, 5, 1, '#ffffff').rect(50, 7, 1, 1, '#ffffff').rect(49, 8, 1, 1, '#ffffff').rect(48, 9, 1, 1, '#ffffff').rect(47, 10, 5, 1, '#ffffff').rect(54, 1, 3, 1, '#ffffff').rect(55, 2, 1, 1, '#ffffff').rect(54, 3, 3, 1, '#ffffff');
  },
  pockets(g) { // a tiny backpack, stuffed with sweets
    g.ell(30, 12, 8, 7, T_LILA[4]).ell(30, 12, 5, 4.4, null); candy(g, 15, 13, 6); soft(g, P5(starP(43, 13, 9, 4.6)), T_BUTR); toes(g, 30, 54, 10, T_PEAC); soft(g, R5(30, 35, 21, 19.5, 2.9), T_LILA); soft(g, C5([[9, 22], [18, 16], [42, 16], [51, 22], [50, 30], [42, 33], [18, 33], [10, 30]]), T_ROSE); form(g, heartM(30, 29, 4.6), T_BUTR.slice(0, 3), T_BUTR[4], { cuts: [-0.3, 0.4] }); sweetFace(g, 30, 38, 10, 'w');
  },
  reload(g) { // a soft cat's paw, waving
    soft(g, C5([[16, 34], [44, 34], [46, 57], [14, 57]]), T_PEAC); soft(g, R5(30, 29, 21, 17.5, 2.2), T_PEAC); for (const [x, y] of [[12, 16], [24, 9], [37, 9], [48, 16]]) { soft(g, R5(x, y, 7, 8, 2), T_PEAC); form(g, R5(x, y + 1, 3.6, 4.4, 2), ['#ffd0dc', '#ff9cb8'], null, { cuts: [0] }); }
    form(g, C5([[30, 20], [39, 24], [42, 33], [36, 38], [30, 36], [24, 38], [18, 33], [21, 24]]), ['#ffd0dc', '#ffa4bc', '#f080a4'], null, { cuts: [-0.4, 0.5] }); sweetFace(g, 30, 26, 5, 'w', '#80305c', '#ffc4d0'); soft(g, R5(30, 50, 18, 4, 3), T_SKY); g.ell(30, 51, 3, 3, '#985040').ell(30, 51, 2, 2, '#ffe890');
  },
  zip(g) { // a shooting star in heart glasses
    form(g, C5([[2, 52], [10, 36], [24, 22], [40, 34], [26, 46], [12, 54]]), ['#fffef0', '#ffe0ec', '#d4c8fc', '#a8d4fa'], null, { cuts: [-0.2, 0.3, 0.7] }); soft(g, P5(starP(36, 24, 22, 12.5, 5, 0.18)), T_BUTR); g.rect(33, 21, 7, 2, T_ROSE[4]); for (const x of [28, 44]) { soft(g, heartM(x, 22, 6.2), T_ROSE); g.rect(x - 3, 19, 2, 2, '#ffffff'); }
    g.rect(33, 31, 6, 1, '#703c3c').rect(34, 32, 4, 2, '#e8547c').rect(35, 34, 2, 1, '#703c3c').rect(24, 30, 4, 2, '#ffa08c').rect(45, 30, 4, 2, '#ffa08c'); sparkle(g, 10, 24); sparkle(g, 24, 54);
  },
  tumble(g) { // a roll cake, mid-roll
    soft(g, R5(36, 31, 20, 21, 2.2), T_PEAC); soft(g, R5(26, 31, 21, 21.5, 2.1), T_BUTR); form(g, R5(26, 31, 17, 17.5, 2), ['#fffdf4', '#fff0e0'], null, { cuts: [0.6] }); for (let i = 0; i < 190; i++) { const a = 2.4 + i * 0.05, r = 12 + i * 0.02; g.rect(25 + Math.cos(a) * r, 30 + Math.sin(a) * r, 2, 2, i < 150 ? '#ffb0c8' : '#ffd0dc'); }
    sweetFace(g, 26, 27, 6, 'o'); soft(g, R5(39, 11, 5, 5, 2), T_RED); g.rect(37, 8, 2, 2, '#ffffff'); leaf5(g, [[40, 7], [43, 2], [48, 3], [45, 7]]); g.rect(1, 50, 6, 1, '#ffffff').rect(3, 54, 8, 1, '#ffffff').rect(50, 54, 6, 1, '#ffffff');
  },
  luck(g) { // a lucky clover and its ladybird
    g.line(31, 36, 37, 58, '#3c8474', 3); for (const [x, y] of [[18, 17], [42, 17], [18, 38], [42, 38]]) soft(g, heartM(x, y, 10.5), T_MINT); soft(g, R5(30, 27, 13, 12, 2.2), T_MINT, { cuts: [-0.1, 0.8, 1.2] }); sweetFace(g, 30, 23, 6, 'u', '#1f4c54');
    g.ell(48, 8, 2, 2, '#4c2848'); soft(g, R5(48, 12, 6, 5, 2), T_RED); g.rect(48, 8, 1, 9, '#702050').rect(45, 11, 2, 2, '#702050').rect(50, 12, 2, 2, '#702050');
  },
  sweet(g) { // a wrapped sweet
    for (const s of [-1, 1]) soft(g, C5([[30 + s * 15, 30], [30 + s * 24, 17], [30 + s * 29, 22], [30 + s * 26, 30], [30 + s * 29, 39], [30 + s * 24, 43]]), T_BUTR, { flip: s > 0 }); soft(g, R5(30, 30, 18, 17, 2.1), T_ROSE, { on: q => { for (const x of [-4, 14, 32, 50]) q.line(x, 48, x + 14, 12, '#fff2f4', 5); } }); form(g, R5(30, 31, 12, 9, 2.4), ['#fff8f4', '#ffe4ea'], null, { cuts: [0.7] }); sweetFace(g, 30, 27, 7, 'o'); shine(g, 18, 17); sparkle(g, 10, 9); sparkle(g, 50, 52);
  },
  bell(g) { // a jingle bell with a ribbon
    soft(g, R5(30, 51, 5.5, 5, 2), T_PEAC); soft(g, C5([[30, 10], [42, 14], [46, 28], [53, 43], [44, 48], [30, 49], [16, 48], [7, 43], [14, 28], [18, 14]]), T_BUTR); soft(g, R5(30, 44.5, 23.5, 4.6, 3), T_PEAC); sweetFace(g, 30, 27, 8, 'o', '#703c3c'); bow(g, 30, 9, T_RED, 9); shine(g, 19, 18); for (const s of [-1, 1]) g.line(30 + s * 26, 22, 30 + s * 28, 28, '#ffffff', 1).line(30 + s * 22, 17, 30 + s * 24, 20, '#ffffff', 1);
  },
  seek(g) { // a magnet that loves everyone
    soft(g, m => { R5(30, 28, 23, 22, 2.3)(m); m.rect(7, 28, 46, 24, 1); for (let y = 34; y < 60; y++) for (let x = 24; x < 36; x++) m.set(x, y, null); for (let y = 52; y < 60; y++) for (let x = 0; x < 60; x++) m.set(x, y, null); }, T_RED, { on: q => q.rect(0, 43, 60, 10, '#fffaf4').rect(0, 49, 60, 4, '#e0d0f0') });
    sweetFace(g, 30, 19, 9, 'u', '#50183c', '#ffb0b4'); shine(g, 16, 10); form(g, heartM(30, 49, 4.4), ['#ffd0dc', '#ff9cbc'], null, { cuts: [0] }); for (const x of [15, 45]) sparkle(g, x, 57, '#ffffff', 2);
  },
  poke(g) { // a hedgehog: pointy, but friendly
    const p = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (0.86 + i * 1.28 / 26), r = i % 2 ? 19 : 26; p.push([30 + Math.cos(a) * r * 1.04, 33 + Math.sin(a) * r]); } p.push([48, 50], [12, 50]); toes(g, 30, 53, 10, T_PEAC); soft(g, P5(p), T_CHOC); for (const x of [15, 45]) soft(g, R5(x, 24, 5, 5, 2), T_PEAC); soft(g, C5([[30, 25], [42, 24], [48, 36], [45, 48], [30, 53], [15, 48], [12, 36], [18, 24]]), T_PEAC, { cuts: [0, 0.8, 1.3] }); sweetFace(g, 30, 33, 9, 'w', '#40245c');
    g.rect(29, 37, 3, 2, '#40245c'); bloom5(g, 43, 18, '#ffb8cc', '#f48cb0');
  },
  boing(g) { // a wobbly jelly with a cherry on top
    g.line(31, 8, 38, 1, '#3c8474', 2); soft(g, R5(30, 11, 6, 6, 2), T_RED); g.rect(27, 8, 2, 2, '#ffffff'); soft(g, R5(30, 51, 27, 5.5, 2.5), T_CREM); soft(g, C5([[15, 18], [30, 14], [45, 18], [50, 33], [53, 48], [42, 52], [18, 52], [7, 48], [10, 33]]), T_LILA, { on: q => q.ell(38, 44, 3, 2, '#d8c0fa').ell(15, 42, 2, 2, '#d8c0fa') }); soft(g, C5([[14, 18], [30, 13], [46, 18], [47, 25], [41, 28], [36, 23], [30, 28], [24, 23], [19, 28], [13, 25]]), T_CREM); sweetFace(g, 30, 33, 9, 'o');
  },
  zap(g) { // a little storm cloud giving out hugs
    soft(g, circ([18, 30, 13], [42, 30, 13], [30, 22, 16], [30, 35, 17, 11]), T_LILA); sweetFace(g, 30, 25, 9, 'w'); shine(g, 21, 11); soft(g, P5([[33, 38], [20, 48], [28, 48], [24, 59], [41, 46], [33, 46], [38, 38]]), T_BUTR, { cuts: [-0.3, 0.3, 0.9] }); for (const x of [20, 41]) soft(g, R5(x, 43, 4.6, 3.8, 2), T_LILA); sparkle(g, 8, 10, '#ffe890'); sparkle(g, 52, 12, '#ffe890'); sparkle(g, 51, 51, '#ffe890');
  },
  cocoa(g) { // a mug of cocoa, marshmallow aboard
    soft(g, R5(47, 37, 8.5, 9, 2), T_RED); g.ell(47, 37, 4, 4.6, null); for (const [x, y] of [[21, 17], [34, 15]]) soft(g, R5(x, y, 7.5, 6.5, 3), T_CREM); soft(g, C5([[9, 22], [46, 22], [46, 46], [42, 55], [13, 55], [9, 46]]), T_RED); soft(g, R5(27.5, 23, 19, 5.4, 2), T_CHOC); for (const [x, y] of [[21, 21], [34, 19]]) soft(g, R5(x, y - 1, 7, 5, 3), T_CREM, { cuts: [0, 0.8, 1.2] }); g.rect(18, 19, 1, 2, '#40245c').rect(23, 19, 1, 2, '#40245c').rect(20, 21, 2, 1, '#ff88a8'); sweetFace(g, 27, 35, 8, 'u', '#50183c', '#ffb0b4'); form(g, heartM(27, 49, 3), ['#fff2f4'], null);
    for (const [x, y] of [[13, 4], [43, 3]]) g.line(x, y, x + 2, y + 3, '#ffffff', 1).line(x + 2, y + 3, x, y + 6, '#ffffff', 1).line(x, y + 6, x + 2, y + 9, '#ffffff', 1);
  },
  chilly(g) { // a blueberry wrapped up warm
    soft(g, R5(30, 31, 21, 21, 2.1), T_SKY); sweetFace(g, 30, 27, 9, 'o', '#28346c', '#f4a0cc'); soft(g, C5([[9, 25], [12, 14], [22, 8], [38, 8], [48, 14], [51, 25], [44, 24], [39, 20], [33, 24], [27, 20], [21, 24], [15, 20]]), T_CREM); leaf5(g, [[30, 10], [20, 6], [23, 1], [31, 5]]); leaf5(g, [[30, 10], [32, 3], [40, 1], [40, 7]], 1);
    soft(g, C5([[10, 41], [20, 45], [30, 46], [40, 45], [50, 41], [50, 48], [40, 53], [30, 54], [20, 53], [10, 48]]), T_RED, { on: q => { for (const x of [16, 27, 38, 49]) q.rect(x, 38, 3, 20, '#fff2f4'); } }); soft(g, P5([[38, 48], [45, 47], [47, 59], [40, 59]]), T_RED); for (const [x, y] of [[5, 12], [55, 33], [4, 37]]) sparkle(g, x, y, '#ffffff', 2);
  },
  party(g) { // a party popper having the best day
    soft(g, P5([[8, 57], [19, 22], [42, 42]]), T_LILA, { on: q => { q.line(13, 38, 29, 54, '#ffe890', 3).line(10, 48, 18, 57, '#ffb8cc', 3); } }); soft(g, C5([[18, 18], [24, 18], [40, 32], [46, 42], [41, 45], [34, 40], [22, 29], [16, 23]]), T_ROSE); sweetFace(g, 24, 34, 5, 'o'); g.line(34, 26, 42, 12, '#ffffff', 2).line(38, 31, 54, 28, '#b8e4fa', 2).line(28, 20, 26, 6, '#ffe890', 2);
    for (const [x, y, t] of [[14, 8, T_SKY], [35, 5, T_ROSE], [52, 18, T_MINT], [55, 42, T_LILA]]) g.ell(x, y, 2.6, 2.6, t[1]).rect(x - 1, y - 1, 1, 1, '#ffffff'); soft(g, P5(starP(47, 9, 7, 3.4)), T_BUTR); form(g, heartM(48, 36, 3.6), ['#ffd0dc', '#ff94b4'], null, { cuts: [0] });
  },
  double(g) { // two scoops, twice the smiles
    soft(g, P5([[17, 40], [43, 40], [30, 60]]), T_BUTR, { on: q => { for (let i = -2; i < 6; i++) q.line(i * 8 + 4, 38, i * 8 + 24, 62, '#e8a470', 1).line(i * 8 + 24, 38, i * 8 + 4, 62, '#e8a470', 1); } });
    soft(g, C5([[12, 33], [18, 25], [42, 25], [48, 33], [46, 42], [40, 41], [36, 46], [30, 42], [25, 46], [20, 41], [14, 42]]), T_MINT); soft(g, C5([[30, 2], [42, 7], [45, 18], [42, 26], [35, 24], [30, 28], [25, 24], [18, 26], [15, 18], [18, 7]]), T_ROSE); sweetFace(g, 30, 13, 6, 'w'); sweetFace(g, 30, 31, 8, 'u', '#1f4c54'); shine(g, 23, 6); soft(g, R5(38, 4, 4, 4, 2), T_RED);
    for (const [x, y, c] of [[20, 18, '#ffe890'], [39, 20, '#b8e4fa'], [35, 8, '#fff6f4']]) g.rect(x, y, 3, 1, c);
  },
};
const _treats = {}; // drawn the moment they are first needed, then kept
const treatOf = (id, mood = '') => _treats[id + mood] || (_treats[id + mood] = (() => { treatMood = mood; try { return art(60, 60, TREAT[id]); } finally { treatMood = ''; } })());

// --- the cards: a little painted scene on top, tinted paper below ---------------------------------------------------------
// sky from top to horizon, hills, paper light and shade, frame, lettering
const CARDS = {
  rose: { sky: ['#f4b8dc', '#fcc8d8', '#ffdcd4', '#fff0d4'], hill: ['#d49cd4', '#ecb4d8', '#fccce0'], paper: ['#ffe4e6', '#fcd4de'], edge: '#b068a4', ink: '#7c3470' }, mint: { sky: ['#98d8e0', '#b0e4dc', '#ccf0d4', '#f0fad0'], hill: ['#5cb4a8', '#80ccac', '#ace4b4'], paper: ['#e2f4d8', '#cce8d0'], edge: '#4c9498', ink: '#285c6c' },
  sky: { sky: ['#94bcf4', '#acd4f8', '#c8e8fa', '#ecf8f0'], hill: ['#7494dc', '#90b4ec', '#b4d4f8'], paper: ['#dcecfa', '#c8dcf6'], edge: '#5c74c4', ink: '#34447c' }, lilac: { sky: ['#a094e4', '#bca8f0', '#d8c0f8', '#f8dcf0'], hill: ['#7c6ccc', '#9c88dc', '#bca8f0'], paper: ['#e8e0fa', '#d8ccf4'], edge: '#6c58b8', ink: '#4c3888' },
  butter: { sky: ['#f8bc90', '#fcd0a0', '#ffe4b4', '#fff6d4'], hill: ['#e09878', '#f0b484', '#fcd098'], paper: ['#fff0c8', '#fce0b0'], edge: '#b87458', ink: '#803c48' },
};
const CARD_OF = { power: 'rose', heart: 'rose', sweet: 'mint', snack: 'mint', party: 'sky', double: 'sky', rapid: 'lilac', luck: 'butter', boing: 'mint', feet: 'butter', reload: 'sky', chilly: 'lilac', shield: 'lilac', zip: 'sky', bell: 'lilac', zap: 'butter', cocoa: 'butter', pockets: 'mint', tumble: 'rose', poke: 'mint', seek: 'sky' };
const _cards = new Map();
function storyCard(name, w, h, top, hot, rare, seed) { // sizes in art pixels; top is how tall the scene is
  const key = [name, w, h, top, hot, rare, seed].join(); if (_cards.has(key)) return _cards.get(key); if (_cards.size > 40) _cards.clear();
  const C = CARDS[name], b = new Buf(w, h), lift = (c, a = 0.3) => u32(hot ? mix(c, '#fff8d0', a) : c), R = 11, I = 4, frame = u32(hot ? '#f08cac' : rare ? '#d89850' : C.edge), band = u32(hot ? '#fff2b8' : rare ? '#ffe49c' : mix(C.paper[0], C.edge, 0.22)); let x, y;
  const inside = (x, y, m, r) => { const dx = Math.max(m + r - x - 0.5, x + 0.5 - (w - m - r), 0), dy = Math.max(m + r - y - 0.5, y + 0.5 - (h - m - r), 0); return x >= m && y >= m && x < w - m && y < h - m && dx * dx + dy * dy <= r * r; };
  const sky = C.sky.map(c => lift(c)), paper = C.paper.map(c => lift(c));
  for (y = 0; y < h; y++) { const j = (hash(Math.floor(y / 2), 7 + seed) - 0.5) * 30, wob = Math.sin(y * 0.4 + seed) * 2; for (x = 0; x < w; x++) { // brushed bands above, broad soft patches below
    if (y < top) b.d[y * w + x] = sky[Math.max(0, Math.min(3, Math.floor(y / top * 4.6 + Math.sin((x + j) * 0.06 + seed) * 0.35)))]; else { const v = (y - top) / (h - top), e = Math.min(x, w - x) / w; b.d[y * w + x] = paper[v * 0.9 - e * 1.5 + Math.sin((x + j + wob) * 0.05 + y * 0.03) * 0.12 > 0.12 ? 1 : 0]; }
  } }
  for (let i = 0; i < 9; i++) { x = Math.floor(hash(i, 1, seed) * (w - 16)) + 8; y = Math.floor(hash(i, 2, seed) * top * 0.6) + 7; const c = u32('#ffffff'); b.put(x, y, c); if (i % 3 === 0) { b.put(x + 1, y, c); b.put(x - 1, y, c); b.put(x, y + 1, c); b.put(x, y - 1, c); } }
  const cut = new Buf(w, top), hills = C.hill.map(c => lift(c)); cut.d.set(b.d.subarray(0, w * top)); // two banks of hills, then the cloud the treat sits on
  [[0, 0.74, 20], [1, 0.88, 17]].forEach(([k, at, r]) => { for (let i = -1; i * 24 < w + 24; i++) cut.ell(i * 24 + k * 12 + hash(i, k, seed) * 8, top * at + r * 0.7, r, r * 0.8, hills[k]); });
  const cx0 = w / 2, cy0 = top - 7, pile = [[-24, 2, 8], [-13, -1, 11], [0, -2, 13], [13, -1, 11], [24, 2, 8]]; for (const [dy, dg, c] of [[2, 1, mix(C.hill[0], '#ffffff', 0.15)], [0, 0, mix(C.hill[2], '#ffffff', 0.3)], [-2, -2, mix(C.paper[0], '#ffffff', 0.5)], [-4, -5, '#fffdf6']]) for (const [px, py, r] of pile) cut.ell(cx0 + px, cy0 + py + dy, r + dg, (r + dg) * 0.72, lift(c, 0.15));
  b.d.set(cut.d);
  for (x = 0; x < w; x++) { const t = top + Math.round(Math.abs(Math.sin((x - w / 2) * Math.PI / 12)) * 2.4); for (y = top - 1; y < t; y++) b.put(x, y, lift(mix(C.paper[0], C.edge, y === t - 1 ? 0.42 : 0.14))); } // a scalloped hem between scene and paper
  for (const [sx, sy, n] of [[I + 7, h - I - 7, 0], [w - I - 8, h - I - 7, 1]]) { const s = n ? -1 : 1, lf = lift(mix(C.hill[0], '#78c898', 0.45)), fl = lift(C.hill[2]); for (let i = 0; i < 9; i++) { b.put(sx + s * i, sy + Math.round(Math.sin(i * 0.6)), lf); if (i % 3 === 1) { b.rect(sx + s * i, sy - 3, 1, 2, lf); b.rect(sx + s * i - 1, sy - 2, 2, 1, lf); } } b.rect(sx - 1, sy - 2, 3, 5, fl); b.rect(sx - 2, sy - 1, 5, 3, fl); b.put(sx, sy, u32('#ffe890')); } // a sprig in each bottom corner
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (!inside(x, y, 0, R)) b.d[y * w + x] = 0; else if (!inside(x, y, 1, R - 1)) b.d[y * w + x] = frame; else if (!inside(x, y, I - 1, R - 3)) b.d[y * w + x] = band; else if (!inside(x, y, I, R - 4)) b.d[y * w + x] = u32(mix(C.edge, '#ffffff', hot ? 0.5 : 0.2));
  const c = b.done(); _cards.set(key, c); return c;
}


const newDrawLevelUp = function () {
  veil('rgba(72,60,128,.62)');
  const p = G.p, u = artK(), n = G.offer.length, w = Math.round(Math.min(118, (VW - 12) / 3 - 6) / u) * u, room = w - 14, top = Math.round(Math.max(50, 68 * u) / u) * u, comboH = id => comboWith(id) ? wrap(COMBOS[comboWith(id)].name, room).length * 10 + 17 : 0;
  const h = Math.ceil(Math.max(116, ...G.offer.map(id => top + 9 + (wrap(BUFFS[id].name, room).length + wrap(BUFFS[id].desc, room).length) * 10 + 3 + (comboH(id) ? comboH(id) + 12 : 12))) / u) * u, tot = n * (w + 6) - 6, y = Math.max(60, VH / 2 - 46);
  text('Level up!', VW / 2, y - 54, { a: 1, k: 3, c2: '#ffe9a0', o: '#5c4498' }); text('Pick a treat to keep for this run', VW / 2, y - 18, { a: 1, o: '#5c4498' });
  for (let i = 0; i < 6; i++) { const a = G.t * 0.8 + i * 1.9, s = i % 2 ? 1 : -1; center(SPR.fx[i % 3 ? 'twinkle' : 'star'], VW / 2 + s * (tot * 0.22 + 22 + (i >> 1) * 15), y - 42 + Math.sin(a) * 7 + (i >> 1) * 4, 0, 0.8 + 0.25 * Math.sin(a * 2)); }
  let hint = ''; const used = [], tints = G.offer.map(id => { let c = CARD_OF[id] || 'lilac'; if (used.includes(c)) c = Object.keys(CARDS).find(k => !used.includes(k) && !G.offer.some(o => CARD_OF[o] === k)) || c; used.push(c); return c; }); // three cards, three colours
  G.offer.forEach((id, i) => {
    const b = BUFFS[id], x = snap((VW - tot) / 2 + i * (w + 6)), hot = over(x, y, w, h), t = clamp((G.lvT - i * 0.07) * 4, 0, 1), name = tints[i], C = CARDS[name], have = p.buffs[id] || 0;
    const Y = snap(y + (1 - t) * (1 - t) * 60 - (hot ? 3 : 0)), beat = jig(G.t * (hot ? 8 : 4) + i * 1.4), mid = x + w / 2, say = (s, yy, c = C.ink) => text(s, mid, yy, { a: 1, c, o: null });
    cx.globalAlpha = 0.28; cx.fillStyle = '#2c1c5c'; cx.fillRect(x + 5, Y + h, w - 10, hot ? 4 : 2); cx.globalAlpha = 1;
    const card = storyCard(name, Math.round(w / u), Math.round(h / u), Math.round(top / u), hot ? 1 : 0, b.rare ? 1 : 0, i + 1); cx.drawImage(card, x, Y, card.width * u, card.height * u);
    const im = treatOf(id, hot ? 'happy' : ''); cx.save(); cx.translate(snap(mid), snap(Y + top - 4 - Math.max(0, beat) * 2)); cx.scale(u * (1 - beat * 0.035), u * (1 + beat * 0.045)); cx.drawImage(im, -30, -60); cx.restore();
    const N = wrap(b.name, room), yy = Y + top + 8; N.forEach((s, j) => { const X = snap(mid - textWidth(s) / 2 - 1); for (const d of [0, 1 / S]) text(s, X + d, yy + j * 10, { c: C.ink, o: null }); }); wrap(b.desc, room).forEach((s, j) => say(s, yy + 3 + N.length * 10 + j * 10, mix(C.ink, '#8c7cac', 0.25)));
    if (comboWith(id)) { // a ribbon for treats that team up with one you already have
      const T = wrap(COMBOS[comboWith(id)].name, room), bh = Math.round((T.length * 10 + 14) / u) * u, by = snap(Y + h - bh - 8); cx.fillStyle = '#7c54b8'; cx.fillRect(x - 2 * u, by + 2 * u, 5 * u, bh); cx.fillRect(x + w - 3 * u, by + 2 * u, 5 * u, bh); cx.fillStyle = '#a880e0'; cx.fillRect(x - 2 * u, by, w + 4 * u, bh); cx.fillStyle = '#c8a8f4'; cx.fillRect(x - 2 * u, by + u, w + 4 * u, 2 * u); cx.fillRect(x - 2 * u, by + bh - 2 * u, w + 4 * u, u);
      text('Combo!', mid, by + 3, { a: 1, c: '#fff0a0', o: '#5c3c98' }); T.forEach((s, j) => text(s, mid, by + 13 + j * 10, { a: 1, o: '#5c3c98' })); if (hot) hint = COMBOS[comboWith(id)].desc;
    }
    const badge = (s, bx) => { const W = Math.round((textWidth(s) + 8) / u) * u, H = 13; newPanel(bx, Y + 5, W, H, mix(C.paper[0], '#ffffff', 0.35), C.edge); text(s, bx + W / 2 + 0.5, Y + 7.5, { a: 1, c: C.ink, o: null }); return W; };
    if (!In.touch) badge(String(i + 1), x + 5); if (have) { const s = 'x' + have; badge(s, x + w - 5 - Math.round((textWidth(s) + 8) / u) * u); }
    btns.push({ x, y, w, h, f: () => pickBuff(i) });
  });
  text(hint || (In.touch ? 'Tap a card' : 'Click a card or press 1, 2 or 3'), VW / 2, y + h + 9, { a: 1, c: hint ? '#ffe27a' : '#ece4ff', o: '#5c4498' });
};
