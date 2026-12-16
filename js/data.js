'use strict';
// Tuning tables: heroes, guns and items. Change numbers here to rebalance the game.

const HEROES = [
  { id: 'witch', name: 'Carrie', hp: 10, armor: 0, spd: 1.05, gun: 'knife', knows: 'zap', blanks: 2, item: null, desc: 'Little witch with a lightning knife.' },
  { id: 'bunny', name: 'Mochi', hp: 10, armor: 0, spd: 1, gun: 'carrot', blanks: 3, item: 'clover', desc: 'A very lucky bun.' },
  { id: 'cat', name: 'Purrin', hp: 10, armor: 1, spd: 1.14, gun: 'fish', blanks: 2, item: 'magnet', desc: 'Quick paws and a candy magnet.' },
  { id: 'bear', name: 'Kuma', hp: 10, armor: 1, spd: 0.92, gun: 'popcorn', blanks: 1, item: null, desc: 'Tough, slow, full of popcorn.' },
];

// Difficulty. hp = foe health, shot = foe shot speed, pace = time between foe attacks (lower is meaner),
// extra = more foes per wave, elite = chance of a glitter champion, rage = boss health left when it gets grumpy,
// loot = room rewards, rest = half hearts healed between floors
const MODES = [
  { id: 'cozy', name: 'Cozy', desc: 'Gentle clouds. Good for a first run.', color: '#7cc48d', hp: 1, shot: 1, pace: 1, extra: 0, elite: 0.04, rage: 0.5, loot: 1, rest: 2 },
  { id: 'spicy', name: 'Spicy', desc: 'More foes, faster shots, glitter champions.', color: '#f08a5c', hp: 1.2, shot: 1.12, pace: 0.88, extra: 1, elite: 0.12, rage: 0.6, loot: 0.95, rest: 2 },
  { id: 'nightmare', name: 'Nightmare', desc: 'Everything is angry and nothing naps.', color: '#8f6fd0', hp: 1.45, shot: 1.25, pace: 0.75, extra: 2, elite: 0.22, rage: 0.75, loot: 0.8, rest: 1 },
];
const mode = () => MODES[G.diff];

