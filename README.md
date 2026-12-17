# Cloudpuff Keep

A cute roguelike shooter in a soft, storybook pixel style. Pick a hero, climb six floors of cuddly monsters, collect silly weapons and stack buffs that combo together.

## Play

**Windows:** download `CloudpuffKeep.exe` from the latest release on [BlueGit](https://git.timfalken.com/carrierodriguez/cloudpuff-keep/-/releases) or [GitHub](https://github.com/carrieroe/cloudpuff-keep/releases/latest) and double-click it. There is nothing to install. The app is not code-signed, so Windows may show "Windows protected your PC" the first time. Only continue (More info, then Run anyway) if you got it from one of those pages.

**Linux:** download `cloudpuff-keep-linux.tar.gz` from the same place, unpack it and run `./cloudpuff-keep`. It uses Chromium, Chrome, Edge or Brave for its own window, or your default browser if none of those is installed.

**Any computer:** download the project and open `index.html` in a browser.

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

Pick a difficulty next to the Play button (or with the up and down keys on the title screen):

| Difficulty | What changes |
| --- | --- |
| Cozy | The gentlest way up. Good for a first run. |
| Spicy | More and tougher monsters, faster shots, more glitter champions. |
| Nightmare | Bigger crowds, the fastest shots, bosses get angry sooner, fewer rewards and less healing. |

Glitter champions wear a little crown. They are bigger and tougher, burst into a ring of shots and drop extra candy. A red circle on the floor means something is about to land there, so step out of it.

## Surviving a floor

Fight rooms are laid out as shrines, ruins, ponds, stone circles, meadows or groves, and the scenery matters:

- **Cover:** statues, rocks, standing stones and trees stop everybody's shots. Ruined walls crumble, and you can hop over them.
- **Tall grass:** foes lose sight of you and search around. Firing, or letting one come close, gives you away.
- **Water:** it slows you down, ice is slippery, and the charged puddles on the last floor sting.
- **Weather:** every floor has its own. It rolls in, changes how the floor plays and moves on, except during boss fights.

| Floor | Weather | What it does |
| --- | --- | --- |
| 1 | Spring shower | Orbs slow down, and grass hides you better |
| 2 | Sea breeze | Pushes everything along, so shelter behind rocks |
| 3 | Moon mist | Faraway foes lose sight of you |
| 4 | Snow flurry | Slippery ground, slower foes |
| 5 | Whirling leaves | Whirlwinds swallow orbs, then spit them out |
| 6 | Thunderstorm | Lightning strikes the marked circles, foes included |

## Code

Plain JavaScript on an HTML canvas. All art is drawn in code and all sound is synthesised, so there are no image or audio files.

| File | What it holds |
| --- | --- |
| `js/data.js` | Heroes, weapons, items, buffs, combos and difficulty settings (start here to change balance) |
| `js/sprites.js` | Drawing tools, weapons, icons, props, floor themes and font |
| `js/enemies.js` | Monster and boss behaviour |
| `js/upper.js` | Floors 4 to 6: themes, music, monsters and bosses (add new floors here) |
| `js/game.js` | Game rules: player, bullets, rooms, pickups |
| `js/combos.js` | How buffs work together |
| `js/dungeon.js` | Floor generation |
| `js/fx.js` | Particles and monster animation |
| `js/render.js`, `js/ui.js` | Drawing the world, menus and controls |
| `js/audio.js` | Sound effects and music |
| `js/newlook-world.js` | The new look: drawing the world, the scoreboard, and the start-up that swaps the new art in |
| `js/newlook-rooms.js`, `js/newlook-weather.js` | Cover, tall grass, water and weather (these change how the game plays) |
| `js/newlook-cast.js`, `-mobs`, `-bosses`, `-items`, `-v2`, `-v5`, `-v5-cellar`, `-v6` | Heroes, monsters, bosses, weapons and treats art |
| `js/newlook-floors.js`, `-title`, `-light`, `-puffs`, `-levelup` | Floors, title screen, light, dust and the level-up cards |
| `js/newlook-music.js`, `js/newlook-sounds.js` | Title music and weapon sounds |
| `js/cast.js`, `js/storybook.js` | The first version's art, partly still used as a base |
| `art/` | Sprite sheets and style studies, not part of the game |
| `tools/serve.pl` | Optional local test server (needs Perl) |
| `tools/windows/` | Windows app: launcher, icon and build scripts (`build.ps1` on Windows, `build.sh` on Linux) |
| `tools/linux/` | Linux package: launcher and build script |
| `blue-ci-cd.yml`, `.github/workflows/release.yml` | Build both packages and publish a release, on BlueGit and GitHub |

## Releasing a new version

Push a version tag. BlueGit and GitHub each build both packages and publish a release:

```
git tag v1.2.3
git push origin v1.2.3     # BlueGit
git push github v1.2.3     # GitHub, if you have it as a second remote
```

## About the Windows app

- It runs without administrator rights and opens the game in its own window, using Microsoft Edge (or Chrome).
- The game page has a security policy that blocks it from making internet connections. Edge itself may still contact Microsoft's servers, as it normally does.
- It writes only to `%LOCALAPPDATA%\CloudpuffKeep` (the game files, plus a separate browser profile with your best score). To remove it, delete that folder and the `.exe`.
