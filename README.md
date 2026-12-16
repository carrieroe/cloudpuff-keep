# Cloudpuff Keep

A cute roguelike shooter in a soft, storybook pixel style. Pick a hero, clear three floors of cuddly monsters, collect silly weapons and stack buffs that combo together.

## Play

Open `index.html` in a browser. There is nothing to install or build.

| Action | Keys |
| --- | --- |
| Move | WASD or arrows |
| Aim and fire | Mouse |
| Dodge | Space or right click |
| Open, buy, flip tables | E |
| Hush bell (clears bullets) | Q |
| Reload | R |
| Switch weapons | Wheel or 1 to 9 |
| Big map | Hold Tab |
| Pause | Esc or P |
| Mute | M |

Touch screens get on-screen sticks and buttons.

## Code

Plain JavaScript on an HTML canvas. All art is drawn in code and all sound is synthesised, so there are no image or audio files.

| File | What it holds |
| --- | --- |
| `js/data.js` | Heroes, weapons, items, buffs and combos (start here to change balance) |
| `js/cast.js` | Heroes, monsters and bosses art |
| `js/storybook.js` | Carrie, clouds and palm trees art |
| `js/sprites.js` | Drawing tools, weapons, icons, props, floor themes and font |
| `js/enemies.js` | Monster and boss behaviour |
| `js/game.js` | Game rules: player, bullets, rooms, pickups |
| `js/combos.js` | How buffs work together |
| `js/dungeon.js` | Floor generation |
| `js/fx.js` | Particles and monster animation |
| `js/render.js`, `js/ui.js` | Drawing the world, menus and controls |
| `js/audio.js` | Sound effects and music |
| `tools/serve.pl` | Optional local test server (needs Perl) |