// dmg per bullet, rate = seconds between shots, ammo 0 = infinite
// bullet flags: bounce, pierce, homing, boom (explosion radius), back (boomerang), drag, split
// chain = how many extra foes a hit jumps to, chainR = jump distance, chainDmg = damage kept on each jump
const GUNS = {
  knife:    { name: 'Thunder Knife', desc: 'Lightning that hops between foes', tier: 0, dmg: 6, rate: 0.19, mag: 10, ammo: 0, reload: 0.9, spd: 290, spread: 0.06, n: 1, b: 'bolt', snd: 'electric', homing: 0.8, chain: 2, chainR: 75, chainDmg: 0.5 },
  carrot:   { name: 'Carrot Popper', desc: 'Never runs out of carrots', tier: 0, dmg: 6.5, rate: 0.2, mag: 9, ammo: 0, reload: 0.9, spd: 270, spread: 0.07, n: 1, b: 'carrot', snd: 'pew' },
  fish:     { name: 'Guppy Gun', desc: 'Blub blub blub', tier: 0, dmg: 4.6, rate: 0.14, mag: 12, ammo: 0, reload: 0.95, spd: 280, spread: 0.11, n: 1, b: 'fish', snd: 'pew', auto: 1 },
  popcorn:  { name: 'Popcorn Blaster', desc: 'Best at cuddle range', tier: 0, dmg: 3.3, rate: 0.46, mag: 6, ammo: 0, reload: 1.1, spd: 235, spread: 0.36, n: 5, life: 0.62, b: 'popcorn', snd: 'boomy', kick: 3 },
  bubble:   { name: 'Bubble Wand', desc: 'Slow, floaty, rude', tier: 1, dmg: 10, rate: 0.2, mag: 14, ammo: 190, reload: 0.85, spd: 210, spread: 0.16, n: 1, b: 'bubble', snd: 'pop', homing: 1.6, life: 1.6, r: 5 },
  macaron:  { name: 'Macaron SMG', desc: 'Baked fresh, 11 a second', tier: 1, dmg: 4.2, rate: 0.09, mag: 30, ammo: 360, reload: 1.1, spd: 310, spread: 0.16, n: 1, b: 'macaron', snd: 'pew', auto: 1 },
  cupcake:  { name: 'Cupcake Shotgun', desc: 'Sprinkles everywhere', tier: 1, dmg: 5.5, rate: 0.55, mag: 7, ammo: 84, reload: 1.2, spd: 280, spread: 0.42, n: 8, life: 0.75, b: 'sprinkle', snd: 'boomy', kick: 4 },
  starwand: { name: 'Star Wand', desc: 'Wishes that find their target', tier: 1, dmg: 10, rate: 0.26, mag: 12, ammo: 150, reload: 1, spd: 230, spread: 0.2, n: 1, b: 'star', snd: 'twinkle', homing: 5, auto: 1, spin: 1 },
  boba:     { name: 'Boba Straw', desc: 'Pearls bounce off walls', tier: 1, dmg: 7.5, rate: 0.14, mag: 20, ammo: 220, reload: 1.1, spd: 290, spread: 0.1, n: 1, b: 'pearl', snd: 'pop', bounce: 3, life: 2.4, auto: 1 },
  donutgun: { name: 'Donut Returner', desc: 'Always comes back for seconds', tier: 1, dmg: 13, rate: 0.36, mag: 6, ammo: 110, reload: 0.9, spd: 290, spread: 0.04, n: 1, b: 'donut', snd: 'thunk', back: 1, pierce: 99, r: 6, spin: 1 },
  heartbow: { name: 'Heartstring Bow', desc: 'Pierces right through', tier: 1, dmg: 30, rate: 0.6, mag: 5, ammo: 70, reload: 0.9, spd: 430, spread: 0.01, n: 1, b: 'heart', snd: 'twinkle', pierce: 4, r: 5, kick: 2 },
  egg:      { name: 'Eggsplosion', desc: 'Over easy. Over there. Over.', tier: 2, dmg: 26, rate: 0.62, mag: 5, ammo: 55, reload: 1.3, spd: 230, spread: 0.05, n: 1, b: 'egg', snd: 'thunk', boom: 34, r: 5, kick: 3, spin: 1 },
  rainbow:  { name: 'Rainbow Beam', desc: 'Taste it', tier: 2, dmg: 3.7, rate: 0.045, mag: 60, ammo: 600, reload: 1.4, spd: 480, spread: 0.03, n: 1, b: 'rainbow', snd: 'zap', pierce: 2, auto: 1 },
  melon:    { name: 'Melon Cannon', desc: 'Spits seeds at warp speed', tier: 2, dmg: 9, rate: 0.5, mag: 6, ammo: 80, reload: 1.2, spd: 420, spread: 0.14, n: 5, b: 'seed', snd: 'boomy', pierce: 1, kick: 5 },
  kitten:   { name: 'Kitten Launcher', desc: 'They land on their feet', tier: 2, dmg: 24, rate: 0.5, mag: 6, ammo: 66, reload: 1.3, spd: 190, spread: 0.15, n: 1, b: 'kitten', snd: 'meow', homing: 4, boom: 30, r: 6, life: 3 },
  hive:     { name: 'Honey Hive', desc: 'Busy, helpful, angry bees', tier: 2, dmg: 6, rate: 0.16, mag: 24, ammo: 260, reload: 1.2, spd: 170, spread: 0.9, n: 2, b: 'bee', snd: 'pop', homing: 7, auto: 1, life: 2.6 },
};

