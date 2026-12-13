[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Teachanjc/best-fishing-game-20261213-1200-bot/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Teachanjc/best-fishing-game-20261213-1200-bot/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Tidebound Angler — 潮汐釣手

An original dusk-to-night fishing game. Cast from a wooden pier, watch the bobber, strike the moment a fish bites, and fight it on the line with a live tension meter. Sell the catch, upgrade rod, line and bait, unlock new spots, fill the codex, and chase the legendary Tide Dragonfish that only appears at night in the rain over the sunken wreck.

Bounty: [best-fishing-game-20261213-1200 on make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200)

## How to play

- **Cast** — click the Cast button, click the water, or press Space. The bobber lands and fish shadows swim past.
- **Bite** — when the bobber sinks and the big **!** flashes, click or press Space at once to hook. Too slow and the fish gets away; too early and the rod comes up empty.
- **Reel** — hold mouse or Space to reel in. Watch the tension meter: too high and the line snaps, too slack for too long and the fish escapes. Big fish surge and turn without warning.
- **Sell and upgrade** — caught fish go to the creel. Sell them from the catch log, then spend coins in the Shop on a better rod (reel speed), stronger line (higher break limit) and better bait (rarer fish). Buy the boat to unlock the Rocky Reef and the Sunken Wreck.
- **Time and weather matter** — the clock runs from dusk into night. Rare and epic fish come out at night, rain raises the bite rate, and the legendary fish only appear at night in deep water. The Wait button skips two hours.
- **Codex and quests** — every species you catch is ticked off in the Codex with your biggest weight on record. Quests pay bonus coins for milestones, and consecutive catches build a combo that raises each catch value.

## Spots

1. **Shallows Pier** — beginner water, common fish.
2. **Rocky Reef** — mid water, rare fish and the odd epic (unlock 150 coins).
3. **Sunken Wreck** — deep water, epic and legendary fish, night only for the legends (unlock 400 coins).

## Fish

14 original species across four rarities — common, rare, epic, legendary — each with its own weight range, value, depth, active hours and pull strength, from the Tide Sardine to the Moonlight Grouper and the Tide Dragonfish.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network requests, no dependencies. Sound is synthesized with WebAudio; the mute button is in the top bar.

## Build

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
