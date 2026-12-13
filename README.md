# Inkfall: The Cartographers' Stand

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ST221/inkfall-cartographers-stand/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ST221/inkfall-cartographers-stand/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A spilled inkwell has come alive on a half-drawn map. Four cartographers' figures hold the parchment against the Smudge, ink beasts that crawl out of the spill, in a turn-based tactics battle on a 12×9 grid.

![Cover](screenshots/1-battle.jpg)

## Play

```
node serve.ts        # then open http://localhost:8080
```

- **Mouse:** click a dashed tile to move the acting unit, then a ticked enemy to strike. Hover an enemy to preview the hit chance, the damage and every reason behind them.
- **Keys:** `1` strike, `2` / `3` abilities, `Space` end the turn, `Esc` or right-click cancel, `R` restart after the battle.

## Features

- **Turn order:** an initiative queue mixes both sides by speed; the strip at the top shows who acts next, across the round break.
- **Four cartographers with abilities that combine:** the Warden's Bulwark gives allies beside it 20% cover; the Quillblade deals +50% when an ally flanks the target; the Surveyor marks a foe (+30% to hit for everyone) and shoots farther from hills; the Binder pins a foe in place or mends an ally.
- **Three kinds of Smudge:** quick Blotlings, ranged Spatters and the heavy Inkhulk. Their planner weighs every reachable tile for expected damage, kills, cover and the ink pools that heal them.
- **Terrain that changes the plan:** woods (25% cover, slow), hills (+1 range, 10% cover), ruins (40% cover), a river crossed only at two bridges, cliffs that block sight, and ink pools that heal the Smudge and burn the cartographers.
- **Feedback:** strike previews with a WHY list, the target's health after the blow, kill markers, an aim line with the hit chance, floating damage and `MISS: Woods cover 25%` reasons, and a battle log.
- **A map that ends:** victory when the Smudge is gone, defeat when all four fall, with a results scroll.
- Original art drawn with canvas paths (no image files), synthesised sounds, no libraries, no network.

## Code

`game/src`: `battle.js` (rules), `grid.js` (paths, reach, line of sight), `combat.js` (hit chance, damage), `abilities.js`, `ai.js`, `turnOrder.js`, `map.js`, `terrain.js`, `units.js`, `input.js`, `audio.js`, `shots.js` (seeded screenshot scenes), `main.js` (loop and controller); `game/src/render`: `board.js`, `unitArt.js`, `hud.js`, `fx.js`, `screens.js`, `frame.js`.

`MAKEFUN_OUTPUT_DIR=out node main.ts` writes the entry (game, screenshots, dossier) to `out/`.

## License

MIT