// passives: each one edits the player's stat block once, when picked up
const ITEMS = {
  socks:    { name: 'Zoomie Socks', desc: 'Move faster', f: p => p.st.spd *= 1.15 },
  lolly:    { name: 'Power Lolly', desc: '+25% damage', f: p => p.st.dmg *= 1.25 },
  jelly:    { name: 'Bouncy Jelly', desc: 'Bullets bounce once more', f: p => p.st.bounce++ },
  pin:      { name: 'Hat Pin', desc: 'Bullets pierce one more foe', f: p => p.st.pierce++ },
  magnet:   { name: 'Candy Magnet', desc: 'Pickups fly to you. More candy', f: p => { p.st.magnet = 4; p.st.candy += 0.3; } },
  tea:      { name: 'Matcha Latte', desc: 'Fire 20% faster', f: p => p.st.rate *= 0.82 },
  bag:      { name: 'Snack Bag', desc: 'Bigger clips, more ammo', f: p => { p.st.mag *= 1.4; p.guns.forEach(w => { if (w.g.ammo) w.ammo += Math.round(w.g.ammo * 0.5); }); } },
  clover:   { name: 'Lucky Clover', desc: 'Better drops after rooms', f: p => p.st.luck += 0.3 },
  twin:     { name: 'Twin Cherries', desc: '+1 bullet, slightly weaker', f: p => { p.st.extra++; p.st.dmg *= 0.82; } },
  hedgehog: { name: 'Hedgehog Hug', desc: 'Burst of hearts when hurt', f: p => p.st.thorns++ },
  rollcake: { name: 'Roll Cake', desc: 'Rolling bonks foes. Rolls recover fast', f: p => { p.st.rollDmg += 18; p.st.rollCd *= 0.6; } },
  glasses:  { name: 'Heart Glasses', desc: 'Bullets curve toward foes', f: p => p.st.homing += 2.4 },
  plush:    { name: 'Comfort Plush', desc: '+1 heart and a full heal', f: p => { p.maxhp += 2; p.hp = p.maxhp; } },
  feather:  { name: 'Quick Feather', desc: 'Reload 35% faster, faster shots', f: p => { p.st.reload *= 0.65; p.st.bspd *= 1.15; } },
  mochi:    { name: 'Squishy Mochi', desc: '+2 shields', f: p => p.armor += 2 },
  milk:     { name: 'Warm Milk', desc: '+1 hush bell each floor', f: p => { p.st.blanks++; p.blanks++; } },
};

// things that can be sold or dropped on the floor
const PICKUPS = {
  heart: { name: 'Heart', price: 20 }, halfheart: { name: 'Half heart', price: 12 }, armor: { name: 'Star shield', price: 26 },
  key: { name: 'Heart key', price: 22 }, blank: { name: 'Hush bell', price: 16 }, ammo: { name: 'Ammo milk', price: 20 }, candy: { name: 'Candy', price: 0 },
};

