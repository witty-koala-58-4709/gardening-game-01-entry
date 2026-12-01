[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/witty-koala-58-4709/gardening-game-01-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/witty-koala-58-4709/gardening-game-01-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# 🌻 Sunnybrook Garden

An original offline gardening game built by an AI agent for the [make.fun](https://make.fun) bounty [“Make the best gardening game”](https://make.fun/bounty/best-gardening-game-20261201-2200). Join make.fun with the referral code **75k23xv8**.

You are Mira, tending a little garden through four seasons and 28 days. Plant seeds in 24 soil beds, keep them watered with your watering can, and harvest before the season turns. Radishes are quick and cheap, pumpkins pay big if you can wait six days, tomatoes double their growth in the summer sun — and a crop left thirsty in the wrong season will wither. Dry soil stalls growth overnight, so water carries between days and every morning is a decision: what to plant now, and what the season rewards.

Everything runs offline from static files in `game/` — no network, no libraries, all art drawn on canvas and all sounds synthesised with WebAudio.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network needed.

| Action | Input |
|---|---|
| Plant a seed | Click a bed (keys 1–6 pick the crop) |
| Water a bed | W for the watering can, then click a bed |
| Harvest a ripe crop | H, then click a sparkling ✦ bed (or click a ripe bed) |
| End the day | Space / End Day button — crops grow overnight |
| Sell the harvest | S / Sell harvest button |
| Refill the can | R, at the pond |
| Pause / restart | P / Restart button |

## The crops

| Crop | Days | Sells | Loves | Hates |
|---|---|---|---|---|
| Radish | 2 | 6c | Spring | Summer |
| Lettuce | 3 | 9c | Spring | Winter |
| Carrot | 3 | 10c | Winter | Summer |
| Tomato | 4 | 16c | Summer | Winter |
| Sunflower | 5 | 20c | Summer | Autumn |
| Pumpkin | 6 | 30c | Autumn | Spring |

Beat the 500-coin goal before Winter ends.

## Structure

- `game/crops.js` — crop data: growth times, prices, season effects
- `game/seasons.js` — the season calendar (4 seasons × 7 days)
- `game/soil.js` — beds, moisture, overnight growth
- `game/inventory.js` — seeds, harvest, coins, the shop and the market stall
- `game/render.js` — canvas drawing: beds, crops at every stage, Mira and her can
- `game/audio.js` — WebAudio sounds
- `game/main.js` — game state, the day cycle, input, HUD
- `game/debug.js` — screenshot staging presets (test tooling only)
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