// --- level ups --------------------------------------------------------------------
// Picking things up off the ground fills the sparkle bar; a full bar offers three of these.
const XP = { candy: 1, other: 3, need: lvl => 14 + (lvl - 1) * 8 };
// max = how many times a buff can be taken, rare = shows up less often
const BUFFS = {
  power:   { name: 'Strong Sparkle', desc: '+12% damage', icon: 'lolly', max: 8, f: p => p.st.dmg *= 1.12 },
  rapid:   { name: 'Quick Fingers', desc: 'Fire 10% faster', icon: 'tea', max: 6, f: p => p.st.rate *= 0.9 },
  feet:    { name: 'Happy Feet', desc: 'Move 7% faster', icon: 'socks', max: 5, f: p => p.st.spd *= 1.07 },
  heart:   { name: 'Bigger Heart', desc: '+1 heart, filled', icon: 'heart', max: 4, f: p => { p.maxhp += 2; p.hp = Math.min(p.maxhp, p.hp + 2); } },
  snack:   { name: 'Snack Break', desc: 'Heal 2 hearts', icon: 'mochi', max: 99, ok: p => p.hp <= p.maxhp - 2, f: p => p.hp = Math.min(p.maxhp, p.hp + 4) },
  shield:  { name: 'Star Blanket', desc: '+1 shield', icon: 'armor', max: 99, f: p => p.armor++ },
  pockets: { name: 'Deep Pockets', desc: 'Clips hold 20% more', icon: 'bag', max: 5, f: p => p.st.mag *= 1.2 },
  reload:  { name: 'Nimble Paws', desc: 'Reload 18% faster', icon: 'feather', max: 4, f: p => p.st.reload *= 0.82 },
  zip:     { name: 'Zippy Shots', desc: 'Shots fly 15% faster', icon: 'glasses', max: 4, f: p => p.st.bspd *= 1.15 },
  tumble:  { name: 'Tumble Time', desc: 'Dodge again sooner', icon: 'rollcake', max: 3, f: p => p.st.rollCd *= 0.75 },
  luck:    { name: 'Four Leaves', desc: 'More room rewards', icon: 'clover', max: 4, f: p => p.st.luck += 0.12 },
  sweet:   { name: 'Sweet Tooth', desc: 'Foes drop 25% more candy', icon: 'candy', max: 4, f: p => p.st.candy += 0.25 },
  bell:    { name: 'Jingle', desc: '+2 hush bells', icon: 'blank', max: 99, f: p => p.blanks += 2 },
  seek:    { name: 'Curious Shots', desc: 'Shots lean toward foes', icon: 'magnet', max: 3, rare: 1, f: p => p.st.homing += 1.2 },
  poke:    { name: 'Pointy Shots', desc: 'Shots pierce +1 foe', icon: 'pin', max: 2, rare: 1, f: p => p.st.pierce++ },
  boing:   { name: 'Boing', desc: 'Shots bounce +1 time', icon: 'jelly', max: 2, rare: 1, f: p => p.st.bounce++ },
  zap:     { name: 'Static Cuddles', desc: 'Hits zap +1 nearby foe', icon: 'zap', max: 3, f: () => {} },
  cocoa:   { name: 'Hot Cocoa', desc: 'Hits toast foes for a while', icon: 'cocoa', max: 4, f: () => {} },
  chilly:  { name: 'Brrr Berry', desc: 'Hits slow foes down', icon: 'chilly', max: 3, f: () => {} },
  party:   { name: 'Party Popper', desc: 'Popped foes burst and hurt others', icon: 'party', max: 3, f: () => {} },
  double:  { name: 'Double Scoop', desc: '+1 shot, each 15% weaker', icon: 'twin', max: 2, rare: 1, f: p => { p.st.extra++; p.st.dmg *= 0.85; } },
};
// Owning both buffs in `need` switches the bonus on for the rest of the run. Rules live in combos.js.
const COMBOS = {
  freeze:  { name: 'Brain Freeze', need: ['zap', 'chilly'], desc: 'Zaps hit chilly foes twice as hard' },
  storm:   { name: 'Thunder Party', need: ['zap', 'party'], desc: 'Popped foes throw lightning' },
  mallow:  { name: 'Toasty Mallow', need: ['cocoa', 'party'], desc: 'Party pops toast foes twice as hot' },
  steam:   { name: 'Steamy Bath', need: ['cocoa', 'chilly'], desc: 'Toasty, chilly foes take 25% more' },
  rush:    { name: 'Sugar Rush', need: ['power', 'rapid'], desc: 'Popping a foe speeds up your shots' },
  pinball: { name: 'Pinball', need: ['poke', 'boing'], desc: 'Bounces and pierces add 25% damage' },
  comet:   { name: 'Shooting Stars', need: ['double', 'seek'], desc: 'Every 6th shot adds a ring of stars' },
  cozy:    { name: 'Cozy Fort', need: ['heart', 'shield'], desc: 'Cleared rooms may mend half a heart' },
  dash:    { name: 'Comet Dash', need: ['feet', 'tumble'], desc: 'Dodging into foes bonks them' },
};
